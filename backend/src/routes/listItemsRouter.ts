import { Router } from "express";
import db from "../database/connection.ts";
import { isLoggedIn } from "../middleware/isLoggedIn.ts";
import { categoryForItem, loadCategories } from "../core/categories.ts";

const router = Router();
const categories = loadCategories(); // læses én gang, når serveren starter

// Kategoriens id ud fra varens navn. undefined = ikke genkendt.
function findCategoryId(name: string): number | undefined {
  const categoryName = categoryForItem(name, categories);
  if (categoryName === null) return undefined;
  const row = db.prepare("SELECT id FROM category WHERE name = ?").get(categoryName) as
    | { id: number }
    | undefined;
  return row?.id;
}

const notRecognized = (name: string) =>
  `"${name}" kunne ikke genkendes. Prøv et mere præcist navn, fx skiveost i stedet for ost.`;

// Kategorien for en vare, uden at den gemmes. Kræver ikke login,
// så en gæst kan lave en liste efter samme regler som en indlogget bruger.
router.get("/list-items/category", (req, res) => {
  const name = String(req.query.name);
  const categoryId = findCategoryId(name);
  if (categoryId === undefined) {
    return res.status(400).send({ errorMessage: notRecognized(name) });
  }
  res.send({ categoryId });
});

// Brugerens indkøbsliste.
router.get("/list-items", isLoggedIn, (req, res) => {
  const userId = req.session.userId!;
  const items = db
    .prepare(
      `SELECT id, user_id AS userId, category_id AS categoryId, name,
              required_brand AS requiredBrand, quantity
       FROM list_item
       WHERE user_id = ?
       ORDER BY id`,
    )
    .all(userId);
  res.send(items);
});

// Tilføjer en vare til listen.
router.post("/list-items", isLoggedIn, (req, res) => {
  const userId = req.session.userId!;
  const { name, quantity, requiredBrand } = req.body;
  if (!name) {
    return res.status(400).send({ errorMessage: "name er påkrævet" });
  }
  // Kategorien findes ud fra navnet. Brugeren vælger den ikke selv.
  const categoryId = findCategoryId(name);
  if (categoryId === undefined) {
    return res.status(400).send({ errorMessage: notRecognized(name) });
  }

  const item = db
    .prepare(
      `INSERT INTO list_item (user_id, category_id, name, required_brand, quantity)
       VALUES (?, ?, ?, ?, ?)
       RETURNING id, user_id AS userId, category_id AS categoryId, name,
                 required_brand AS requiredBrand, quantity`,
    )
    .get(
      userId,
      categoryId,
      name,
      requiredBrand ?? null,
      quantity ?? 1,
    );
  res.status(201).send(item);
});

// Retter en vare. Hele varen sendes med.
router.put("/list-items/:id", isLoggedIn, (req, res) => {
  const userId = req.session.userId!;
  const { name, quantity, requiredBrand } = req.body;
  if (!name) {
    return res.status(400).send({ errorMessage: "name er påkrævet" });
  }
  // Kategorien findes ud fra navnet. Brugeren vælger den ikke selv.
  const categoryId = findCategoryId(name);
  if (categoryId === undefined) {
    return res.status(400).send({ errorMessage: notRecognized(name) });
  }

  const item = db
    .prepare(
      `UPDATE list_item
       SET category_id = ?, name = ?, required_brand = ?, quantity = ?
       WHERE id = ? AND user_id = ?
       RETURNING id, user_id AS userId, category_id AS categoryId, name,
                 required_brand AS requiredBrand, quantity`,
    )
    .get(
      categoryId,
      name,
      requiredBrand ?? null,
      quantity ?? 1,
      Number(req.params.id),
      userId,
    );
  if (!item) {
    return res.status(404).send({ errorMessage: "Varen findes ikke" });
  }
  res.send(item);
});

// Sletter en vare.
router.delete("/list-items/:id", isLoggedIn, (req, res) => {
  const userId = req.session.userId!;
  const result = db
    .prepare("DELETE FROM list_item WHERE id = ? AND user_id = ?")
    .run(Number(req.params.id), userId);
  if (result.changes === 0) {
    return res.status(404).send({ errorMessage: "Varen findes ikke" });
  }
  res.sendStatus(204);
});

export default router;
