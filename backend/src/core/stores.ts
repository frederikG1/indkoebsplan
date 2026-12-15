import { type Coordinates, distanceKm } from "./distance.ts";

export const DEFAULT_MAX_DISTANCE_KM = 5;

// Området, vi har butikker i: København, målt fra EK på Guldbergsgade.
// fetchStores henter 5 km længere ud, så steder i kanten også har alle butikker omkring sig.
export const COVERAGE_CENTER: Coordinates = { latitude: 55.6924, longitude: 12.5577 };
export const COVERAGE_KM = 10;

export type Store = Coordinates & {
  id: number;
  chainId: number;
  chainName: string; // fx "Lidl"
  name: string; // butikkens eget navn, fx "København N"
};

export type NearbyStore = Store & { km: number };

// Den nærmeste butik pr. kæde inden for maxKm fra placeringen (docs/planlaegning.md, afsnit 3).
// Kæder uden butik inden for radius er ikke med. Ved samme afstand vinder laveste butiks-id,
// så resultatet altid er det samme. Listen er sorteret efter kæde-id.
// Kalderen (API'et) validerer maxKm.
export function nearestStorePerChain(
  location: Coordinates,
  stores: Store[],
  maxKm = DEFAULT_MAX_DISTANCE_KM,
): NearbyStore[] {
  const nearest = new Map<number, NearbyStore>();
  for (const store of stores) {
    const km = distanceKm(location, store);
    if (km > maxKm) continue;

    const current = nearest.get(store.chainId);
    const closer = current === undefined || km < current.km;
    const sameButLowerId = current !== undefined && km === current.km && store.id < current.id;
    if (closer || sameButLowerId) nearest.set(store.chainId, { ...store, km });
  }
  return [...nearest.values()].sort((a, b) => a.chainId - b.chainId);
}
