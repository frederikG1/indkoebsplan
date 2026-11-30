import { Router } from "express";
import db from "../database/connection.ts";
import { type CategoryOffer, createPlans } from "../core/plans.ts";
import type { Store } from "../core/stores.ts";

const router = Router();


router.post("/plans", (req, res) => {
  const { location, items, maxStores, maxKm } = req.body;
  if (!location || !items?.length) {
    return res.status(400).send({ errorMessage: "location og items er påkrævet" });
  }

  // Indkøbsdatoen (standard i dag)
  const date: string = req.body.date ?? new Date().toISOString().slice(0, 10);
  const moment = `${date}T12:00:00.000Z`;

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
    .all(moment, moment) as CategoryOffer[];

  const result = createPlans({ location, items, stores, offers, maxStores, maxKm });
  if (result.stores.length === 0) {
    return res.status(422).send({ errorMessage: "Ingen butikker inden for afstanden. Øg den." });
  }
  res.send(result);
});

export default router;
