export interface GlobePoint {
  label: string;
  value: number;
  latitude: number;
  longitude: number;
  x: number;
  y: number;
  size: number;
}

type GeoSeed = {
  latitude: number;
  longitude: number;
  aliases: string[];
};

const REGION_SEEDS: GeoSeed[] = [
  { latitude: 37.1, longitude: -95.7, aliases: ['north america', 'usa', 'canada'] },
  { latitude: 15.8, longitude: -90.2, aliases: ['central america'] },
  { latitude: -15.6, longitude: -58.2, aliases: ['south america', 'latin america'] },
  { latitude: 48.7, longitude: 9.4, aliases: ['western europe'] },
  { latitude: 54.5, longitude: 15.2, aliases: ['northern europe'] },
  { latitude: 43.0, longitude: 25.0, aliases: ['eastern europe'] },
  { latitude: 41.7, longitude: 14.4, aliases: ['southern europe'] },
  { latitude: 28.4, longitude: 84.1, aliases: ['southern asia'] },
  { latitude: 34.0, longitude: 100.6, aliases: ['eastern asia', 'east asia'] },
  { latitude: 12.6, longitude: 104.9, aliases: ['southeastern asia', 'southeast asia'] },
  { latitude: 41.3, longitude: 69.3, aliases: ['central asia'] },
  { latitude: 31.0, longitude: 44.0, aliases: ['western asia', 'middle east'] },
  { latitude: 9.1, longitude: 8.7, aliases: ['western africa', 'west africa'] },
  { latitude: 1.5, longitude: 37.9, aliases: ['eastern africa', 'east africa'] },
  { latitude: 28.0, longitude: 17.0, aliases: ['northern africa', 'north africa'] },
  { latitude: -22.0, longitude: 24.0, aliases: ['southern africa'] },
  { latitude: 22.8, longitude: -102.5, aliases: ['mexico'] },
  { latitude: 18.2, longitude: -66.4, aliases: ['caribbean'] },
  { latitude: -25.2, longitude: 133.8, aliases: ['oceania', 'australia'] },
];

function normalizeLabel(label: string) {
  return label.trim().toLowerCase().replace(/\s+/g, ' ');
}

function hashLabel(label: string) {
  return Array.from(label).reduce((acc, char) => acc * 31 + char.charCodeAt(0), 7);
}

function resolveRegion(label: string) {
  const normalized = normalizeLabel(label);
  const directMatch = REGION_SEEDS.find((seed) => seed.aliases.some((alias) => normalized.includes(alias)));

  if (directMatch) {
    return { latitude: directMatch.latitude, longitude: directMatch.longitude };
  }

  const seed = hashLabel(normalized);
  return {
    latitude: ((seed % 120) - 60) * 0.9,
    longitude: ((seed % 320) - 160) * 0.95,
  };
}

function projectToGlobe(latitude: number, longitude: number, width: number, height: number) {
  const radius = Math.min(width, height) * 0.34;
  const centerX = width / 2;
  const centerY = height / 2;
  const latRadians = (latitude * Math.PI) / 180;
  const lonRadians = (longitude * Math.PI) / 180;
  const depth = 0.68 + Math.cos(latRadians) * 0.22;

  return {
    x: centerX + Math.sin(lonRadians) * radius * depth,
    y: centerY - Math.sin(latRadians) * radius * 0.92,
  };
}

export function buildGlobePoints(regions: Array<{ label: string; value: number }>, width: number, height: number) {
  if (regions.length === 0) {
    return [] as GlobePoint[];
  }

  const maxValue = Math.max(...regions.map((item) => item.value), 1);

  return regions.map((region) => {
    const { latitude, longitude } = resolveRegion(region.label);
    const { x, y } = projectToGlobe(latitude, longitude, width, height);

    return {
      label: region.label,
      value: region.value,
      latitude,
      longitude,
      x,
      y,
      size: 7 + (region.value / maxValue) * 11,
    };
  });
}
