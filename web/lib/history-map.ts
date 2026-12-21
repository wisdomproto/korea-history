import type { HistoryPlace } from "./history-events";

export const MAP_WIDTH = 1600, MAP_HEIGHT = 1783;
const mercator = (lat: number) => Math.asinh(Math.tan(lat * Math.PI / 180));

// Both map renderers use the same Web Mercator crop as the relief and coastal rasters.
export function mapProject(place: Pick<HistoryPlace, "lon" | "lat">): [number, number] {
  const x = (place.lon - 118) / 19 * MAP_WIDTH;
  const y = (mercator(46.5) - mercator(place.lat)) / (mercator(46.5) - mercator(30)) * MAP_HEIGHT;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}
