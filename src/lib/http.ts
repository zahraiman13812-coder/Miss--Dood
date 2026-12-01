import { NextResponse } from "next/server";
export function bad(error: string, status=400) { return NextResponse.json({error},{status,headers:{"Cache-Control":"no-store"}}); }
export const noStore = {"Cache-Control":"no-store"};
export function errorResponse(error: unknown) { console.error("API failure",error instanceof Error ? error.name : "unknown"); return bad("SERVER_ERROR",503); }
/** Reject cross-origin browser writes; empty Origin is accepted for CLI clients. */
export function sameOrigin(request: Request) {
 const origin = request.headers.get("origin");
 if (request.headers.get("sec-fetch-site") === "cross-site") return false;
 if (!origin) return true;
 try { const parsed=new URL(origin); const configured=process.env.NEXT_PUBLIC_SITE_URL; if(process.env.NODE_ENV==="production"&&configured)return parsed.origin===new URL(configured).origin; return parsed.host.toLowerCase() === request.headers.get("host")?.toLowerCase() && ["http:","https:"].includes(parsed.protocol); }
 catch { return false; }
}
