import type { ListItem, PlanWithKm } from "../../shared/types";

// Alle kald til backend ligger i denne fil.
const API_URL = "http://localhost:8080";

// EK, Guldbergsgade. Geolocation kommer i S4.
const LOCATION = { latitude: 55.6924, longitude: 12.5577 };

export type User = { id: number; username: string; email: string };
export type Store = { chainId: number; chainName: string; name: string; km: number };
export type PlansResult = { stores: Store[]; plans: PlanWithKm[] };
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
  items: ListItem[],
  maxStores: number,
  maxKm: number,
): Promise<PlansResult> {
  // Dags dato i dansk tid som "YYYY-MM-DD".
  const date = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Copenhagen" });
  const res = await send("POST", "/plans", { location: LOCATION, items, date, maxStores, maxKm });
  return res.json();
}
