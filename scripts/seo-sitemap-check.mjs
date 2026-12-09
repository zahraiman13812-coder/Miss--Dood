/** Sitemap must contain live pages only, and fail closed on DB errors. */
import assert from "node:assert/strict";
import ts from "typescript";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const source = readFileSync("src/app/sitemap.ts", "utf8");
const code = ts.transpileModule(source, {
  compilerOptions: {target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS},
}).outputText;
const cms = {catalog: {categories: [
  {slug:"lighters", brands:[{slug:"zippo"},{slug:"empty"}]},
  {slug:"charcoal", brands:[]},
]}};
let fail = false;
const db = {query: async () => {
  if (fail) throw new Error("DATABASE_UNAVAILABLE");
  return {rows: [{slug:"lighter-1",category:"lighters",brand:"zippo",updated_at:new Date("2026-12-08T00:00:00Z")}]};
}};
const exports = {};
vm.runInNewContext(code, {
  exports,
  require: id => ({
    "@/lib/site-cms": {getCms: async () => cms},
    "@/lib/db": {db: () => db},
    "@/lib/seo": {SITE_ORIGIN: "https://missdood.ir"},
  })[id] ?? {},
  Set, Date,
});
const urls = await exports.default();
const paths = [...urls].map(row => row.url);
assert.ok(paths.includes("https://missdood.ir/products/lighter-1"));
assert.ok(paths.includes("https://missdood.ir/categories/lighters/zippo"));
assert.ok(!paths.includes("https://missdood.ir/categories/lighters/empty"));
assert.ok(!paths.includes("https://missdood.ir/categories/charcoal"));
assert.ok(paths.every(url => url.startsWith("https://missdood.ir/")));
fail = true;
await assert.rejects(exports.default(), /DATABASE_UNAVAILABLE/);
console.log("Sitemap tests passed: canonical origin, live landing pages only, no partial response on DB failure.");
