import { Router } from "express";
import db from "../database/connection.ts";
import { type CategoryOffer, createPlans } from "../core/plans.ts";
import type { Store } from "../core/stores.ts";

const router = Router();

// date er indkøbsdagen som "YYYY-MM-DD". Frontenden sender dags dato i dansk tid.
router.post("/plans", (req, res) => {
  const { location, items, maxStores, maxKm, date } = req.body;
  if (!location || !items?.length || !date) {
    return res.status(400).send({ errorMessage: "location, items og date er påkrævet" });
  }

  // Kun tilbud, der gælder på indkøbsdagen. Kl. 12 UTC ligger midt på den danske dag.
  const midday = `${date}T12:00:00.000Z`;

  const stores = db
    .prepare("SELECT id, chain_id AS chainId, name, latitude, longitude FROM store")
    .all() as Store[];

  const offers = db
    .prepare(
      `SELECT o.id AS offerId, o.chain_id AS chainId, o.price_cents AS priceCents,
              pc.category_id AS categoryId
       FROM offer o
       JOIN product_category pc ON pc.product_id = o.product_id
       WHERE o.valid_from <= ? AND o.valid_to >= ?`,
    )
    .all(midday, midday) as CategoryOffer[];

  const result = createPlans({ location, items, stores, offers, maxStores, maxKm });
  if (result.stores.length === 0) {
    return res.status(422).send({ errorMessage: "Ingen butikker inden for afstanden. Øg den." });
  }
  res.send(result);
});

export default router;
