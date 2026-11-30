import { Router } from "express";
import db from "../database/connection.ts";

const router = Router();

// Alle kategorier, så frontenden kan vælge en vares categoryId til POST /plans.
router.get("/categories", (req, res) => {
  const categories = db.prepare("SELECT id, name FROM category ORDER BY name").all();
  res.send(categories);
});

export default router;
