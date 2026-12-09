/** Deterministic checks of structured-data rules, without contacting the real DB. */
import assert from "node:assert/strict";
import ts from "typescript";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const source = readFileSync("src/lib/product-schema.ts", "utf8");
const code = ts.transpileModule(source, {
  compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022},
}).outputText;
const exports = {};
vm.runInNewContext(code, {
  exports,
  require: () => ({
    absoluteSiteUrl: path => new URL(path, "https://missdood.ir").toString(),
    seoDescription: value => value,
  }),
  URL,
});
const build = exports.buildProductStructuredData;
const base = {
  slug: "test-item", name: "فندک تست", category: "lighters", brand: "my-brand",
  description: "توضیح واقعی", image: "/images/test.webp", priceToman: 125000,
};
const valid = build(base, 3, "برند واقعی");
assert.equal(valid["@type"], "Product");
assert.equal(valid.offers.priceCurrency, "IRR");
assert.equal(valid.offers.price, 1250000);
assert.equal(valid.offers.availability, "https://schema.org/InStock");
assert.equal(valid.brand.name, "برند واقعی");
assert.equal(valid.url, "https://missdood.ir/products/test-item");
assert.ok(!("review" in valid) && !("aggregateRating" in valid));
assert.equal(build({...base, priceToman: null}, 3), null);
assert.equal(build({...base, priceToman: 0}, 3), null);
assert.equal(build({...base, priceToman: 1.1}, 3), null);
assert.equal(build({...base, priceToman: Number.MAX_SAFE_INTEGER}, 3), null);
for (const category of ["tobacco", "cigarettes", "pods", "e-liquid", "nic-salt", "hookah"])
  assert.equal(build({...base, category}, 3), null);
const soldOut = build(base, 0);
assert.equal(soldOut.offers.availability, "https://schema.org/OutOfStock");
assert.ok(!("brand" in build(base, 2)), "Unknown brand slugs must not be exposed as brand names");
console.log("Product schema tests passed: currency, real offers, stock, restricted categories, unknown prices/brands.");
