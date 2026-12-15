import type { ListItem, PlanWithKm } from "../../shared/types";

// Alle kald til backend ligger i denne fil.
const API_URL = "http://localhost:8080";

export type User = { id: number; username: string; email: string };
export type Store = { chainId: number; chainName: string; name: string; km: number };
export type PlansResult = { stores: Store[]; plans: PlanWithKm[] };
// Et sted, afstandene kan regnes fra. label er den tekst, brugeren ser.
export type Place = { label: string; latitude: number; longitude: number };
export type NewListItem = {
  name: string;
  requiredBrand: string | null;
  quantity: number;
};

// Sender en forespørgsel til backend og giver svaret tilbage.
// credentials: "include" sender login-cookien med.
// Svarer serveren med en fejl (fx 401), kastes fejlbeskeden, så siden kan vise den.
async function send(method: string, path: string, body?: object): Promise<Response> {
  const res = await fetch(API_URL + path, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({})); // uventede fejl (500) er ikke JSON
    throw new Error(data.errorMessage ?? "Noget gik galt");
  }
  return res;
}

// Den indloggede bruger, eller null hvis man ikke er logget ind.
export async function getMe(): Promise<User | null> {
  try {
    const res = await send("GET", "/auth/me");
    return await res.json();
  } catch {
    return null;
  }
}

export async function login(email: string, password: string): Promise<User> {
  const res = await send("POST", "/auth/login", { email, password });
  return res.json();
}

// Opretter en konto. Backend logger også ind med det samme.
export async function signup(username: string, email: string, password: string): Promise<User> {
  const res = await send("POST", "/auth/signup", { username, email, password });
  return res.json();
}

export async function logout(): Promise<void> {
  await send("POST", "/auth/logout");
}

// Varenavnene, systemet kender. Bruges som forslag, når man skriver en vare.
export async function getCategories(): Promise<{ id: number; name: string }[]> {
  const res = await send("GET", "/categories");
  return res.json();
}

// Kategorien for et varenavn, uden at varen gemmes. Bruges, når man ikke er logget ind.
// Kaster fejlbeskeden, hvis navnet ikke kan genkendes.
export async function matchCategory(name: string): Promise<number> {
  const res = await send("GET", `/list-items/category?name=${encodeURIComponent(name)}`);
  const data: { categoryId: number } = await res.json();
  return data.categoryId;
}

export async function getListItems(): Promise<ListItem[]> {
  const res = await send("GET", "/list-items");
  return res.json();
}

export async function addListItem(item: NewListItem): Promise<ListItem> {
  const res = await send("POST", "/list-items", item);
  return res.json();
}

export async function deleteListItem(id: number): Promise<void> {
  await send("DELETE", `/list-items/${id}`);
}

// maxStores: højst så mange butikker i én plan (1–3). maxKm: kun butikker inden for så mange km.
export async function createPlans(
  place: Place,
  items: ListItem[],
  maxStores: number,
  maxKm: number,
): Promise<PlansResult> {
  // Dags dato i dansk tid som "YYYY-MM-DD".
  const date = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Copenhagen" });
  const res = await send("POST", "/plans", {
    location: { latitude: place.latitude, longitude: place.longitude },
    items, date, maxStores, maxKm,
  });
  return res.json();
}

// Det, vi bruger af et svar fra Photon.
type PhotonFeature = {
  geometry: { coordinates: [number, number] }; // længdegrad først, så breddegrad
  properties: {
    type: string; // "house", "street", "district" (bydel) ...
    name?: string;
    street?: string;
    housenumber?: string;
    postcode?: string;
    city?: string;
  };
};

// Finder bydele, veje og adresser i København. Photon er en gratis søgetjeneste,
// der bygger på OpenStreetMap. Den er det eneste kald, der ikke går til vores egen backend.
export async function searchPlaces(query: string): Promise<Place[]> {
  const params = new URLSearchParams({
    q: query,
    limit: "5",
    bbox: "12.40,55.60,12.72,55.785", // firkant om København: vest, syd, øst, nord
  });
  // Kun steder/adresser og veje, ikke fx restauranter.
  params.append("osm_tag", "place");
  params.append("osm_tag", "highway");

  const res = await fetch(`https://photon.komoot.io/api/?${params}`);
  if (!res.ok) throw new Error("Søgningen svarer ikke");
  const data: { features: PhotonFeature[] } = await res.json();

  const places = data.features.map(({ geometry, properties: p }) => {
    const [longitude, latitude] = geometry.coordinates;
    const name = p.housenumber ? `${p.street ?? p.name ?? ""} ${p.housenumber}` : (p.name ?? "");
    // En bydel har flere postnumre, så kun veje og adresser får postnummer og by med.
    const hasPostcode = p.type === "house" || p.type === "street";
    const label = hasPostcode ? `${name}, ${p.postcode ?? ""} ${p.city ?? ""}`.trim() : name;
    return { label, latitude, longitude };
  });
  // En lang vej kan komme flere gange med samme navn. Behold den første.
  return places.filter((place, i) => places.findIndex((p) => p.label === place.label) === i);
}
