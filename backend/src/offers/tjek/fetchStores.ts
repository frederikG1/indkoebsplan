import db from "../../database/connection.ts";
import { DEALER_IDS, TJEK_API } from "./tjekApi.ts";

// Henter butikker inden for en radius af et fast punkt og gemmer dem i store.
// Kør: npm run fetch-stores
const CENTER = { latitude: 55.6924, longitude: 12.5577 }; // EK, Guldbergsgade
const RADIUS_METERS = 2000;
const MAX_STORES = 100; // Tjeks loft pr. kald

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

const params = new URLSearchParams({
  dealer_ids: Object.values(DEALER_IDS).join(","),
  r_lat: String(CENTER.latitude),
  r_lng: String(CENTER.longitude),
  r_radius: String(RADIUS_METERS),
  limit: String(MAX_STORES),
});
const res = await fetch(`${TJEK_API}/stores?${params}`);
if (!res.ok) throw new Error(`Tjek svarede ${res.status}`);
const stores = (await res.json()) as TjekStore[];

if (stores.length === MAX_STORES) {
  console.warn("Ramte loftet på 100 butikker, så nogle mangler. Gør radius mindre.");
}

saveStores(stores);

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
