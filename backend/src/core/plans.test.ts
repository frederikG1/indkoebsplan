import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPlans, createPlans, matchesBrand, type PlanItem } from "./plans.ts";

const NETTO = 1;
const REMA = 2;
const LIDL = 3;

// Håndregnet eksempel (priser i øre):
//   mælk × 2: Netto 700, REMA 800    kaffe × 1: Netto 4000, Lidl 3500    smør × 1: REMA 2000
// Planer (dækning, pris):
//   REMA+Lidl  3 varer: 1600 + 3500 + 2000 = 7100
//   Netto+REMA 3 varer: 1400 + 4000 + 2000 = 7400
//   REMA       2 varer: 1600 + 2000        = 3600   ← reference (bedste med én butik)
//   Netto+Lidl 2 varer: 1400 + 3500        = 4900   (smør uden pris)
//   Netto      2 varer: 1400 + 4000        = 5400
//   Lidl       1 vare:  3500
// Besparelse for Netto+REMA: mælk 1600 − 1400 = 200, smør 2000 − 2000 = 0 → 200.
test("buildPlans vælger billigste tilbud, sorterer og beregner besparelse", () => {
  const items: PlanItem[] = [
    { itemId: 1, name: "mælk", quantity: 2, offers: [
      { offerId: 10, chainId: NETTO, productName: "tilbud 10", priceCents: 700 },
      { offerId: 11, chainId: REMA, productName: "tilbud 11", priceCents: 800 },
    ] },
    { itemId: 2, name: "kaffe", quantity: 1, offers: [
      { offerId: 20, chainId: NETTO, productName: "tilbud 20", priceCents: 4000 },
      { offerId: 21, chainId: LIDL, productName: "tilbud 21", priceCents: 3500 },
    ] },
    { itemId: 3, name: "smør", quantity: 1, offers: [
      { offerId: 30, chainId: REMA, productName: "tilbud 30", priceCents: 2000 },
    ] },
  ];

  const plans = buildPlans(items, [NETTO, REMA, LIDL], 2);

  assert.deepEqual(plans.map((p) => p.chainIds), [
    [REMA, LIDL], [NETTO, REMA], [REMA], [NETTO, LIDL], [NETTO], [LIDL],
  ]);
  assert.deepEqual(plans.map((p) => p.totalCents), [7100, 7400, 3600, 4900, 5400, 3500]);
  assert.equal(plans[1].savingsCents, 200);
  assert.equal(plans[3].lines[2].priceCents, null); // smør er uden pris hos Netto+Lidl
});

// REMA er dyrere end Netto på alt, så Netto+REMA ville bare være Netto med en ekstra butik.
test("buildPlans dropper kombinationer med en overflødig butik", () => {
  const items: PlanItem[] = [
    { itemId: 1, name: "mælk", quantity: 1, offers: [
      { offerId: 10, chainId: NETTO, productName: "tilbud 10", priceCents: 700 },
      { offerId: 11, chainId: REMA, productName: "tilbud 11", priceCents: 800 },
    ] },
  ];

  const plans = buildPlans(items, [NETTO, REMA], 2);

  assert.deepEqual(plans.map((p) => p.chainIds), [[NETTO], [REMA]]);
});

// Håndregnet eksempel. Placering (0, 0), og 0,01 breddegrad ≈ 1,11 km.
//   Netto (kæde 1) 1,11 km nord, REMA (kæde 2) 2,22 km syd, Lidl (kæde 3) 11 km væk → uden for 5 km.
//   mælk: Netto 700, REMA 800    smør: REMA 2000, Lidl 1000 (Lidl er for langt væk)
// Planer: Netto+REMA 2 varer 2700, REMA 2 varer 2800 ← reference, Netto 1 vare 700.
// Ruter: REMA tur-retur 4,45 km. Netto+REMA: 1,11 + 3,34 + 2,22 = 6,67 km → ekstra 2,22 km.
//        Netto tur-retur 2,22 km → ekstra 2,22 − 4,45 = −2,22 km.
test("createPlans finder butikker, planer og ekstra km", () => {
  const result = createPlans({
    location: { latitude: 0, longitude: 0 },
    items: [
      { id: 1, name: "mælk", categoryId: 10, quantity: 1, requiredBrand: null },
      { id: 2, name: "smør", categoryId: 20, quantity: 1, requiredBrand: null },
    ],
    stores: [
      { id: 1, chainId: NETTO, chainName: "Kæde", name: "Netto", latitude: 0.01, longitude: 0 },
      { id: 2, chainId: REMA, chainName: "Kæde", name: "REMA", latitude: -0.02, longitude: 0 },
      { id: 3, chainId: LIDL, chainName: "Kæde", name: "Lidl", latitude: 0.1, longitude: 0 },
    ],
    offers: [
      { offerId: 10, chainId: NETTO, productName: "tilbud 10", priceCents: 700, categoryId: 10 },
      { offerId: 11, chainId: REMA, productName: "tilbud 11", priceCents: 800, categoryId: 10 },
      { offerId: 20, chainId: REMA, productName: "tilbud 20", priceCents: 2000, categoryId: 20 },
      { offerId: 21, chainId: LIDL, productName: "tilbud 21", priceCents: 1000, categoryId: 20 },
    ],
  });

  assert.deepEqual(result.stores.map((s) => s.chainId), [NETTO, REMA]);
  assert.deepEqual(result.plans.map((p) => p.chainIds), [[NETTO, REMA], [REMA], [NETTO]]);
  assert.deepEqual(result.plans.map((p) => p.totalCents), [2700, 2800, 700]);
  const km = result.plans.map((p) => Math.round(p.extraKm * 100) / 100);
  assert.deepEqual(km, [2.22, 0, -2.22]);
});

