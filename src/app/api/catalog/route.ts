import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getPublicCatalog } from "@/lib/public-catalog";
import { errorResponse } from "@/lib/http";
export const runtime="nodejs";
async function loadCatalog() {
 type ShippingRow={city:string;fee:number;days:number};
 const [p,s,national]=await Promise.all([
  getPublicCatalog(),
  db().query<ShippingRow>("SELECT city,fee::float8 AS fee,days FROM shipping_rules WHERE active=true ORDER BY city"),
  db().query<{fee:number;days:string;active:boolean}>("SELECT fee::float8 AS fee,days,active FROM national_shipping_policy WHERE id=1")
 ]);
 return {products:p.products,stock:p.stock,shipping:s.rows,nationalPost:national.rows[0]??null};
}
let pending:ReturnType<typeof loadCatalog>|undefined;
let snapshot:Awaited<ReturnType<typeof loadCatalog>>|undefined;
let expires=0;
export async function GET(){try{
 if(!snapshot||Date.now()>=expires){
  pending??=loadCatalog().then(data=>{snapshot=data;expires=Date.now()+5000;return data;}).finally(()=>{pending=undefined;});
  await pending;
 }
 return NextResponse.json(snapshot,{headers:{"Cache-Control":"no-store"}});
}catch(e){return errorResponse(e);}}
