// Pure per-student dossier compiler (ticket 117-11).
// Receives data ALREADY LOADED from Postgres (profile, events, threads with
// messages + stage summaries) and produces {markdown, data}. Deterministic:
// same input, same bytes. No clock, no randomness; every date comes from the
// input and compiled_from is the max(created_at/updated_at) seen in it.
// Incremental by construction: timeline sections are keyed by day and derive
// only from that day's rows, so recompiling with newer data keeps historical
// day sections byte-identical and only appends/updates the delta.
//
// CLI (used by scripts/compile-dossiers.sh on the VPS, per D4):
//   node dossier-compiler.mjs        < input.json  -> {"markdown","data"} JSON
//   node dossier-compiler.mjs --sql  < input.json  -> member_dossiers upsert SQL

const STAGE_LABELS = {
  diagnosis: 'Diagnóstico',
  solution: 'Definição da solução',
  wireframe: 'Wireframe',
  screens: 'Telas',
  frontend: 'Front-end',
  backend: 'Back-end',
  deploy: 'Deploy'
};

const SCALAR_LABELS = {
  business_context: 'Contexto do negócio',
  constraint: 'Gargalo',
  metric: 'Métrica',
  solution: 'Solução',
  palette_name: 'Paleta',
  visual_direction: 'Direção visual'
};

const ARRAY_LABELS = {
  evidence: 'Evidências',
  users: 'Usuários',
  essential: 'Escopo essencial',
  out_of_scope: 'Fora do escopo',
  workflow: 'Fluxo',
  acceptance_criteria: 'Critérios de aceite',
  screens: 'Telas definidas',
  palette: 'Cores',
  frontend_requirements: 'Requisitos de front-end',
  data_entities: 'Entidades de dados',
  business_rules: 'Regras de negócio',
  integrations: 'Integrações',
  security_requirements: 'Requisitos de segurança',
  deploy_requirements: 'Requisitos de deploy'
};

const stageLabel = id => STAGE_LABELS[id] || id || 'etapa desconhecida';
const iso = value => (value ? new Date(value).toISOString() : null);
const dayOf = value => iso(value).slice(0, 10);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const byKey = key => (a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0);

function normalize(input = {}) {
  const profile = input.profile || {};
  const events = (input.events || [])
    .map(event => ({
      event_type: String(event.event_type || 'evento'),
      target: String(event.target || ''),
      payload: event.payload && typeof event.payload === 'object' ? event.payload : {},
      created_at: iso(event.created_at)
    }))
    .sort((a, b) => (a.created_at + a.event_type + a.target).localeCompare(b.created_at + b.event_type + b.target));
  const threads = (input.threads || [])
    .map(thread => ({
      id: thread.id || '',
      journey: thread.journey || 'super-ia',
      stage: thread.stage || 'diagnosis',
      status: thread.status || 'active',
      created_at: iso(thread.created_at),
      updated_at: iso(thread.updated_at || thread.created_at),
      messages: (thread.messages || [])
        .map(message => ({ role: message.role, content: String(message.content || ''), stage: message.stage || 'diagnosis', created_at: iso(message.created_at) }))
        .sort(byKey('created_at')),
      summaries: (thread.summaries || [])
        .map(summary => ({ stage: summary.stage || 'diagnosis', summary: summary.summary && typeof summary.summary === 'object' ? summary.summary : {}, created_at: iso(summary.created_at) }))
        .sort(byKey('created_at'))
    }))
    .sort((a, b) => (a.created_at + a.id).localeCompare(b.created_at + b.id));
  return { profile, events, threads };
}

function compiledFrom({ events, threads }) {
  const stamps = [];
  for (const event of events) stamps.push(event.created_at);
  for (const thread of threads) {
    stamps.push(thread.created_at, thread.updated_at);
    for (const message of thread.messages) stamps.push(message.created_at);
    for (const summary of thread.summaries) stamps.push(summary.created_at);
  }
  const valid = stamps.filter(Boolean);
  return valid.length ? valid.reduce((a, b) => (a > b ? a : b)) : null;
}

