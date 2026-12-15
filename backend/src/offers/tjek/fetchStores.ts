import { COVERAGE_CENTER, COVERAGE_KM, DEFAULT_MAX_DISTANCE_KM } from "../../core/stores.ts";
import db from "../../database/connection.ts";
import { DEALER_IDS, TJEK_API } from "./tjekApi.ts";

// Henter butikkerne i København og gemmer dem i store.
// Kør: npm run fetch-stores
const RADIUS_METERS = (COVERAGE_KM + DEFAULT_MAX_DISTANCE_KM) * 1000;
const PAGE_SIZE = 100; // Tjek giver højst 100 pr. kald, så butikkerne hentes side for side
const MAX_PAGES = 20; // stopper løkken, hvis API'et en dag ignorerer offset

type TjekStore = {
  id: string;
  name: string;
  street: string;
  zip_code: string;
  city: string;
  latitude: number;
  longitude: number;
  dealer: { name: string; description: string };
};

saveStores(await getAllStores());

async function getAllStores(): Promise<TjekStore[]> {
  const stores: TjekStore[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const params = new URLSearchParams({
      dealer_ids: Object.values(DEALER_IDS).join(","),
      r_lat: String(COVERAGE_CENTER.latitude),
      r_lng: String(COVERAGE_CENTER.longitude),
      r_radius: String(RADIUS_METERS),
      limit: String(PAGE_SIZE),
      offset: String(page * PAGE_SIZE),
    });
    const res = await fetch(`${TJEK_API}/stores?${params}`);
    if (!res.ok) throw new Error(`Tjek svarede ${res.status}`);
    const batch = (await res.json()) as TjekStore[];
    stores.push(...batch);
    if (batch.length < PAGE_SIZE) return stores; // sidste side
  }
  throw new Error(`Fik mere end ${MAX_PAGES} sider butikker. Tjek, om offset stadig virker.`);
}

function saveStores(stores: TjekStore[]) {
  // Samme kædenavn som importOffers, så rækkefølgen af scripts er ligegyldig.
  const insertChain = db.prepare("INSERT OR IGNORE INTO chain (name, description) VALUES (?, ?)");
  const findChain = db.prepare("SELECT id FROM chain WHERE name = ?");
  // Upsert: scriptet kan køres igen uden dubletter.
  const upsertStore = db.prepare(
    `INSERT INTO store (chain_id, external_id, name, address, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (chain_id, external_id) DO UPDATE SET
       name = excluded.name, address = excluded.address,
       latitude = excluded.latitude, longitude = excluded.longitude`,
  );

  db.exec("BEGIN");
  try {
    for (const s of stores) {
      insertChain.run(s.dealer.name, s.dealer.description);
      const chain = findChain.get(s.dealer.name) as { id: number };
      const address = `${s.street}, ${s.zip_code} ${s.city}`;
      upsertStore.run(chain.id, s.id, s.name, address, s.latitude, s.longitude);
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  console.log(`Gemte ${stores.length} butikker inden for ${RADIUS_METERS} m`);
}
