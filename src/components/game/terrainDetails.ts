/** Rio diagonal visual que separa os quadrantes da selva sem bloquear os caminhos. */
export const riverCenter = (z: number) => -z + Math.sin(z * 0.1) * 1.4;
export const riverWidth = 3.6;
export const inRiver = (x: number, z: number) => Math.abs(x - riverCenter(z)) < riverWidth * Math.SQRT2;
export const TORCH_SPOTS = [
  [-32, 20], [-28, 24], [-24, 25], [32, -20], [28, -24], [24, -25],
  [-24, -22], [-20, -26], [24, 22], [20, 26], [-42, 4], [42, -4],
] as const;
