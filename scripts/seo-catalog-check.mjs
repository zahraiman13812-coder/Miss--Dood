/** Public catalog should provide stable initial HTML data and reject archived/invalid slugs. */
import assert from "node:assert/strict";
import ts from "typescript";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const source=readFileSync("src/lib/public-catalog.ts","utf8");
const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const row={slug:"item-1",category:"lighters",brand:"zippo",name:"فندک تست",description:"",image:"",priceToman:null,stock:3,specs:[],images:null,rating:null,reviewCount:0};
const db={query:async (sql,params)=>{
  assert.match(sql,/products\.active=true AND products\.deleted_at IS NULL/);
  return {rows:params?.[0]==="not-found"?[]:[row]};
}};
const exports={};
vm.runInNewContext(code,{exports,require:id=>({
  "server-only":{},
  "react":{cache:fn=>fn},
  "@/lib/db":{db:()=>db},
})[id]??{},Number,Object,Array});
const catalog=await exports.getPublicCatalog();
assert.equal(catalog.products.length,1);
assert.equal(catalog.products[0].image,"/images/placeholder.webp");
assert.equal(catalog.products[0].priceToman,null);
assert.equal(catalog.stock["item-1"],3);
const single=await exports.getPublicProduct("item-1");
assert.equal(single.product.name,"فندک تست");
assert.equal(await exports.getPublicProduct("not-found"),null);
assert.equal(await exports.getPublicProduct("../admin"),null);
console.log("Public catalog tests passed: SSR data, placeholder, prices, stock, active filtering, slug safety.");