function mergedDecisions(threads) {
  const summaries = threads.flatMap(thread => thread.summaries).sort(byKey('created_at'));
  const merged = {};
  for (const { summary } of summaries) {
    for (const [key, value] of Object.entries(summary)) {
      const empty = value == null || value === '' || (Array.isArray(value) && value.length === 0);
      if (!empty) merged[key] = value;
    }
  }
  return merged;
}

function currentJourney(threads) {
  if (threads.length === 0) return { status: 'none', stage: null, stage_label: null };
  const active = threads.filter(thread => thread.status === 'active');
  const completed = threads.filter(thread => thread.status === 'completed');
  const pick = active[active.length - 1] || completed[completed.length - 1] || threads[threads.length - 1];
  return { status: active.length ? 'active' : completed.length ? 'completed' : 'reset', stage: pick.stage, stage_label: stageLabel(pick.stage) };
}

function eventLine(type, target, courseId, count) {
  const suffix = count > 1 ? ` (${count}x)` : '';
  if (type === 'lesson_view') return `Assistiu a aula "${target}"${courseId ? ` (curso ${courseId})` : ''}${suffix}.`;
  if (type === 'lesson_completed') return `Concluiu a aula "${target}"${courseId ? ` (curso ${courseId})` : ''}.`;
  if (type === 'case_open') return `Abriu o case "${target}"${suffix}.`;
  return `Evento ${type}: ${target}${suffix}.`;
}

function summaryParts(summary) {
  const parts = [];
  for (const [key, label] of Object.entries(SCALAR_LABELS)) {
    if (summary[key]) parts.push(`${label.toLowerCase()}: ${summary[key]}`);
  }
  return parts;
}

function timeline({ events, threads }) {
  const days = new Map();
  const add = (stamp, text) => {
    const key = dayOf(stamp);
    if (!days.has(key)) days.set(key, []);
    days.get(key).push({ stamp, text });
  };

  const grouped = new Map();
  for (const event of events) {
    const key = `${dayOf(event.created_at)}|${event.event_type}|${event.target}`;
    if (!grouped.has(key)) grouped.set(key, { ...event, count: 0 });
    grouped.get(key).count += 1;
  }
  for (const event of grouped.values()) {
    add(event.created_at, eventLine(event.event_type, event.target, event.payload.course_id, event.count));
  }

  for (const thread of threads) {
    if (thread.created_at) add(thread.created_at, 'Super IA: iniciou uma jornada.');
    if (thread.status === 'reset' && thread.updated_at) add(thread.updated_at, 'Super IA: resetou a jornada.');
    if (thread.status === 'completed' && thread.updated_at) add(thread.updated_at, 'Super IA: concluiu a jornada.');

    const turns = new Map();
    for (const message of thread.messages) {
      if (message.role !== 'user') continue;
      const key = `${dayOf(message.created_at)}|${message.stage}`;
      if (!turns.has(key)) turns.set(key, { stamp: message.created_at, stage: message.stage, count: 0 });
      turns.get(key).count += 1;
    }
    for (const turn of turns.values()) {
      add(turn.stamp, `Super IA: ${plural(turn.count, 'resposta', 'respostas')} do aluno na etapa ${stageLabel(turn.stage)}.`);
    }

    const lastSummaryOfDay = new Map();
    for (const summary of thread.summaries) {
      lastSummaryOfDay.set(`${dayOf(summary.created_at)}|${summary.stage}`, summary);
    }
    for (const summary of lastSummaryOfDay.values()) {
      const parts = summaryParts(summary.summary);
      const text = parts.length
        ? `Super IA (${stageLabel(summary.stage)}): ${parts.join('; ')}.`
        : `Super IA (${stageLabel(summary.stage)}): resumo estruturado atualizado.`;
      add(summary.created_at, text);
    }
  }

  return [...days.keys()].sort().map(key => ({
    day: key,
    items: days.get(key).sort((a, b) => (a.stamp + a.text).localeCompare(b.stamp + b.text)).map(item => item.text)
  }));
}