test("matchesBrand kræver mærket som helt ord, uanset store og små bogstaver", () => {
  assert.equal(matchesBrand("Merrild Café 400 g", "merrild"), true);
  assert.equal(matchesBrand("Gevalia kaffe", "Merrild"), false);
  assert.equal(matchesBrand("BKIkaffe", "BKI"), false);
  assert.equal(matchesBrand("Gevalia kaffe", null), true);
  assert.equal(matchesBrand("Gevalia kaffe", "  "), true);
  assert.equal(matchesBrand("Merrild kaffe", "MERRILD"), true);
});

test("matchesBrand håndterer mærker med flere ord og tegn", () => {
  assert.equal(matchesBrand("Arla Lurpak smør 200 g", "Lurpak"), true);
  assert.equal(matchesBrand("Lurpak smør 200 g", "Arla Lurpak"), false);
  assert.equal(matchesBrand("Kaffe & Co 400g", "Kaffe & Co"), true);
});

// Kravet kommer fra request body, så det kan mangle eller have en forkert type.
test("matchesBrand tæller ugyldige krav som intet krav", () => {
  assert.equal(matchesBrand("Gevalia kaffe", undefined as unknown as null), true);
  assert.equal(matchesBrand("Gevalia kaffe", 42 as unknown as null), true);
  assert.equal(matchesBrand("Gevalia kaffe", "&"), true);
});

// Gevalia er billigst, men varen kræver Merrild, så kun Merrild-tilbuddet må bruges.
test("createPlans bruger kun tilbud, der opfylder mærkekravet", () => {
  const result = createPlans({
    location: { latitude: 0, longitude: 0 },
    items: [{ id: 1, name: "kaffe", categoryId: 30, quantity: 1, requiredBrand: "Merrild" }],
    stores: [
      { id: 1, chainId: NETTO, chainName: "Kæde", name: "Netto", latitude: 0.01, longitude: 0 },
      { id: 2, chainId: REMA, chainName: "Kæde", name: "REMA", latitude: -0.01, longitude: 0 },
    ],
    offers: [
      { offerId: 30, chainId: NETTO, productName: "Gevalia kaffe 400 g", priceCents: 3000, categoryId: 30 },
      { offerId: 31, chainId: REMA, productName: "Merrild Café 400 g", priceCents: 4500, categoryId: 30 },
    ],
  });

  const lines = result.plans.map((p) => p.lines[0]);
  assert.ok(lines.every((line) => line.offerId === 31 || line.offerId === null));
  assert.equal(result.plans[0].lines[0].offerId, 31);
});

// Ingen kaffe er fra Zoégas, så kaffen er "uden pris" i alle planer, mens mælken stadig købes.
test("createPlans markerer en vare uden pris, når intet tilbud opfylder mærkekravet", () => {
  const result = createPlans({
    location: { latitude: 0, longitude: 0 },
    items: [
      { id: 1, name: "mælk", categoryId: 10, quantity: 1, requiredBrand: null },
      { id: 2, name: "kaffe", categoryId: 30, quantity: 1, requiredBrand: "Zoégas" },
    ],
    stores: [
      { id: 1, chainId: NETTO, chainName: "Kæde", name: "Netto", latitude: 0.01, longitude: 0 },
    ],
    offers: [
      { offerId: 10, chainId: NETTO, productName: "Arla letmælk 1 l", priceCents: 1200, categoryId: 10 },
      { offerId: 30, chainId: NETTO, productName: "Merrild Café 400 g", priceCents: 4500, categoryId: 30 },
    ],
  });

  assert.ok(result.plans.length > 0);
  for (const plan of result.plans) {
    assert.equal(plan.lines.find((line) => line.itemId === 2)?.offerId, null);
    assert.equal(plan.lines.find((line) => line.itemId === 1)?.offerId, 10);
  }
});
