export interface ZoneDefinition {
  label: string;
  gridCol: number;
  gridRow: number;
  colSpan: number;
  rowSpan: number;
}

export interface ZonePreset {
  gridCols: number;
  gridRows: number;
  zones: ZoneDefinition[];
}

export const ZONE_PRESETS: Record<string, ZonePreset> = {
  full: {
    gridCols: 1,
    gridRows: 1,
    zones: [{ label: "Full Field", gridCol: 0, gridRow: 0, colSpan: 1, rowSpan: 1 }],
  },
  halves_ns: {
    gridCols: 1,
    gridRows: 2,
    zones: [
      { label: "North Half", gridCol: 0, gridRow: 0, colSpan: 1, rowSpan: 1 },
      { label: "South Half", gridCol: 0, gridRow: 1, colSpan: 1, rowSpan: 1 },
    ],
  },
  halves_ew: {
    gridCols: 2,
    gridRows: 1,
    zones: [
      { label: "East Half", gridCol: 0, gridRow: 0, colSpan: 1, rowSpan: 1 },
      { label: "West Half", gridCol: 1, gridRow: 0, colSpan: 1, rowSpan: 1 },
    ],
  },
  thirds: {
    gridCols: 1,
    gridRows: 3,
    zones: [
      { label: "North Third", gridCol: 0, gridRow: 0, colSpan: 1, rowSpan: 1 },
      { label: "Center Third", gridCol: 0, gridRow: 1, colSpan: 1, rowSpan: 1 },
      { label: "South Third", gridCol: 0, gridRow: 2, colSpan: 1, rowSpan: 1 },
    ],
  },
  quadrants: {
    gridCols: 2,
    gridRows: 2,
    zones: [
      { label: "NE Quadrant", gridCol: 0, gridRow: 0, colSpan: 1, rowSpan: 1 },
      { label: "NW Quadrant", gridCol: 1, gridRow: 0, colSpan: 1, rowSpan: 1 },
      { label: "SE Quadrant", gridCol: 0, gridRow: 1, colSpan: 1, rowSpan: 1 },
      { label: "SW Quadrant", gridCol: 1, gridRow: 1, colSpan: 1, rowSpan: 1 },
    ],
  },
  six_zones: {
    gridCols: 2,
    gridRows: 3,
    zones: [
      { label: "Zone 1", gridCol: 0, gridRow: 0, colSpan: 1, rowSpan: 1 },
      { label: "Zone 2", gridCol: 1, gridRow: 0, colSpan: 1, rowSpan: 1 },
      { label: "Zone 3", gridCol: 0, gridRow: 1, colSpan: 1, rowSpan: 1 },
      { label: "Zone 4", gridCol: 1, gridRow: 1, colSpan: 1, rowSpan: 1 },
      { label: "Zone 5", gridCol: 0, gridRow: 2, colSpan: 1, rowSpan: 1 },
      { label: "Zone 6", gridCol: 1, gridRow: 2, colSpan: 1, rowSpan: 1 },
    ],
  },
};

export const ZONE_PRESET_OPTIONS = [
  { value: "full", label: "Full Field (1 zone)" },
  { value: "halves_ns", label: "Halves N/S (2 zones)" },
  { value: "halves_ew", label: "Halves E/W (2 zones)" },
  { value: "thirds", label: "Thirds (3 zones)" },
  { value: "quadrants", label: "Quadrants (4 zones)" },
  { value: "six_zones", label: "Six Zones (2x3)" },
];

export function getZonePreset(presetKey: string): ZonePreset {
  return ZONE_PRESETS[presetKey] || ZONE_PRESETS.full;
}

export function computeZonesWithIds(presetKey: string): (ZoneDefinition & { id: string })[] {
  const preset = getZonePreset(presetKey);
  return preset.zones.map((z, i) => ({ ...z, id: `${presetKey}_${i}` }));
}

export function checkZoneLabelOverlap(
  zones1: string[],
  zones2: string[]
): boolean {
  const set = new Set(zones1);
  return zones2.some((z) => set.has(z));
}
