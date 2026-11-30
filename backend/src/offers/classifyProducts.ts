import db from "../database/connection.ts";
import { loadCategories, matchCategories } from "../core/categories.ts";

// Kører keyword-matchingen (matchCategories, se docs/matching.md) på alle produkter og gemmer resultatet i product_category.
// Tabellen bygges forfra hver gang, så ændrede keywords slår igennem ved næste import.
// Produkter uden kategori får ingen rækker og indgår derfor ikke i planer.
export function classifyProducts() {
  const categories = loadCategories();
  const rows = db.prepare("SELECT id, name FROM category").all() as { id: number; name: string }[];
  const categoryIds = new Map<string, number>();
  for (const row of rows) categoryIds.set(row.name, row.id);
  if (categoryIds.size === 0) {
    throw new Error("Ingen kategorier i databasen. Kør npm run seed-categories først.");
  }

  const products = db.prepare("SELECT id, name FROM product").all() as {
    id: number;
    name: string;
  }[];
  const insert = db.prepare("INSERT INTO product_category (product_id, category_id) VALUES (?, ?)");

  let classified = 0;
  const missing = new Set<string>();

  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM product_category");
    for (const product of products) {
      let inserted = false;
      for (const name of matchCategories(product.name, categories)) {
        const categoryId = categoryIds.get(name);
        if (categoryId === undefined) {
          missing.add(name);
          continue;
        }
        insert.run(product.id, categoryId);
        inserted = true;
      }
      if (inserted) classified++;
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  if (missing.size > 0) {
    console.warn(`Kategorier mangler i databasen (kør seed-categories): ${[...missing].join(", ")}`);
  }
  console.log(`Klassificerede ${classified} af ${products.length} produkter`);
}
