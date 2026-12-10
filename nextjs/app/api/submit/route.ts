import { NextResponse } from 'next/server';
import { CleanTalk, getClientIp } from 'cleantalk-antispam';
// import your storage / email / CRM call here

// One client for the whole app. The key never reaches the browser.
const cleantalk = new CleanTalk({
  apiKey: process.env.CLEANTALK_API_KEY!,
  agent: 'nextjs-template',
});

export async function POST(req: Request) {
  const data = await req.json().catch(() => null);
  if (!data || typeof data.email !== 'string' || typeof data.message !== 'string') {
    return NextResponse.json({ ok: false, error: 'Bad request' }, { status: 400 });
  }

  const verdict = await cleantalk.checkMessage({
    email: data.email,
    name: data.name,
    message: data.message,
    ip: getClientIp(req.headers) ?? '127.0.0.1',
    eventToken: data.ct_bot_detector_event_token,
    senderInfo: {
      REFFERRER: req.headers.get('referer') ?? '',
      USER_AGENT: req.headers.get('user-agent') ?? '',
    },
  });

  // TODO: save the submission (database, email, CRM). Blocked ones can be stored with status 'blocked' for review.

  if (verdict.isSpam) {
    return NextResponse.json({ ok: false, blocked: true, message: verdict.reason }, { status: 403 });
  }
  return NextResponse.json({ ok: true, message: 'Thanks, we will get back to you shortly.', skipped: verdict.skipped });
}
