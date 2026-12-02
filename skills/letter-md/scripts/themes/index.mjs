// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import chambers from './chambers.mjs';
import atelier from './atelier.mjs';
import commons from './commons.mjs';
import launch from './launch.mjs';
import studio from './studio.mjs';

export const THEMES = Object.fromEntries([chambers, atelier, commons, launch, studio].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'chambers';
