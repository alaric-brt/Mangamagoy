// Règles de la photo d'avatar envoyée depuis le compte.
export const PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
export const PHOTO_MAX_BYTES = 8 * 1024 * 1024;
export const PHOTO_SIZE = 256;
export function photoProblem(type, size) {
  if (!PHOTO_TYPES.includes(type)) return 'Choisis une image PNG, JPEG, WebP ou GIF.';
  if (size > PHOTO_MAX_BYTES) return 'Cette image est trop lourde : 8 Mo maximum.';
  return '';
}
export const isPhoto = value => typeof value === 'string' && value.startsWith('data:image/');
