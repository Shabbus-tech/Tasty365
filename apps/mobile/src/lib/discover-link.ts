import { router } from 'expo-router';
import type { BrowseFilter } from '@tasty365/content';

/** Opens Discover with a browse filter; Discover reads these as route params (same names as the website's query string). */
export function openDiscover(filter: BrowseFilter = {}) {
  router.navigate({ pathname: '/discover', params: Object.fromEntries(Object.entries(filter).map(([k, v]) => [k, String(v)])) });
}
