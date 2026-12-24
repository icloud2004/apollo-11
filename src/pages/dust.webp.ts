import sharp from 'sharp';

// Generar una sola textura pequeña. Sus cinco escalas de ruido comparten
// una franja curva para que las nubes tengan contorno y zonas de sombra.
export async function GET() {
  const texture = { width: 384, height: 216, channels: 4 } as const;
  const pixels = new Uint8ClampedArray(texture.width * texture.height * texture.channels);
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
      pixels[i] = 92;
      pixels[i + 1] = 129;
      pixels[i + 2] = 166;
      pixels[i + 3] = opacity * 44;
    }
  }
  const image = await sharp(Buffer.from(pixels.buffer), { raw: texture })
    .webp({ lossless: true })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/webp' } });
}
