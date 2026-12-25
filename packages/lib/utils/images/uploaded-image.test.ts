import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { optimiseAvatar } from './avatar';
import { loadLogo } from './logo';
import { detectUploadedImageFormat, openUploadedImage } from './uploaded-image';

const blank = () => sharp({ create: { width: 8, height: 8, channels: 3, background: '#336699' } });

const SVG = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8"/></svg>',
);

describe('detectUploadedImageFormat', () => {
  it('recognises JPEG, PNG and WebP by their signatures', async () => {
    expect(detectUploadedImageFormat(await blank().jpeg().toBuffer())).toBe('jpeg');
    expect(detectUploadedImageFormat(await blank().png().toBuffer())).toBe('png');
    expect(detectUploadedImageFormat(await blank().webp().toBuffer())).toBe('webp');
  });

  it('rejects SVG, HEIF/AVIF and anything shorter than a signature', async () => {
    expect(detectUploadedImageFormat(SVG)).toBeNull();
    expect(
      detectUploadedImageFormat(Buffer.from(`<?xml version="1.0"?>${SVG.toString()}`)),
    ).toBeNull();
    expect(detectUploadedImageFormat(await blank().avif().toBuffer())).toBeNull();
    expect(detectUploadedImageFormat(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });
});

describe('openUploadedImage', () => {
  it('opens a PNG', async () => {
    const image = await openUploadedImage(await blank().png().toBuffer());

    expect((await image.metadata()).format).toBe('png');
  });

  it('refuses SVG and AVIF with a 400-style error', async () => {
    await expect(openUploadedImage(SVG)).rejects.toMatchObject({ code: 'INVALID_BODY' });
    await expect(openUploadedImage(await blank().avif().toBuffer())).rejects.toMatchObject({
      code: 'INVALID_BODY',
    });
  });

  it('refuses a file whose signature lies about its contents', async () => {
    const pngHeaderThenSvg = Buffer.concat([(await blank().png().toBuffer()).subarray(0, 8), SVG]);

    await expect(openUploadedImage(pngHeaderThenSvg)).rejects.toMatchObject({
      code: 'INVALID_BODY',
    });
  });
});

describe('avatar and logo decoding', () => {
  it('turns a JPEG or PNG avatar into a 512px JPEG', async () => {
    for (const input of [await blank().jpeg().toBuffer(), await blank().png().toBuffer()]) {
      const output = await optimiseAvatar(input.toString('base64'));
      const { format, width, height } = await sharp(output).metadata();

      expect({ format, width, height }).toEqual({ format: 'jpeg', width: 512, height: 512 });
    }
  });

  it('refuses an SVG avatar or logo', async () => {
    await expect(optimiseAvatar(SVG.toString('base64'))).rejects.toMatchObject({
      code: 'INVALID_BODY',
    });
    await expect(loadLogo(SVG)).rejects.toMatchObject({ code: 'INVALID_BODY' });
  });
});
