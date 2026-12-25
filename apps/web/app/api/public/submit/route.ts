import { createHmac } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
const schema = z.object({ kind: z.enum(["wish","question","memory"]), name: z.string().trim().max(40),
  body: z.string().trim().min(2).max(500), website: z.string().max(0) });
const reply = (status: number, message: string) => Response.json({ ok: status < 300, message }, { status });
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return reply(400, "Write between 2 and 500 characters.");
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, RATE_LIMIT_SECRET: secret } = process.env;
  if (!url || !key || !secret) return reply(503, "Submissions are not open yet.");
  const db = createClient(url, key, { auth: { persistSession: false } });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const limit = await db.rpc("hit_limit", { k: createHmac("sha256", secret).update(ip).digest("hex") });
  if (limit.error) return reply(500, "Could not send. Try again.");
  if (!limit.data) return reply(429, "Too many messages. Try again in 10 minutes.");
  const { kind, name, body } = parsed.data;
  const { error } = await db.from("submissions").insert({ kind, body, display_name: name || "Anonymous" });
  return error ? reply(500, "Could not send. Try again.") : reply(201, "Sent. It will appear after review.");
}
