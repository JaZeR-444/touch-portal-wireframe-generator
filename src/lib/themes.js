import themesArray from '../../public/data/themes.json';
export const THEMES = Object.fromEntries(themesArray.map(t => [t.id, t]));
