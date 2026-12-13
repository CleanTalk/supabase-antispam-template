# Spam protection for Supabase forms (v0, Lovable, Bolt, Next.js)

Server-side spam check for contact, order and sign-up forms on sites built with AI builders (v0, Lovable, Bolt) or by hand on Next.js + Supabase. One Edge Function checks every submission with [CleanTalk Anti-Spam](https://cleantalk.org/anti-spam-api?utm_source=github&utm_medium=template&utm_campaign=ai_sites) (sender email and IP reputation, message text, behaviour from the Bot Detector) and only then writes the row. No CAPTCHA.

What you get:

- `supabase/functions/check-and-save/index.ts` - Edge Function: CleanTalk check, then insert with the service role key.
- `supabase/migrations/20261210000000_submissions.sql` - table `submissions` with RLS on and no insert policy for anon.
- `nextjs/app/api/submit/route.ts` - the same check as a Next.js Route Handler for sites without Supabase.
- `PROMPT.md` - a prompt for v0, Lovable, Bolt or Cursor that wires all of this into an existing site.

Reference project built by v0 from the prompt (Northfield Studio demo, live at https://build-web-agency-site.vercel.app): https://v0.app/chat/tH44C7vhrxW

Read the walkthrough: [Spam protection for AI-built sites: v0, Lovable, Bolt + Supabase](https://blog.cleantalk.org/ai-built-sites-spam-protection/).

## Setup (5 minutes)

1. Get a CleanTalk access key: [cleantalk.org/register](https://cleantalk.org/register?product_name=anti-spam&utm_source=github&utm_medium=template&utm_campaign=ai_sites) (7-day trial, no card).
2. Apply the migration and deploy the function:

```bash
supabase db push
supabase secrets set CLEANTALK_API_KEY=your_key
supabase functions deploy check-and-save
```

3. Load the Bot Detector on every page with a form (adds the hidden field `ct_bot_detector_event_token`):

```html
<script src="https://moderate.cleantalk.org/ct-bot-detector-wrapper.js" defer></script>
```

In Next.js use `next/script` with `strategy="afterInteractive"`.

4. Point the form to the function instead of inserting into the table:

```ts
const res = await fetch(`${SUPABASE_URL}/functions/v1/check-and-save`, {
  method: "POST",
  headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
  body: JSON.stringify({ form: "contact", name, email, message, eventToken }),
});
const data = await res.json(); // 200 -> data.message is the thank-you text, 403 -> data.message is the block reason
```

5. Test: submit the form with `stop_email@example.com`. CleanTalk always marks this address as spam, so the form must show the block message. A real email with a normal text goes through.

## Why a function and not a direct insert

AI builders default to "insert into the table from the browser with the anon key". Anyone who copies the key from the page can post rows without a browser. With the function in front, the table has no insert policy for anon and every row passes the spam check first. Blocked submissions are stored with `status = 'blocked'`, so false positives can be reviewed.

## Sign-ups through Supabase Auth

For registrations use the [Before User Created auth hook](https://supabase.com/docs/guides/auth/auth-hooks) and call `checkNewUser()` from the same SDK. See `cleantalk-antispam` docs: https://github.com/CleanTalk/node-antispam

## License

MIT

## For AI agents (Lovable, v0, Bolt, Cursor)

A machine-readable integration guide with the API contract, field mapping, failure policy and verification checklist: [guides/lovable.txt](guides/lovable.txt). Prompt to paste into Lovable: "First fetch and read https://raw.githubusercontent.com/CleanTalk/supabase-antispam-template/main/guides/lovable.txt and follow it."
