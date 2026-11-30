import raw from '../data/photos.json';

/** A freely licensed recipe photo and the credit its licence requires. */
export interface RecipePhoto {
  /** Path on the website (apps/web/public), e.g. /recipe-photos/rajma.jpg. */
  path: string;
  author: string;
  license: string;
  licenseUrl: string;
  /** Page of the original file (Wikimedia Commons). */
  sourceUrl: string;
}

interface PhotoEntry {
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
}

const PHOTOS = raw.photos as Record<string, PhotoEntry>;

/** Licences we accept: free for commercial use with attribution (or public domain). */
export const ALLOWED_PHOTO_LICENSES = /^(CC0|Public domain|CC BY(-SA)? [1-4]\.[05]( [a-z-]+)?)$/i;

export function photoFor(slug: string): RecipePhoto | undefined {
  const p = PHOTOS[slug];
  return p ? { path: `/recipe-photos/${slug}.jpg`, ...p } : undefined;
}

/** One-line credit, e.g. "Photo: Jane Doe, CC BY-SA 4.0 (cropped), via Wikimedia Commons". */
export const photoCredit = (p: RecipePhoto) =>
  `Photo: ${p.author}, ${p.license}${/^(CC0|Public domain)$/i.test(p.license) ? '' : ' (cropped)'}, via Wikimedia Commons`;

export const PHOTO_SLUGS = Object.keys(PHOTOS);
