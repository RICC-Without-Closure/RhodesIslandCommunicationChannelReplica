import { channelAssets } from "@ricc-replica/channel-assets";
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Group,
  Mesh,
  MeshBasicMaterial,
  Box3,
  Vector3,
  EdgesGeometry,
  BufferGeometry,
  Material,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { makeGrid } from "./grid.ts";
import { entrancePose } from "./motion.ts";

export interface BackgroundInstance {
  pause(): void;
  resume(): void;
  resize(): void;
  dispose(): void;
}

export type BackgroundAssetBase = string | Record<string, string>;

const backgroundAssets = channelAssets.background.threejs;

function resolveBackgroundAsset(
  base: BackgroundAssetBase,
  name: string,
): string {
  if (typeof base === "string") return new URL(name, base).href;
  const url = base[name];
  if (!url) throw Error(`Background asset missing: ${name}`);
  return url;
}

export async function mountBackground(
  host: HTMLElement,
  assetsUrl: BackgroundAssetBase,
  onFailure: () => void,
  signal?: AbortSignal,
): Promise<BackgroundInstance> {
  const controller = new AbortController();
  const downloadSignal = AbortSignal.any([
    controller.signal,
    AbortSignal.timeout(15000),
    ...(signal ? [signal] : []),
  ]);
  const fetchAsset = async (name: string) => {
    const response = await fetch(resolveBackgroundAsset(assetsUrl, name), {
      signal: downloadSignal,
      credentials: "same-origin",
    });
    if (!response.ok) throw Error(`Background resource unavailable: ${name}`);
    return response;
  };
  const [buffer, outline] = await Promise.all([
    fetchAsset(backgroundAssets.scene).then((response) =>
      response.arrayBuffer(),
    ),
    fetchAsset(backgroundAssets.outline).then((response) => response.json()),
  ]);
  if (
    !Array.isArray(outline.positions) ||
    outline.positions.length % 6 ||
    outline.positions.length > 1_000_000 ||
    outline.positions.some(
      (n: unknown) => typeof n !== "number" || !Number.isFinite(n),
    )
  )
    throw Error("Invalid outline");
  const gltf = await new GLTFLoader().parseAsync(
    buffer,
    typeof assetsUrl === "string" ? assetsUrl : "",
  );
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  gltf.scene.traverse((node) => {
    if (node instanceof Mesh) {
      geometries.add(node.geometry);
      for (const material of Array.isArray(node.material)
        ? node.material
        : [node.material])
        materials.add(material);
    }
  });
  const releaseAssets = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };
  if (downloadSignal.aborted) {
    releaseAssets();
    throw Error("Background cancelled");
  }
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: false });
  } catch (error) {
    releaseAssets();
    throw error;
  }
  const scene = new Scene();
  const camera = new PerspectiveCamera(37, 16 / 9, 0.1, 1000);
  const basePosition = new Vector3(4, -1.3, 20);
  const root = new Group();
  const lineMaterial = new LineMaterial({
    color: 0x5e5e5e,
    linewidth: 1.3,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const occluder = new MeshBasicMaterial({
    colorWrite: false,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  materials.add(lineMaterial);
  materials.add(occluder);
  const line = (positions: ArrayLike<number>) => {
    const geometry = new LineSegmentsGeometry();
    geometry.setPositions(Float32Array.from(positions));
    geometries.add(geometry);
    const object = new LineSegments2(geometry, lineMaterial);
    object.renderOrder = 1;
    root.add(object);
    return object;
  };
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const surface = new Mesh(node.geometry, occluder);
    node.matrixWorld.decompose(
      surface.position,
      surface.quaternion,
      surface.scale,
    );
    root.add(surface);
    if (node.name.toLowerCase().includes("text")) {
      const edges = new EdgesGeometry(node.geometry, 1);
      geometries.add(edges);
      const object = line(edges.getAttribute("position").array);
      node.matrixWorld.decompose(
        object.position,
        object.quaternion,
        object.scale,
      );
    }
  });
  line(outline.positions);
  const box = new Box3().setFromObject(root);
  const size = box.getSize(new Vector3());
  const scale = 32 / Math.max(size.x, size.y, size.z);
  root.scale.setScalar(scale);
  root.position.sub(box.getCenter(new Vector3()).multiplyScalar(scale));
  root.position.x -= 0.5;
  root.position.y += 1.1;
  root.rotation.y -= 0.05;
  const grid = makeGrid();
  grid.position.y = box.min.y;
  geometries.add(grid.geometry);
  materials.add(grid.material);
  root.add(grid);
  scene.add(root);

  const decorations = [
    [backgroundAssets.orbit, "orbit"],
    [backgroundAssets.starburst, "starburst"],
  ].map(([name, className]) => {
    const image = document.createElement("img");
    image.src = resolveBackgroundAsset(assetsUrl, name);
    image.alt = "";
    image.className = `background-${className}`;
    host.append(image);
    return image;
  });
  const canvas = renderer.domElement;
  host.prepend(canvas);
  let disposed = false,
    paused = false,
    lost = false,
    failures = 0;
  let frame = 0,
    restoreTimer = 0,
    elapsed = 0,
    previous = 0,
    lastRender = -Infinity;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  function pause() {
    paused = true;
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
  }
  function resume() {
    paused = false;
    if (!disposed && !lost && !frame && !document.hidden)
      frame = requestAnimationFrame(render);
  }
  function resize() {
    const width = Math.max(1, host.clientWidth),
      height = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.5, 2560 / width, 1440 / height),
    );
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    lineMaterial.resolution.set(width, height);
  }
  function failure() {
    if (!disposed) {
      dispose();
      onFailure();
    }
  }
  function render(time: number) {
    frame = 0;
    if (disposed || paused || lost || document.hidden) return;
    if (previous) elapsed += Math.min(time - previous, 100);
    previous = time;
    if (time - lastRender >= 1000 / 30) {
      lastRender = time;
      const pose = entrancePose(elapsed);
      const ambientX = 0.45 * Math.sin((elapsed / 31000) * Math.PI * 2);
      const ambientY = Math.sin((elapsed / 23000) * Math.PI * 2);
      camera.position.set(
        (basePosition.x * Math.cos(pose.yaw) +
          basePosition.z * Math.sin(pose.yaw)) *
          pose.zoom +
          ambientX,
        basePosition.y * pose.zoom + pose.lift + ambientY,
        (-basePosition.x * Math.sin(pose.yaw) +
          basePosition.z * Math.cos(pose.yaw)) *
          pose.zoom,
      );
      camera.lookAt(0, 0, 0);
      decorations[0].style.transform = `translate(${(-40 * ambientX) / 16}rem,${(20 * ambientY) / 16}rem)`;
      decorations[1].style.transform = `translate(${(-24 * ambientX) / 16}rem,${(12 * ambientY) / 16}rem)`;
      try {
        renderer.render(scene, camera);
      } catch {
        failure();
        return;
      }
    }
    frame = requestAnimationFrame(render);
  }
  const visibility = () => {
    if (document.hidden) pause();
    else resume();
  };
  const contextLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    pause();
    if (++failures > 1) return failure();
    restoreTimer = window.setTimeout(failure, 5000);
  };
  const contextRestored = () => {
    clearTimeout(restoreTimer);
    lost = false;
    resize();
    resume();
  };
  const motionChanged = () => {
    if (media.matches) failure();
  };
  const observer = new ResizeObserver(resize);
  function dispose() {
    if (disposed) return;
    disposed = true;
    controller.abort();
    pause();
    clearTimeout(restoreTimer);
    observer.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    canvas.removeEventListener("webglcontextlost", contextLost);
    canvas.removeEventListener("webglcontextrestored", contextRestored);
    media.removeEventListener("change", motionChanged);
    signal?.removeEventListener("abort", dispose);
    releaseAssets();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    decorations.forEach((element) => element.remove());
  }
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", contextRestored);
  media.addEventListener("change", motionChanged);
  signal?.addEventListener("abort", dispose, { once: true });
  observer.observe(host);
  try {
    resize();
    renderer.render(scene, camera);
  } catch (error) {
    dispose();
    throw error;
  }
  resume();
  return { pause, resume, resize, dispose };
}

export { entrancePose } from "./motion.ts";
