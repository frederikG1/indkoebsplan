import db from "./connection.ts";
import { loadCategories } from "../core/categories.ts";

// Kør: npm run seed-categories
// Kun navnet gemmes i databasen. Keywords læses fra filen af matchingen.
const categories = loadCategories();

// En kategori, der slettes fra filen, bliver ikke slettet i databasen.
const insertCategory = db.prepare("INSERT OR IGNORE INTO category (name) VALUES (?)");

let inserted = 0;
for (const category of categories) {
  inserted += Number(insertCategory.run(category.name).changes);
}

console.log(`${inserted} nye kategorier (${categories.length} i alt i filen)`);
