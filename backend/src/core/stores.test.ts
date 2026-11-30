import { test } from "node:test";
import assert from "node:assert/strict";
import { distanceKm } from "./distance.ts";
import { nearestStorePerChain } from "./stores.ts";

// Håndregnet: 0,01 breddegrad er 2 * π * 6371 / 360 / 100 ≈ 1,11 km.
// Placeringen er (0, 0), så butikkernes afstand kan læses direkte af breddegraden.
const home = { latitude: 0, longitude: 0 };

test("vælger den nærmeste af to butikker i samme kæde", () => {
  const stores = [
    { id: 1, chainId: 1, chainName: "Kæde", name: "Langt væk", latitude: 0.02, longitude: 0 }, // ca. 2,22 km
    { id: 2, chainId: 1, chainName: "Kæde", name: "Tæt på", latitude: 0.01, longitude: 0 }, // ca. 1,11 km
  ];
  const result = nearestStorePerChain(home, stores);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 2);
  assert.ok(Math.abs(result[0].km - 1.11) < 0.01);
});

// Uden maxKm bruges standarden på 5 km, som ligger mellem de to butikker.
test("en kæde, hvis eneste butik ligger uden for radius, er ikke med", () => {
  const stores = [
    { id: 1, chainId: 1, chainName: "Kæde", name: "Inden for", latitude: 0.01, longitude: 0 }, // ca. 1,11 km
    { id: 2, chainId: 2, chainName: "Kæde", name: "Uden for", latitude: 0.05, longitude: 0 }, // ca. 5,56 km
  ];
  const result = nearestStorePerChain(home, stores);
  assert.deepEqual(
    result.map((s) => s.chainId),
    [1],
  );
});

test("én butik pr. kæde, sorteret efter kæde-id", () => {
  const stores = [
    { id: 1, chainId: 2, chainName: "Kæde", name: "Kæde 2", latitude: 0.01, longitude: 0 },
    { id: 2, chainId: 1, chainName: "Kæde", name: "Kæde 1", latitude: 0.02, longitude: 0 },
  ];
  assert.deepEqual(
    nearestStorePerChain(home, stores).map((s) => s.chainId),
    [1, 2],
  );
});

// Radius er den beregnede afstand, så testen ikke afhænger af decimaler.
test("en butik præcis på radius er med", () => {
  const store = { id: 1, chainId: 1, chainName: "Kæde", name: "På grænsen", latitude: 0.03, longitude: 0 };
  const km = distanceKm(home, store);
  assert.equal(nearestStorePerChain(home, [store], km).length, 1);
});

// Nord og syd for placeringen ligger præcis lige langt væk.
test("ved samme afstand vinder laveste butiks-id", () => {
  const stores = [
    { id: 7, chainId: 1, chainName: "Kæde", name: "Nord", latitude: 0.01, longitude: 0 },
    { id: 3, chainId: 1, chainName: "Kæde", name: "Syd", latitude: -0.01, longitude: 0 },
  ];
  const result = nearestStorePerChain(home, stores);
  assert.equal(result[0].id, 3);
});

test("ingen butikker inden for radius giver en tom liste", () => {
  const stores = [{ id: 1, chainId: 1, chainName: "Kæde", name: "Langt væk", latitude: 1, longitude: 0 }];
  assert.deepEqual(nearestStorePerChain(home, stores), []);
});
