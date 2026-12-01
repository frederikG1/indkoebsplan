import type { Plan, PlanLine, PlanWithKm } from "../../../shared/types.ts";
import { type Coordinates, extraKm, MAX_STOPS } from "./distance.ts";
import { type NearbyStore, nearestStorePerChain, type Store } from "./stores.ts";
import { normalize } from "./categories.ts";

// Beregner planer for 1–3 kæder ud fra listepunkter med matchede tilbud.
// Reglerne står i docs/planlaegning.md, afsnit 4.

export type PlanOffer = {
  offerId: number;
  chainId: number;
  productName: string;
  priceCents: number;
};

// Et listepunkt med de tilbud, der passer til det. Kalderen har allerede
// matchet tilbuddene og filtreret på mærkekrav og gyldighedsdato.
export type PlanItem = {
  itemId: number;
  name: string;
  quantity: number;
  offers: PlanOffer[];
};

export const DEFAULT_MAX_STORES = 2;

// Alle måder at vælge `size` elementer på, fx ([1, 2, 3], 2) → [[1, 2], [1, 3], [2, 3]].
function combinations<T>(items: T[], size: number): T[][] {
  if (size === 0) return [[]];
  // Vælg hvert element som det første, og kombinér det med elementerne efter det.
  return items.flatMap((item, i) =>
    combinations(items.slice(i + 1), size - 1).map((rest) => [item, ...rest]),
  );
}

// Det billigste tilbud på varen blandt kombinationens kæder.
// Ved samme pris vinder laveste kæde-id, så resultatet altid er det samme.
function cheapestLine(item: PlanItem, chainIds: number[]): PlanLine {
  let best: PlanOffer | null = null;
  for (const offer of item.offers) {
    if (!chainIds.includes(offer.chainId)) continue;
    const cheaper = best === null || offer.priceCents < best.priceCents;
    const sameButLowerId =
      best !== null && offer.priceCents === best.priceCents && offer.chainId < best.chainId;
    if (cheaper || sameButLowerId) best = offer;
  }

  if (best === null) {
    return { itemId: item.itemId, offerId: null, chainId: null, productName: null, priceCents: null };
  }
  return {
    itemId: item.itemId,
    offerId: best.offerId,
    chainId: best.chainId,
    productName: best.productName,
    priceCents: best.priceCents * item.quantity,
  };
}

// Flest dækkede varer først, så laveste pris, så færrest butikker, så laveste kæde-id'er.
function comparePlans(a: Plan, b: Plan): number {
  if (a.coveredCount !== b.coveredCount) return b.coveredCount - a.coveredCount;
  if (a.totalCents !== b.totalCents) return a.totalCents - b.totalCents;
  if (a.chainIds.length !== b.chainIds.length) return a.chainIds.length - b.chainIds.length;
  for (let i = 0; i < a.chainIds.length; i++) {
    if (a.chainIds[i] !== b.chainIds[i]) return a.chainIds[i] - b.chainIds[i];
  }
  return 0;
}

