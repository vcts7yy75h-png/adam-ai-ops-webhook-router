'use client';
import { useState, useEffect } from 'react';

export default function OpsConsole() {
  const [events, setEvents] = useState([]);
  const [name, setName] = useState('Marcus Vance');
  const [campaign, setCampaign] = useState('Meta_LeadGen_HVAC');
  const [message, setMessage] = useState('Looking to automate missed-call text back and AI booking in GoHighLevel ASAP.');
  const [loading, setLoading] = useState(false);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/webhook/lead');
      if (res.ok) {
        const data = await res.json();
        setEvents(data.events || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const simulateWebhook = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/webhook/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'Meta Ads -> GHL Webhook',
          name,
          campaign,
          message
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.record) {
          setEvents((prev) => [data.record, ...prev]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', maxWidth: 920, margin: '2rem auto', padding: '0 1rem', color: '#0f172a' }}>
      <header style={{ borderBottom: '2px solid #0f172a', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.4rem' }}>ADAM AI // OPS WEBHOOK &amp; TRIAGE CONSOLE</h1>
        <p style={{ margin: '0.35rem 0 0', color: '#475569', fontSize: '0.9rem' }}>
          Deterministic Meta Ads + GoHighLevel (GHL) Payload Router &bull; Built by Trevor &quot;Rip&quot; Babcock
        </p>
      </header>

      <form onSubmit={simulateWebhook} style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: '1rem', marginBottom: '2rem', background: '#f8fafc' }}>
        <h3 style={{ marginTop: 0, fontSize: '1rem' }}>Simulate Inbound Meta Ads / GHL Webhook Payload</h3>
        <div style={{ display: 'grid', gap: '0.6rem', marginBottom: '1rem' }}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Lead Name" required style={{ padding: '0.55rem', border: '1px solid #94a3b8', borderRadius: 4 }} />
          <input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="Meta Ad Campaign / GHL Workflow" required style={{ padding: '0.55rem', border: '1px solid #94a3b8', borderRadius: 4 }} />
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2} placeholder="Inbound Lead Inquiry or Support Ticket" required style={{ padding: '0.55rem', border: '1px solid #94a3b8', borderRadius: 4 }} />
        </div>
        <button type="submit" disabled={loading} style={{ padding: '0.65rem 1.25rem', background: '#0f172a', color: '#fff', border: 'none', borderRadius: 4, fontWeight: 700, cursor: 'pointer' }}>
          {loading ? 'Routing Payload...' : 'Fire Webhook Payload'}
        </button>
      </form>

      <h2 style={{ fontSize: '1.1rem' }}>Live GHL Event Stream ({events.length})</h2>
      {events.map((evt) => (
        <div key={evt.id} style={{ border: '1px solid #cbd5e1', borderRadius: 6, padding: '1rem', marginBottom: '1rem', background: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
            <span><strong>{evt.id}</strong> &bull; {evt.timestamp}</span>
            <span style={{ color: '#15803d', fontWeight: 700 }}>{evt.status}</span>
          </div>
          <p style={{ margin: '0.35rem 0' }}><strong>Lead:</strong> {evt.lead.name} (<code>{evt.lead.campaign}</code>) &mdash; &ldquo;{evt.lead.message}&rdquo;</p>
          <p style={{ margin: '0.35rem 0' }}>
            <strong>Deterministic Triage:</strong> [{evt.ai_triage.priority}] <code>{evt.ai_triage.intent}</code> &rarr; Tag: <code>{evt.ai_triage.ghl_tag}</code> &bull; Stage: <strong>{evt.ai_triage.pipeline_stage}</strong>
          </p>
          <p style={{ margin: '0.35rem 0 0', color: '#334155' }}><strong>Auto-Drafted Reply:</strong> <em>{evt.ai_triage.suggested_reply}</em></p>
        </div>
      ))}
    </main>
  );
}
