import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const api=readFileSync('src/app/api/admin/product-editor/route.ts','utf8');
assert.match(api,/adminCan/);assert.match(api,/currentUser/);assert.match(api,/sameOrigin/);
console.log('Product editor authorization source checks passed');