function stuckSignals({ events, threads }) {
  const signals = [];

  const resets = threads.filter(thread => thread.status === 'reset');
  if (resets.length) {
    const last = resets.map(thread => thread.updated_at).sort().pop();
    signals.push(`Resetou a jornada Super IA ${plural(resets.length, 'vez', 'vezes')} (última em ${dayOf(last)}).`);
  }

  const views = new Map();
  const completed = new Set();
  for (const event of events) {
    if (event.event_type === 'lesson_view') views.set(event.target, (views.get(event.target) || 0) + 1);
    if (event.event_type === 'lesson_completed') completed.add(event.target);
  }
  for (const target of [...views.keys()].sort()) {
    const count = views.get(target);
    if (count >= 2 && !completed.has(target)) signals.push(`Voltou ${count} vezes na aula "${target}" sem marcar conclusão.`);
  }

  const stageThreads = new Map();
  for (const thread of threads) {
    const stages = new Set([...thread.messages.map(message => message.stage), ...thread.summaries.map(summary => summary.stage)]);
    for (const stage of stages) stageThreads.set(stage, (stageThreads.get(stage) || 0) + 1);
  }
  for (const stage of Object.keys(STAGE_LABELS)) {
    if ((stageThreads.get(stage) || 0) >= 2) signals.push(`Refez a etapa ${stageLabel(stage)} depois de um reset.`);
  }

  for (const thread of threads) {
    const turns = new Map();
    for (const message of thread.messages) {
      if (message.role === 'user') turns.set(message.stage, (turns.get(message.stage) || 0) + 1);
    }
    for (const stage of Object.keys(STAGE_LABELS)) {
      if ((turns.get(stage) || 0) >= 8) signals.push(`Muitas idas e voltas na etapa ${stageLabel(stage)} (${turns.get(stage)} respostas).`);
    }
  }

  return signals;
}

function nextSteps({ events, threads }, journey) {
  const steps = [];
  if (journey.status === 'active') steps.push(`Retomar a jornada Super IA na etapa ${journey.stage_label}.`);
  if (journey.status === 'reset') steps.push('Recomeçar a jornada Super IA desde o Diagnóstico.');
  if (journey.status === 'none') steps.push('Iniciar a jornada Super IA pelo Diagnóstico.');

  const viewed = new Set();
  const completed = new Set();
  for (const event of events) {
    if (event.event_type === 'lesson_view') viewed.add(event.target);
    if (event.event_type === 'lesson_completed') completed.add(event.target);
  }
  const open = [...viewed].filter(target => !completed.has(target)).sort();
  if (open.length) steps.push(`Concluir as aulas iniciadas: ${open.map(target => `"${target}"`).join(', ')}.`);
  if (viewed.size === 0 && completed.size === 0) steps.push('Assistir a primeira aula do curso.');
  return steps;
}

