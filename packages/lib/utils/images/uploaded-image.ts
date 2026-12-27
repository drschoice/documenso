import sharp from 'sharp';

import { AppError, AppErrorCode } from '../../errors/app-error';

/**
 * The only formats sharp may decode from user-supplied image bytes (avatars and
 * branding logos). SVG goes through librsvg and HEIF/HEIC/AVIF through libheif,
 * both with a history of memory-safety bugs, and nobody uploads them on purpose:
 * the upload forms only offer JPEG, PNG and WebP.
 */
export const UPLOADED_IMAGE_FORMATS = ['jpeg', 'png', 'webp'] as const;

export type UploadedImageFormat = (typeof UPLOADED_IMAGE_FORMATS)[number];

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  bytes.length >= offset + signature.length &&
  signature.every((byte, index) => bytes[offset + index] === byte);

const ascii = (text: string) => Array.from(text, (char) => char.charCodeAt(0));

/**
 * Detects JPEG, PNG and WebP from their file signatures. Anything else,
 * including SVG and HEIF, returns null. Runs before sharp sees the bytes,
 * because even reading the header of an SVG or HEIF file runs its decoder.
 */
export const detectUploadedImageFormat = (bytes: Uint8Array): UploadedImageFormat | null => {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return 'jpeg';
  }

  if (startsWith(bytes, [0x89, ...ascii('PNG'), 0x0d, 0x0a, 0x1a, 0x0a])) {
    return 'png';
  }

  if (startsWith(bytes, ascii('RIFF')) && startsWith(bytes, ascii('WEBP'), 8)) {
    return 'webp';
  }

  return null;
};

/**
 * Opens user-supplied image bytes with sharp, refusing anything that isn't
 * JPEG, PNG or WebP. Checks the file signature first, then the format sharp
 * itself detects, so a file can't pass one check and decode as something else.
 */
export const openUploadedImage = async (bytes: Uint8Array) => {
  const invalidImage = () =>
    new AppError(AppErrorCode.INVALID_BODY, {
      message: 'Image must be a JPEG, PNG or WebP file',
    });

  if (!detectUploadedImageFormat(bytes)) {
    throw invalidImage();
  }

  const image = sharp(bytes);

  const { format } = await image.metadata().catch(() => {
    throw invalidImage();
  });

  if (!UPLOADED_IMAGE_FORMATS.some((allowed) => allowed === format)) {
    throw invalidImage();
  }

  return image;
};
