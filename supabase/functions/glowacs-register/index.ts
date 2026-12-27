import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const origins = new Set([
  "https://kacperjcb.github.io",
  "https://appassets.androidplatform.net",
]);
const usernamePattern = /^[a-z0-9][a-z0-9_-]{2,29}$/;
const encoder = new TextEncoder();
const projectUrl = Deno.env.get("SUPABASE_URL");
const adminKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const admin = projectUrl && adminKey
  ? createClient(projectUrl, adminKey, { auth: { autoRefreshToken: false, persistSession: false } })
  : null;

Deno.serve(async (request) => {
  const origin = request.headers.get("origin") ?? "";
  const headers = {
    "Access-Control-Allow-Origin": origins.has(origin) ? origin : "null",
    "Access-Control-Allow-Headers": "content-type, apikey",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  const reply = (status: number, message?: string) =>
    Response.json(message ? { message } : { ok: true }, { status, headers });
  if (!origins.has(origin)) return reply(403, "invalid_signup");
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return reply(405, "invalid_signup");
  if (!admin) return reply(503, "signup_unavailable");

  let username = "";
  let password = "";
  let nickname = "";
  try {
    if (Number(request.headers.get("content-length")) > 4096) return reply(413, "invalid_signup");
    const body = await request.text();
    if (body.length > 4096) return reply(413, "invalid_signup");
    const input = JSON.parse(body);
    if (typeof input.username !== "string" || typeof input.password !== "string") {
      return reply(400, "invalid_signup");
    }
    username = input.username.trim().toLowerCase();
    password = input.password;
    nickname = typeof input.nickname === "string" ? input.nickname.trim() : "";
  } catch {
    return reply(400, "invalid_signup");
  }
  if (!usernamePattern.test(username) || password.length < 8 || encoder.encode(password).length > 72 ||
      nickname.length > 80 || /@|^Użytkownik\s+[0-9a-f]{8}$|^[0-9a-f-]{36}$/i.test(nickname)) {
    return reply(400, "invalid_signup");
  }

  try {
    const budget = await admin.rpc("glowacs_reserve_signup");
    if (budget.error) return reply(503, "signup_unavailable");
    if (budget.data !== true) return reply(429, "rate limit");
    const { error } = await admin.auth.admin.createUser({
      // Reserved domain. An address here cannot identify a real mailbox or a Google account.
      email: username + "@login.glowacs.invalid",
      email_confirm: true,
      password,
      app_metadata: { glowacs_username: username },
      user_metadata: nickname ? { glowacs_alias: nickname } : {},
    });
    if (!error) return reply(201);
    if (error.code === "email_exists" || error.code === "user_already_exists") {
      return reply(409, "username_unavailable");
    }
    if (error.code === "weak_password") return reply(400, "invalid_signup");
    return reply(503, "signup_unavailable");
  } catch {
    return reply(503, "signup_unavailable");
  }
});
