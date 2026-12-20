/** Rio diagonal visual que separa os quadrantes da selva sem bloquear os caminhos. */
export const riverCenter = (z: number) => -z + Math.sin(z * 0.1) * 1.4;
export const riverWidth = 3.6;
export const inRiver = (x: number, z: number) => Math.abs(x - riverCenter(z)) < riverWidth * Math.SQRT2;
export const TORCH_SPOTS = [
  [-47, -28], [-37, -37], [35, -37], [48, -25],
  [-38, 31], [-18, 38], [20, 38], [43, 28],
  [-35, 13], [-25, 8], [25, -10], [36, -15],
] as const;