export function compileDossier(input = {}) {
  const { profile, events, threads } = normalize(input);
  const userId = profile.user_id || profile.id || null;
  const email = profile.email || null;
  const name = profile.full_name || profile.name || email || userId || 'Aluno sem identificação';

  const from = compiledFrom({ events, threads });
  const journey = currentJourney(threads);
  const decisions = mergedDecisions(threads);
  const days = timeline({ events, threads });
  const stuck = stuckSignals({ events, threads });
  const steps = nextSteps({ events, threads }, journey);

  const lessonsViewed = new Set(events.filter(event => event.event_type === 'lesson_view').map(event => event.target));
  const lessonsCompleted = [...new Set(events.filter(event => event.event_type === 'lesson_completed').map(event => event.target))].sort();
  const casesOpened = new Set(events.filter(event => event.event_type === 'case_open').map(event => event.target));
  const courses = [...new Set(events.map(event => event.payload.course_id).filter(Boolean))].sort();
  const messageCount = threads.reduce((sum, thread) => sum + thread.messages.length, 0);
  const summaryCount = threads.reduce((sum, thread) => sum + thread.summaries.length, 0);
  const resetCount = threads.filter(thread => thread.status === 'reset').length;

  const journeyLine = {
    active: `etapa atual ${journey.stage_label} (jornada ativa)`,
    completed: 'jornada concluída',
    reset: 'jornada resetada, aguardando recomeço',
    none: 'ainda sem jornada iniciada'
  }[journey.status];

  const lines = [];
  lines.push(`# Dossiê do aluno: ${name}`, '');
  lines.push(from ? `Compilado a partir dos registros até ${from}.` : 'Compilado sem registros de origem.', '');

  lines.push('## Perfil', '');
  lines.push(`- Aluno: ${name}${email && email !== name ? ` (${email})` : ''}`);
  lines.push(`- Jornada Super IA: ${journeyLine}`);
  lines.push(`- Consumo: ${plural(lessonsViewed.size, 'aula vista', 'aulas vistas')}, ${lessonsCompleted.length} concluída(s), ${plural(casesOpened.size, 'case aberto', 'cases abertos')}`);
  lines.push(`- Cursos tocados: ${courses.length ? courses.join(', ') : 'nenhum até aqui'}`, '');

  if (Object.keys(decisions).length) {
    lines.push('## Decisões da jornada Super IA', '');
    lines.push('Estado mais recente do resumo estruturado:', '');
    for (const [key, label] of Object.entries(SCALAR_LABELS)) {
      if (decisions[key]) lines.push(`- ${label}: ${decisions[key]}`);
    }
    for (const [key, label] of Object.entries(ARRAY_LABELS)) {
      if (Array.isArray(decisions[key]) && decisions[key].length) lines.push(`- ${label}: ${decisions[key].join('; ')}`);
    }
    lines.push('');
  }

  lines.push('## Linha do tempo', '');
  if (days.length === 0) {
    lines.push('Sem eventos registrados.', '');
  } else {
    for (const entry of days) {
      lines.push(`### ${entry.day}`);
      for (const item of entry.items) lines.push(`- ${item}`);
      lines.push('');
    }
  }

  lines.push('## Onde travou', '');
  if (stuck.length) for (const signal of stuck) lines.push(`- ${signal}`);
  else lines.push('- Nenhum padrão de travamento detectado.');
  lines.push('');

  lines.push('## Próximos passos sugeridos', '');
  for (const step of steps) lines.push(`- ${step}`);
  lines.push('');

  // House rule: no em-dash in deliverable text, even when the source data has one.
  const markdown = lines.join('\n').replace(/\s*—\s*/g, ': ').replace(/—/g, '-');

  const data = {
    user_id: userId,
    name,
    email,
    compiled_from: from,
    counts: {
      events: events.length,
      lessons_viewed: lessonsViewed.size,
      lessons_completed: lessonsCompleted.length,
      cases_opened: casesOpened.size,
      threads: threads.length,
      messages: messageCount,
      summaries: summaryCount,
      resets: resetCount
    },
    courses,
    completed_lessons: lessonsCompleted,
    journey: { status: journey.status, stage: journey.stage, stage_label: journey.stage_label, decisions },
    stuck,
    timeline_days: days.map(entry => entry.day)
  };

  return { markdown, data };
}

// SQL emission for the VPS runner: one atomic upsert per student, safe to
// re-run (idempotent) so a partial batch failure resumes where it stopped.
const sqlText = value => `'${String(value).replace(/\u0000/g, '').replace(/'/g, "''")}'`;

export function upsertSql({ markdown, data }) {
  if (!data.user_id) throw new Error('dossier input has no profile.user_id; refusing to emit SQL');
  const from = data.compiled_from ? `${sqlText(data.compiled_from)}::timestamptz` : 'null';
  return [
    'insert into public.member_dossiers (user_id, markdown, data, compiled_from, updated_at)',
    `values (${sqlText(data.user_id)}::uuid, ${sqlText(markdown)}, ${sqlText(JSON.stringify(data))}::jsonb, ${from}, now())`,
    'on conflict (user_id) do update set markdown = excluded.markdown, data = excluded.data, compiled_from = excluded.compiled_from, updated_at = now();',
    ''
  ].join('\n');
}

const invokedAsScript = await (async () => {
  if (!globalThis.process?.argv?.[1]) return false;
  const { pathToFileURL } = await import('node:url');
  return import.meta.url === pathToFileURL(process.argv[1]).href;
})();

if (invokedAsScript) {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  const result = compileDossier(input);
  if (process.argv.includes('--sql')) process.stdout.write(upsertSql(result));
  else process.stdout.write(`${JSON.stringify(result)}\n`);
}
