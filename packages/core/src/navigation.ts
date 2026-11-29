/** Main app sections (blueprint §3). Shared so web and mobile stay in step. */
export const MAIN_SECTIONS = [
  { key: 'home', label: 'Home', path: '/', purpose: 'Personalised daily discovery' },
  { key: 'discover', label: 'Discover', path: '/discover', purpose: 'Browse and search recipes' },
  { key: 'planner', label: 'Meal Planner', path: '/planner', purpose: 'Weekly meal planning' },
  { key: 'grocery', label: 'Grocery', path: '/grocery', purpose: 'Shopping list management' },
  { key: 'saved', label: 'Saved', path: '/saved', purpose: 'Favourite recipes' },
  { key: 'profile', label: 'Profile', path: '/profile', purpose: 'Preferences, account and subscription' },
] as const;
export type SectionKey = (typeof MAIN_SECTIONS)[number]['key'];
