import { test } from "node:test";
import assert from "node:assert/strict";
import { categoryForItem, loadCategories } from "./categories.ts";

test("listepunkt får kategori ud fra navnet", () => {
  const categories = loadCategories();
  assert.equal(categoryForItem("Fløde", categories), "Fløde"); // præcist kategorinavn
  assert.equal(categoryForItem("letmælk", categories), "Mælk"); // via keywords
  assert.equal(categoryForItem("øl", categories), null); // findes ikke
});
