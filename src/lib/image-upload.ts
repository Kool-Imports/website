export const UPLOAD_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const MAX_UPLOAD_IMAGE_BYTES = 5 * 1024 * 1024;
export const UPLOADED_IMAGE_FILENAME = /^[a-z0-9-]{1,77}\.(jpg|png|webp)$/;
