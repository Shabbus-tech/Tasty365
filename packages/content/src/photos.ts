import { brand } from '@tasty365/core';
import raw from '../data/photos.json';

/**
 * A recipe photo: either the brand's own (e.g. from the Tasty365 cookbook, `own: true`)
 * or a freely licensed one with the credit its licence requires.
 */
export interface RecipePhoto {
  /** Path on the website (apps/web/public), e.g. /recipe-photos/rajma.jpg. */
  path: string;
  author: string;
  license: string;
  /** Licence and source links (Wikimedia Commons photos only). */
  licenseUrl?: string;
  sourceUrl?: string;
  own?: boolean;
}

type PhotoEntry = Omit<RecipePhoto, 'path'>;

const PHOTOS = raw.photos as Record<string, PhotoEntry>;

/** Licences we accept: free for commercial use with attribution (or public domain). */
export const ALLOWED_PHOTO_LICENSES = /^(CC0|Public domain|CC BY(-SA)? [1-4]\.[05]( [a-z-]+)?)$/i;

export function photoFor(slug: string): RecipePhoto | undefined {
  const p = PHOTOS[slug];
  return p ? { path: `/recipe-photos/${slug}.jpg`, ...p } : undefined;
}

/** One-line credit, e.g. "Photo: Jane Doe, CC BY-SA 4.0 (cropped), via Wikimedia Commons". */
export const photoCredit = (p: RecipePhoto) =>
  p.own
    ? `Photo: ${brand.name}`
    : `Photo: ${p.author}, ${p.license}${/^(CC0|Public domain)$/i.test(p.license) ? '' : ' (cropped)'}, via Wikimedia Commons`;

export const PHOTO_SLUGS = Object.keys(PHOTOS);
