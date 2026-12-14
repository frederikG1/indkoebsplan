import { Router } from "express";
import db from "../database/connection.ts";

const router = Router();

// Alle kategorier. Frontenden bruger navnene som forslag, når man skriver en vare.
router.get("/categories", (req, res) => {
  const categories = db.prepare("SELECT id, name FROM category ORDER BY name").all();
  res.send(categories);
});

export default router;
