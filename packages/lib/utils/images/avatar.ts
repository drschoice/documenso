import { openUploadedImage } from './uploaded-image';

export const optimiseAvatar = async (bytes: string) => {
  const image = await openUploadedImage(Buffer.from(bytes, 'base64'));

  return await image.resize(512, 512).toFormat('jpeg', { quality: 75 }).toBuffer();
};

export const loadAvatar = async (bytes: string) => {
  const image = await openUploadedImage(Buffer.from(bytes, 'base64'));
  const content = await image.toFormat('jpeg').toBuffer();

  return {
    contentType: 'image/jpeg',
    content,
  };
};