// `chainIds` er kun de kæder, der har en butik inden for brugerens radius.
export function buildPlans(
  items: PlanItem[],
  chainIds: number[],
  maxStores = DEFAULT_MAX_STORES,
): Plan[] {
  if (maxStores < 1 || maxStores > MAX_STOPS) {
    throw new Error(`maxStores skal være mellem 1 og ${MAX_STOPS}, fik ${maxStores}`);
  }
  if (items.length === 0 || chainIds.length === 0) return [];

  const sortedChains = [...chainIds].sort((a, b) => a - b);
  const plans: Plan[] = [];

  for (let size = 1; size <= Math.min(maxStores, sortedChains.length); size++) {
    for (const combo of combinations(sortedChains, size)) {
      const lines = items.map((item) => cheapestLine(item, combo));

      // Drop planen, hvis en af kæderne ikke bruges til nogen vare. Så er den
      // bare en mindre plan med en overflødig butik.
      const usedChains = new Set(lines.map((line) => line.chainId));
      if (!combo.every((chainId) => usedChains.has(chainId))) continue;

      const covered = lines.filter((line) => line.priceCents !== null);
      plans.push({
        chainIds: combo,
        lines,
        totalCents: covered.reduce((sum, line) => sum + (line.priceCents ?? 0), 0),
        coveredCount: covered.length,
        savingsCents: 0, // sættes nedenfor, når referenceplanen kendes
      });
    }
  }

  plans.sort(comparePlans);

  // Referenceplanen er den bedste plan med én butik. Findes der ingen
  // (ingen kæde dækker nogen vare), er der ingen planer at sammenligne.
  const reference = plans.find((plan) => plan.chainIds.length === 1);
  if (!reference) return plans;

  // Besparelse = referencens pris minus planens pris for de varer, begge planer dækker.
  // Linjerne står i samme rækkefølge som `items`, så index i passer i begge planer.
  for (const plan of plans) {
    let savings = 0;
    plan.lines.forEach((line, i) => {
      const refPrice = reference.lines[i].priceCents;
      if (line.priceCents !== null && refPrice !== null) {
        savings += refPrice - line.priceCents;
      }
    });
    plan.savingsCents = savings;
  }

  return plans;
}

// Et listepunkt, som klienten sender det i POST /plans.
export type RequestItem = {
  id: number;
  name: string;
  categoryId: number;
  quantity: number;
  requiredBrand: string | null; // fx "Merrild" (user story 2)
};

// true, hvis der intet krav er, eller mærket står som helt ord i produktnavnet.
// Tjek har intet mærkefelt, så overskriften er det eneste sted, mærket står.
// Kravet kommer fra request body, så alt andet end en tekst med bogstaver eller tal
// (fx undefined, et tal eller "&") tæller som "intet krav".
export function matchesBrand(productName: string, requiredBrand: string | null): boolean {
  if (typeof requiredBrand !== "string") return true;
  const brand = normalize(requiredBrand);
  if (brand.trim() === "") return true;
  return normalize(productName).includes(brand);
}

// Et gyldigt tilbud fra databasen med én af produktets kategorier.
export type CategoryOffer = PlanOffer & { categoryId: number };

export type CreatePlansInput = {
  location: Coordinates;
  items: RequestItem[];
  stores: Store[];
  offers: CategoryOffer[];
  maxStores?: number;
  maxKm?: number;
};

// Hele vejen fra liste til planer: nærmeste butik pr. kæde, tilbud pr. vare,
// planer og ekstra km. Routeren henter butikker og tilbud fra databasen og kalder denne.
// Er `stores` tom, ligger der ingen butik inden for radius.
export function createPlans(input: CreatePlansInput): {
  stores: NearbyStore[];
  plans: PlanWithKm[];
} {
  const stores = nearestStorePerChain(input.location, input.stores, input.maxKm);

  // Hvert listepunkt får de tilbud, der ligger i dets kategori og opfylder mærkekravet.
  const planItems: PlanItem[] = input.items.map((item) => ({
    itemId: item.id,
    name: item.name,
    quantity: item.quantity,
    offers: input.offers.filter(
      (offer) =>
        offer.categoryId === item.categoryId &&
        matchesBrand(offer.productName, item.requiredBrand),
    ),
  }));

  const chainIds = stores.map((store) => store.chainId);
  const plans = buildPlans(planItems, chainIds, input.maxStores);

  // Ekstra km måles mod referenceplanen, som er den første plan med én butik.
  // Samme regel som i buildPlans. Ændres den, skal den ændres begge steder.
  const storeByChain = new Map(stores.map((store) => [store.chainId, store]));
  // Findes altid: buildPlans får kun kæder fra stores.
  const stopsFor = (plan: Plan) => plan.chainIds.map((id) => storeByChain.get(id)!);
  const reference = plans.find((plan) => plan.chainIds.length === 1);
  const referenceStops = reference ? stopsFor(reference) : [];

  return {
    stores,
    plans: plans.map((plan) => ({
      ...plan,
      extraKm: extraKm(input.location, stopsFor(plan), referenceStops),
    })),
  };
}
