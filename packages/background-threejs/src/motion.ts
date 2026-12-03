export function entrancePose(timeMs: number) {
  const remaining = (1 - Math.min(1, Math.max(0, timeMs) / 2200)) ** 4;
  return {
    yaw: -0.35 * remaining,
    zoom: 1 + 0.9 * remaining,
    lift: 7 * remaining,
  };
}
