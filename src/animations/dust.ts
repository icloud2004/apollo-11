// Generar una sola textura pequeña. Sus cinco escalas de ruido comparten
// una franja curva para que las nubes tengan contorno y zonas de sombra.
export function createDust() {
  const texture = document.createElement('canvas');
  texture.width = 384;
  texture.height = 216;
  const ctx = texture.getContext('2d')!;
  const pixels = ctx.createImageData(texture.width, texture.height);
  let seed = 1969;
  const values = Float32Array.from(
    { length: 65536 },
    () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  );
  const mix = (a: number, b: number, t: number) => a + (b - a) * t * t * (3 - 2 * t);
  function noise(x: number, y: number) {
    const col = Math.floor(x),
      row = Math.floor(y);
    const i = row * 256 + col;
    return mix(
      mix(values[i], values[i + 1], x - col),
      mix(values[i + 256], values[i + 257], x - col),
      y - row,
    );
  }
  for (let y = 0; y < texture.height; y++) {
    for (let x = 0; x < texture.width; x++) {
      const u = x / texture.width,
        v = y / texture.height;
      const distance = v + u * 0.88 - 0.84 + 0.38 * (noise(u * 4, v * 3) - 0.5);
      let density = 0;
      for (let f = 1; f <= 16; f *= 2) density += (noise(u * 13 * f, v * 9 * f) - 0.5) / Math.sqrt(f);
      const opacity = Math.exp(-distance * distance * 25) * Math.max(0, 0.55 + density);
      const i = (y * texture.width + x) * 4;
      pixels.data[i] = 92;
      pixels.data[i + 1] = 129;
      pixels.data[i + 2] = 166;
      pixels.data[i + 3] = opacity * 44;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return texture;
}
