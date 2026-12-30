import { NextResponse } from 'next/server';

let eventLog = [
  {
    id: 'evt_seed_01',
    timestamp: new Date().toISOString(),
    source: 'Meta Ads -> GHL Webhook',
    lead: {
      name: 'Sarah Jenkins',
      campaign: 'AI_Audit_Q1',
      message: 'Need help automating our inbound roofing leads and missed-call text back in GHL.'
    },
    ai_triage: {
      intent: 'HIGH_INTENT_BOOKING',
      priority: 'P1',
      ghl_tag: 'ai-qualified-hot',
      pipeline_stage: 'Discovery Call Ready',
      suggested_reply: 'Hi Sarah, saw your request on roofing lead automation in GHL. Want to grab a 15-min slot today to map your workflow?'
    },
    status: '200 OK — Routed to GHL Pipeline'
  }
];

export async function GET() {
  return NextResponse.json({ count: eventLog.length, events: eventLog }, { status: 200 });
}

export async function POST(request) {
  try {
    const payload = await request.json();
    const {
      name = 'Unknown Lead',
      campaign = 'Direct_GHL_Webhook',
      message = '',
      source = 'Meta Ads -> GHL Webhook'
    } = payload;

    const isUrgent = /book|quote|price|help|automate|asap|ready|call|demo|fix/i.test(message);
    const isSupport = /error|broken|bug|issue|down|troubleshoot|fail/i.test(message);

    let intent = 'GENERAL_NURTURE';
    let priority = 'P3';
    let ghl_tag = 'ai-nurture-seq';
    let pipeline_stage = 'Automated Nurture';

    if (isSupport) {
      intent = 'TECHNICAL_TRIAGE';
      priority = 'P1';
      ghl_tag = 'ops-escalation-urgent';
      pipeline_stage = 'Ops Support Queue';
    } else if (isUrgent) {
      intent = 'HIGH_INTENT_BOOKING';
      priority = 'P1';
      ghl_tag = 'ai-qualified-hot';
      pipeline_stage = 'Discovery Call Ready';
    }

    const suggested_reply = isSupport
      ? `Hi ${name}, flagged your technical issue immediately. An AI Ops engineer is inspecting your ${campaign} webhook logs now.`
      : isUrgent
      ? `Hi ${name}, thanks for reaching out via ${campaign}. I reviewed your workflow note and can help deploy this right away—does 2:00 PM EST work for a quick walkthrough?`
      : `Hi ${name}, thanks for connecting! Here is our quick breakdown on how we automate ${campaign} pipelines end-to-end.`;

    const record = {
      id: `evt_${Date.now()}`,
      timestamp: new Date().toISOString(),
      source,
      lead: { name, campaign, message },
      ai_triage: {
        intent,
        priority,
        ghl_tag,
        pipeline_stage,
        suggested_reply
      },
      status: '200 OK — Routed to GHL Pipeline'
    };

    eventLog = [record, ...eventLog].slice(0, 25);

    return NextResponse.json({ success: true, record }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
