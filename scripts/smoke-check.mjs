import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const get = p => readFileSync(p, "utf8");
const catalog = get("src/features/store/store.ts");
assert.match(catalog, /products:\[\], stock:\{\}, shipping:\[\]/, "No fabricated catalog when database unavailable");
const checkout = get("src/app/(store)/checkout/page.tsx");
assert.doesNotMatch(checkout, /requestId\.current|previewOrder|\/api\/orders/, "Checkout must not create unpaid orders before a real gateway is connected");
assert.match(checkout, /catalogStatus !== "ready"/, "Checkout must wait for real inventory");
const orders = get("src/app/api/orders/route.ts");
assert.match(orders, /FOR UPDATE/, "Product inventory must be locked in transactions");
assert.match(orders, /idempotency-key/, "Order requests must use idempotency key");
const admin = get("src/app/api/admin/route.ts");
// Both admin endpoints must reject users without the admin role.
// Avoid coupling this smoke test to a particular helper name (`admin()` vs `currentUser()`).
for (const method of ["GET", "PATCH"]) {
  const start = admin.indexOf(`export async function ${method}(`);
  assert.ok(start >= 0, `Missing admin ${method} endpoint`);
  const next = admin.indexOf("export async function ", start + 1);
  const handler = admin.slice(start, next < 0 ? undefined : next);
  assert.ok(
    /await admin\(\)/.test(handler) ||
    /\(await currentUser\(\)\)\?\.role\s*!==\s*["']admin["']/.test(handler),
    `Admin authorization required for ${method}`
  );
}

for (const f of ["db/001_init.sql","db/002_safety.sql","src/app/(store)/help/page.tsx","src/features/store/useStore.ts"]) assert.ok(existsSync(f), `Missing ${f}`);
console.log("Source smoke checks passed");
