import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const get = path => readFileSync(path, "utf8");
const sql = get("db/015_payment_state.sql");
const api = get("src/app/api/orders/route.ts");
const checkout = get("src/app/(store)/checkout/page.tsx");
assert.match(sql, /payment_status text NOT NULL DEFAULT 'unpaid'/);
assert.match(api, /paymentStatus:"unpaid"/);
assert.doesNotMatch(api, /paymentStatus:"paid"/);
assert.match(checkout, /startPayment/);
assert.match(checkout, />پرداخت<\/button>/);
assert.doesNotMatch(checkout, /\/api\/orders|previewOrder|آزمایش سفارش|ثبت سفارش پرداخت‌نشده/);
assert.ok(!existsSync("src/app/api/orders/preview/route.ts"), "Demo payment preview must be removed");
for (const file of ["src/app/(store)/admin/orders/page.tsx", "src/app/(store)/admin/orders/[id]/page.tsx", "src/app/(store)/account/invoices/[id]/page.tsx", "src/app/(store)/orders/page.tsx"]) {
  assert.match(get(file), /payment_status/, file);
}
console.log("Payment UI: demo removed; payment status stays truthful; no simulated collection.");
