import { NextResponse } from "next/server";
import { currentUser } from "@/lib/session";
import { adminCan } from "@/lib/admin-access";
import { db } from "@/lib/db";
import { bad, errorResponse, noStore } from "@/lib/http";
export const runtime = "nodejs";
export async function GET(){
 try {
  const actor=await currentUser();
  if(actor?.role!=="admin"||!await adminCan(actor,"content"))return bad("FORBIDDEN",403);
  const result=await db().query<{slug:string;name:string}>("SELECT slug,name FROM products WHERE active=true AND deleted_at IS NULL ORDER BY name,slug");
  return NextResponse.json({products:result.rows},{headers:noStore});
 }catch(error){return errorResponse(error)}
}
