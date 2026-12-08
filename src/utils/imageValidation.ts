export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

/** 5 MB per image (spec.md, section 7.4). */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const MIN_LISTING_PHOTOS = 3;
export const MAX_LISTING_PHOTOS = 10;

export type ImageValidationReason = 'empty' | 'type' | 'size';

export type ImageValidationResult =
  | { valid: true }
  | { valid: false; reason: ImageValidationReason; message: string };

const MESSAGES: Record<ImageValidationReason, string> = {
  empty: 'El archivo está vacío.',
  type: 'Formato no válido. Usa JPG, PNG o WEBP.',
  size: 'La imagen supera los 5 MB.',
};

function invalid(reason: ImageValidationReason): ImageValidationResult {
  return { valid: false, reason, message: MESSAGES[reason] };
}

/** Validates one image (type and size) before uploading it. */
export function validateImageFile(file: {
  type: string;
  size: number;
}): ImageValidationResult {
  if (file.size <= 0) return invalid('empty');
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return invalid('type');
  }
  if (file.size > MAX_IMAGE_BYTES) return invalid('size');
  return { valid: true };
}

/** A listing needs between 3 and 10 photos. */
export function isValidPhotoCount(count: number): boolean {
  return (
    Number.isInteger(count) &&
    count >= MIN_LISTING_PHOTOS &&
    count <= MAX_LISTING_PHOTOS
  );
}
