import { DashboardGlobePoint } from '@/types/contracts';

export interface ProjectedGlobePoint {
  id: string;
  label: string;
  value: number;
  region: string | null;
  source: 'ship' | 'region';
  latitude: number;
  longitude: number;
  x: number;
  y: number;
  size: number;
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

export function buildProjectedGlobePoints(points: DashboardGlobePoint[], width: number, height: number) {
  if (points.length === 0) {
    return [] as ProjectedGlobePoint[];
  }

  const maxValue = Math.max(...points.map((item) => item.weight), 1);

  return points.map((point) => {
    const { x, y } = projectToGlobe(point.latitude, point.longitude, width, height);

    return {
      id: point.id,
      label: point.label,
      value: point.weight,
      region: point.region,
      source: point.source,
      latitude: point.latitude,
      longitude: point.longitude,
      x,
      y,
      size: 6 + (point.weight / maxValue) * 10,
    };
  });
}
