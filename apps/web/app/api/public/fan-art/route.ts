import { createHmac, randomUUID } from "crypto";
import { createClient } from "@supabase/supabase-js";
const reply = (status: number, message: string) => Response.json({ ok: status < 300, message }, { status });
export async function POST(req: Request) {
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, RATE_LIMIT_SECRET: secret } = process.env;
  if (!url || !key || !secret) return reply(503, "Uploads are not open yet.");
  const db = createClient(url, key, { auth: { persistSession: false } });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const limit = await db.rpc("hit_limit", { k: createHmac("sha256", secret).update(ip).digest("hex") });
  if (limit.error) return reply(500, "Could not upload. Try again.");
  if (!limit.data) return reply(429, "Too many uploads. Try again in 10 minutes.");
  const form = await req.formData().catch(() => null);
  const creator = String(form?.get("creator") ?? "").trim(), title = String(form?.get("title") ?? "").trim(), file = form?.get("image");
  if (!creator || creator.length > 40 || !title || title.length > 80 || form?.get("consent") !== "on" || !(file instanceof File) || file.size > 4 * 1024 * 1024)
    return reply(400, "Fill in every field and use an image up to 4 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = bytes.subarray(0,3).toString("hex") === "ffd8ff" ? "jpg" : bytes.subarray(0,8).toString("hex") === "89504e470d0a1a0a" ? "png"
    : bytes.toString("ascii",0,4) === "RIFF" && bytes.toString("ascii",8,12) === "WEBP" ? "webp" : null;
  if (!type) return reply(400, "Only JPG, PNG, or WebP images.");
  const path = `${randomUUID()}.${type}`;
  const up = await db.storage.from("fan-art").upload(path, bytes, { contentType: type === "jpg" ? "image/jpeg" : `image/${type}` });
  if (up.error) return reply(500, "Could not upload. Try again.");
  const { error } = await db.from("fan_art").insert({ creator_name: creator, artwork_title: title, storage_path: path });
  if (error) { await db.storage.from("fan-art").remove([path]); return reply(500, "Could not upload. Try again."); }
  return reply(201, "Uploaded. It will appear after review.");
}
