import "server-only";
import { Pool, type PoolClient } from "pg";

const globalPool = globalThis as typeof globalThis & { __missDoodPool?: Pool };
export function db(): Pool {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL missing");
  if(globalPool.__missDoodPool)return globalPool.__missDoodPool;
  const configured=Number(process.env.PG_POOL_MAX ?? (process.env.VERCEL ? 3 : 10));
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Vercel functions are short-lived; keep a small pool to avoid exhausting hosted PostgreSQL connections.
    max: Number.isInteger(configured)&&configured>=1&&configured<=50?configured:10,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
    statement_timeout: 12_000,
    idle_in_transaction_session_timeout: 15_000,
    ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined,
  });
  pool.on("error", error => console.error("Idle PostgreSQL connection error",(error as {code?:string}).code));
  globalPool.__missDoodPool=pool;
  return pool;
}
export async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await db().connect();
  let destroyed=false;
  try { await client.query("BEGIN"); const result = await work(client); await client.query("COMMIT"); return result; }
  catch (err) { try { await client.query("ROLLBACK"); } catch { destroyed=true; client.release(true); throw err; } throw err; }
  finally { if(!destroyed)client.release(); }
}
