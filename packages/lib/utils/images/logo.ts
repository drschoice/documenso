import { openUploadedImage } from './uploaded-image';

export const loadLogo = async (file: Uint8Array) => {
  const image = await openUploadedImage(file);
  const content = await image.toFormat('png', { quality: 80 }).toBuffer();

  return {
    contentType: 'image/png',
    content,
  };
};
