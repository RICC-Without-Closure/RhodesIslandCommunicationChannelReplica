import {
  BufferGeometry,
  Float32BufferAttribute,
  ShaderMaterial,
  Color,
  Mesh,
  DoubleSide,
} from "three";
import type { IUniform } from "three";
import gridVertex from "./shaders/grid.vert.glsl?raw";
import gridFragment from "./shaders/grid.frag.glsl?raw";

export function makeGrid(columns = 90, rows = 34) {
  let seed = 173;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
  const points: number[][][] = [];
  for (let z = 0; z <= rows; z++) {
    points[z] = [];
    for (let x = 0; x <= columns; x++) {
      const edge = x === 0 || x === columns || z === 0 || z === rows;
      const px = (x - columns / 2) * 5.2 + (edge ? 0 : (random() - 0.5) * 1.04);
      const pz = (z - rows / 2) * 2.9 + (edge ? 0 : (random() - 0.5) * 0.174);
      const wave =
        Math.sin(0.08 * px + 1.3) * Math.cos(0.06 * pz + 0.7) +
        Math.sin(0.15 * px + 4.1) * Math.cos(0.12 * pz + 2.3) * 0.5 +
        Math.sin(0.3 * px + 0.5) * Math.cos(0.25 * pz + 5.1) * 0.25 +
        Math.sin(0.6 * px + 3.7) * Math.cos(0.5 * pz + 1.9) * 0.1;
      points[z][x] = [px, wave * 1.9 - 2.2 + (z / rows - 0.5) * 2 * -9.6, pz];
    }
  }
  const positions: number[] = [],
    barycentric: number[] = [],
    alpha: number[] = [];
  function triangle(a: number[], b: number[], c: number[], second = false) {
    positions.push(...a, ...b, ...c);
    // Keep the shared diagonal invisible, as each pair describes one grid cell.
    barycentric.push(
      ...(second ? [1, 0, 1, 0, 1, 1, 0, 0, 1] : [1, 1, 0, 0, 1, 0, 0, 1, 1]),
    );
    for (const p of [a, b, c]) {
      const distance = Math.abs(p[2]) / ((rows * 2.9) / 2);
      alpha.push(
        Math.max(0, distance < 0.78 ? 1 : 1 - (distance - 0.78) / 0.22),
      );
    }
  }
  for (let z = 0; z < rows; z++)
    for (let x = 0; x < columns; x++) {
      triangle(points[z][x], points[z][x + 1], points[z + 1][x + 1]);
      triangle(points[z][x], points[z + 1][x + 1], points[z + 1][x], true);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute(
    "barycentric",
    new Float32BufferAttribute(barycentric, 3),
  );
  geometry.setAttribute("alpha", new Float32BufferAttribute(alpha, 1));
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: {
      uColor: { value: new Color(0x5e5e5e) },
    } satisfies Record<"uColor", IUniform<Color>>,
    vertexShader: gridVertex,
    fragmentShader: gridFragment,
  });
  const mesh = new Mesh(geometry, material);
  mesh.rotation.y = -0.18;
  return mesh;
}
