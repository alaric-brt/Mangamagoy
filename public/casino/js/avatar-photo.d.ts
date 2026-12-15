export const PHOTO_TYPES: string[];
export const PHOTO_MAX_BYTES: number;
export const PHOTO_SIZE: number;
export function photoProblem(type: string, size: number): string;
export function isPhoto(value: unknown): value is string;
