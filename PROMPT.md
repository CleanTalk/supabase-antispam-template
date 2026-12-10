# Prompt for v0, Lovable, Bolt or Cursor

Paste as is into the chat of your AI builder.

```text
Add server-side spam protection with CleanTalk to every form on this site.

1. Load the CleanTalk Bot Detector script on every page:
   https://moderate.cleantalk.org/ct-bot-detector-wrapper.js
   In Next.js use next/script with strategy="afterInteractive", not a raw tag in <head>.
   The script adds a hidden field ct_bot_detector_event_token to each form; include its value in the submission as eventToken.

2. Never insert form data into Supabase from the browser. Send every submission as POST JSON
   (name, email, message, eventToken) to a server endpoint:
   - with Supabase: an Edge Function named check-and-save;
   - without Supabase: a Next.js Route Handler at /api/submit.

3. In that endpoint use the npm package cleantalk-antispam:
   const verdict = await new CleanTalk({ apiKey: process.env.CLEANTALK_API_KEY }).checkMessage({ email, name, message, ip, eventToken });
   If verdict.isSpam is true, respond with status 403 and verdict.reason, otherwise save the row and respond 200.
   Read the key from the secret CLEANTALK_API_KEY. Do not expose it to the client.

4. Keep Row Level Security on and do not add an insert policy for anon.

5. Under the form show the endpoint's message: red with role="alert" on 403, green with role="status" on 200.

Do not add a CAPTCHA or a honeypot.
```

Test with the email `stop_email@example.com`: it is always rejected.
