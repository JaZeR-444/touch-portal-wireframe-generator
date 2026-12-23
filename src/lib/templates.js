import seedLayout from '../../public/tp-wireframe-layout.json';
import templatesData from '../../public/data/templates.json';
import notionColorsData from '../../public/data/notion-colors.json';

export const NOTION_COLORS = Object.fromEntries(notionColorsData.map(c => [c.id, c.hex]));

export const DEFAULT_CONFIG = {
  width: 1920,
  height: 1080,
  cols: 15,
  rows: 7,
  margin: 32,
  gap: 16,
  themeId: 'dark',
  showGridLines: true,
  snapDivisor: 1
};

export const TEMPLATES = templatesData;

export const getSeedLayout = () => seedLayout;
