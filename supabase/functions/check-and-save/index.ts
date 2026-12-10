// Supabase Edge Function: checks a form submission with CleanTalk Anti-Spam and writes it to public.submissions.
// Secrets: CLEANTALK_API_KEY (yours), SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (injected by Supabase).
// Deploy: supabase functions deploy check-and-save
import { createClient } from "npm:@supabase/supabase-js@2";
import { CleanTalk, getClientIp } from "npm:cleantalk-antispam@0.1.0";

const cleantalk = new CleanTalk({ apiKey: Deno.env.get("CLEANTALK_API_KEY")!, agent: "supabase-edge-template" });

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  const body = await req.json().catch(() => null);
  if (!body?.email || !body?.message) {
    return Response.json({ error: "email and message are required" }, { status: 400, headers: cors });
  }

  const verdict = await cleantalk.checkMessage({
    email: String(body.email),
    name: body.name ? String(body.name) : undefined,
    message: String(body.message),
    ip: getClientIp(req.headers) ?? "127.0.0.1",
    eventToken: body.eventToken ? String(body.eventToken) : undefined,
    senderInfo: {
      REFFERRER: req.headers.get("referer") ?? "",
      USER_AGENT: req.headers.get("user-agent") ?? "",
    },
  });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await supabase.from("submissions").insert({
    form: body.form ?? "contact",
    name: body.name ?? null,
    email: body.email,
    message: body.message,
    status: verdict.isSpam ? "blocked" : "accepted",
    cleantalk_codes: verdict.codes.join(" "),
    cleantalk_comment: verdict.reason,
    cleantalk_request_id: verdict.requestId ?? null,
    cleantalk_skipped: verdict.skipped,
  });
  if (error) return Response.json({ error: error.message }, { status: 500, headers: cors });

  if (verdict.isSpam) {
    return Response.json({ ok: false, message: verdict.reason }, { status: 403, headers: cors });
  }
  return Response.json({ ok: true, message: "Thanks, we will get back to you shortly." }, { headers: cors });
});
