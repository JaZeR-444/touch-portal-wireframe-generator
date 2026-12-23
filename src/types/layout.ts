export interface Meta {
  name?: string;
  description?: string;
  version?: string;
  createdAt?: string;
  phase?: string;
}

export interface LayoutConfig {
  width: number;
  height: number;
  cols: number;
  rows: number;
  margin: number;
  gap: number;
  themeId: string;
  showGridLines: boolean;
  snapDivisor?: 0 | 1 | 2 | 4 | 8;
  bgImage?: { dataUrl: string; fit: 'cover' | 'contain' | 'fill' };
}

export interface SectionImage {
  dataUrl: string;
  fit: 'cover' | 'contain' | 'fill';
}

export interface Section {
  id: string;
  title: string;
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
  color: string | null;
  icon?: string | null;
  fillColor?: string | null;
  cornerRadius?: number;
  scrimOpacity?: number;
  image?: SectionImage;
}

export type LayoutMeta = Meta;

export interface WireframeLayout {
  meta?: Meta;
  config: LayoutConfig;
  sections: Section[];
}
