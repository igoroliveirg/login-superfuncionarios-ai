(() => {
  const queueKey = 'immersao-member-events-queue';
  const maxQueue = 200;
  const batchSize = 50;
  const flushDelayMs = 4000;
  let queue = [];
  let flushTimer = null;
  let flushing = false;

  try { const stored = JSON.parse(localStorage.getItem(queueKey)); if (Array.isArray(stored)) queue = stored; } catch {}

  function persist() { try { localStorage.setItem(queueKey, JSON.stringify(queue)); } catch {} }

  function schedule() { clearTimeout(flushTimer); flushTimer = setTimeout(() => { flush(); }, flushDelayMs); }

  function track(eventType, target, payload = {}) {
    const userId = window.memberDb?.session?.user?.id;
    if (!userId || !eventType || !target) return;
    const slug = String(target);
    if (queue.some(event => event.user_id === userId && event.event_type === eventType && event.target === slug)) { schedule(); return; }
    queue.push({ user_id: userId, event_type: eventType, target: slug, payload, created_at: new Date().toISOString() });
    if (queue.length > maxQueue) queue = queue.slice(queue.length - maxQueue);
    persist();
    schedule();
  }

  async function flush() {
    if (flushing) return;
    const userId = window.memberDb?.session?.user?.id;
    if (!userId || !window.memberDb?.session?.access_token) return;
    const batch = queue.filter(event => event.user_id === userId).slice(0, batchSize);
    if (!batch.length) return;
    flushing = true;
    let sent = false;
    try {
      await window.memberDb.insert('member_events', batch);
      const delivered = new Set(batch);
      queue = queue.filter(event => !delivered.has(event));
      persist();
      sent = true;
    } catch {} finally { flushing = false; }
    if (sent && queue.some(event => event.user_id === userId)) schedule();
  }

  addEventListener('online', () => { flush(); });
  if (queue.length) schedule();
  window.memberEvents = { track, flush, get pending() { return queue.length; } };
})();
