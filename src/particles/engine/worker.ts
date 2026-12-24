import { makeGrains, type GrainOptions } from './grains';

type Job = { id: string; url: string; options: GrainOptions };

self.onmessage = async ({ data: { id, url, options } }: MessageEvent<Job>) => {
  try {
    const bitmap = await createImageBitmap(await (await fetch(url)).blob());
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d', { willReadFrequently: true })!;
    context.drawImage(bitmap, 0, 0);
    const grains = makeGrains(context.getImageData(0, 0, bitmap.width, bitmap.height), options);
    self.postMessage({ id, grains }, { transfer: [grains.position.buffer, grains.color.buffer, grains.random.buffer] });
  } catch {
    self.postMessage({ id });
  }
};
