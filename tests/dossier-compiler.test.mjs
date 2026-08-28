import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

import { compileDossier, upsertSql } from '../scripts/lib/dossier-compiler.mjs';

const root = new URL('../', import.meta.url);
const EM_DASH = '—';

// Invented fixtures only: no real students, no real content.
function baseInput() {
  return {
    profile: { user_id: '00000000-0000-4000-8000-000000000001', email: 'aluna@example.com', full_name: "Aluna D'Exemplo" },
    events: [
      { event_type: 'lesson_view', target: 'cosmovisao-01', payload: { course_id: 'cosmovisao-ia' }, created_at: '2026-08-20T10:00:00.000Z' },
      { event_type: 'lesson_completed', target: 'cosmovisao-01', payload: { course_id: 'cosmovisao-ia' }, created_at: '2026-08-20T10:40:00.000Z' },
      { event_type: 'case_open', target: 'industria-metalurgica', payload: {}, created_at: '2026-08-20T11:00:00.000Z' },
      { event_type: 'lesson_view', target: 'agentes-02', payload: { course_id: 'agentes-na-pratica' }, created_at: '2026-08-21T09:00:00.000Z' },
      { event_type: 'lesson_view', target: 'agentes-02', payload: { course_id: 'agentes-na-pratica' }, created_at: '2026-08-21T09:30:00.000Z' }
    ],
    threads: [
      {
        id: 'thread-reset', journey: 'super-ia', stage: 'diagnosis', status: 'reset',
        created_at: '2026-08-19T08:00:00.000Z', updated_at: '2026-08-20T09:00:00.000Z',
        messages: [
          { role: 'user', content: 'Quero aumentar vendas.', stage: 'diagnosis', created_at: '2026-08-19T08:10:00.000Z' }
        ],
        summaries: [
          { stage: 'diagnosis', summary: { business_context: 'primeira tentativa' }, created_at: '2026-08-19T08:12:00.000Z' }
        ]
      },
      {
        id: 'thread-ativa', journey: 'super-ia', stage: 'solution', status: 'active',
        created_at: '2026-08-20T12:00:00.000Z', updated_at: '2026-08-21T10:00:00.000Z',
        messages: [
          { role: 'user', content: 'Meu gargalo real.', stage: 'diagnosis', created_at: '2026-08-20T12:05:00.000Z' },
          { role: 'assistant', content: 'Qual evidência?', stage: 'diagnosis', created_at: '2026-08-20T12:06:00.000Z' },
          { role: 'user', content: 'CRM parado há meses.', stage: 'diagnosis', created_at: '2026-08-20T12:10:00.000Z' },
          { role: 'user', content: 'A menor fatia seria o orçamento.', stage: 'solution', created_at: '2026-08-21T09:50:00.000Z' }
        ],
        summaries: [
          { stage: 'diagnosis', summary: { business_context: 'loja de autopeças em Curitiba', constraint: `vendas ${EM_DASH} dependem do dono`, metric: 'faturamento mensal', evidence: ['CRM parado'] }, created_at: '2026-08-20T12:06:00.000Z' },
          { stage: 'solution', summary: { solution: 'painel de orçamentos com follow-up automático', essential: ['cadastro de orçamentos', 'follow-up por WhatsApp'] }, created_at: '2026-08-21T09:55:00.000Z' }
        ]
      }
    ]
  };
}

function deltaInput() {
  const input = baseInput();
  input.events.push({ event_type: 'lesson_completed', target: 'agentes-02', payload: { course_id: 'agentes-na-pratica' }, created_at: '2026-08-27T14:00:00.000Z' });
  const active = input.threads[1];
  active.stage = 'wireframe';
  active.updated_at = '2026-08-27T15:00:00.000Z';
  active.messages.push({ role: 'user', content: 'A primeira decisão é aprovar o orçamento.', stage: 'wireframe', created_at: '2026-08-27T14:30:00.000Z' });
  active.summaries.push({ stage: 'wireframe', summary: { workflow: ['abrir orçamento', 'acompanhar status'] }, created_at: '2026-08-27T14:35:00.000Z' });
  return input;
}

const dayBlocks = markdown => markdown.match(/^### \d{4}-\d{2}-\d{2}\n(?:- .*\n?)*/gm) ?? [];

test('deterministic: two compilations of the same input are byte-identical', () => {
  const first = compileDossier(structuredClone(baseInput()));
  const second = compileDossier(structuredClone(baseInput()));
  assert.equal(first.markdown, second.markdown);
  assert.equal(JSON.stringify(first.data), JSON.stringify(second.data));
});

test('incremental: new events update the dossier without rewriting historical day sections', () => {
  const before = compileDossier(baseInput());
  const after = compileDossier(deltaInput());
  const historical = dayBlocks(before.markdown);
  assert.ok(historical.length >= 3, 'base fixture produces dated sections');
  for (const block of historical) {
    assert.ok(after.markdown.includes(block), `historical section preserved byte-for-byte:\n${block}`);
  }
  assert.ok(!before.markdown.includes('### 2026-08-27'));
  assert.ok(after.markdown.includes('### 2026-08-27'), 'the delta lands in a new dated section');
  assert.equal(before.data.compiled_from, '2026-08-21T10:00:00.000Z');
  assert.equal(after.data.compiled_from, '2026-08-27T15:00:00.000Z');
  assert.equal(after.data.counts.events, before.data.counts.events + 1);
});

test('student with no data still gets a minimal valid dossier', () => {
  const { markdown, data } = compileDossier({ profile: { user_id: '00000000-0000-4000-8000-000000000009' } });
  assert.match(markdown, /^# Dossiê do aluno/);
  assert.ok(markdown.includes('Sem eventos registrados.'));
  assert.ok(markdown.includes('Iniciar a jornada Super IA pelo Diagnóstico.'));
  assert.equal(data.compiled_from, null);
  assert.equal(data.counts.events, 0);
  assert.equal(data.counts.threads, 0);
  assert.equal(data.journey.status, 'none');
});

test('student with journey and events: the markdown narrates the fixture facts with dates', () => {
  const { markdown, data } = compileDossier(baseInput());
  assert.ok(markdown.includes("Aluna D'Exemplo"));
  assert.ok(markdown.includes('### 2026-08-20'));
  assert.ok(markdown.includes('Concluiu a aula "cosmovisao-01" (curso cosmovisao-ia).'));
  assert.ok(markdown.includes('Abriu o case "industria-metalurgica".'));
  assert.ok(markdown.includes('loja de autopeças em Curitiba'), 'decision from the structured summary');
  assert.ok(markdown.includes('vendas: dependem do dono'), 'summary decision survives sanitization');
  assert.ok(markdown.includes('etapa atual Definição da solução (jornada ativa)'));
  assert.ok(markdown.includes('Resetou a jornada Super IA 1 vez (última em 2026-08-20).'));
  assert.ok(markdown.includes('Voltou 2 vezes na aula "agentes-02" sem marcar conclusão.'));
  assert.equal(data.journey.stage, 'solution');
  assert.equal(data.counts.resets, 1);
  assert.deepEqual(data.courses, ['agentes-na-pratica', 'cosmovisao-ia']);
  assert.deepEqual(data.completed_lessons, ['cosmovisao-01']);
});

test('generated markdown never contains an em-dash, even when the source data has one', () => {
  const compiled = [
    compileDossier({ profile: { user_id: '00000000-0000-4000-8000-000000000009' } }),
    compileDossier(baseInput()),
    compileDossier(deltaInput())
  ];
  for (const { markdown } of compiled) {
    assert.ok(!markdown.includes(EM_DASH), 'no em-dash in the deliverable markdown');
  }
  assert.ok(baseInput().threads[1].summaries[0].summary.constraint.includes(EM_DASH), 'the fixture really exercises sanitization');
});

test('upsert SQL is one atomic idempotent statement with escaped literals', () => {
  const result = compileDossier(baseInput());
  const sql = upsertSql(result);
  assert.match(sql, /insert into public\.member_dossiers \(user_id, markdown, data, compiled_from, updated_at\)/);
  assert.match(sql, /on conflict \(user_id\) do update set/);
  assert.ok(sql.includes("''"), 'single quotes from the markdown are doubled');
  assert.throws(() => upsertSql({ markdown: 'x', data: {} }), /profile\.user_id/);
});

test('member_dossiers migration shape: readable by the student, writable only by the VPS compiler', async () => {
  const files = await readdir(new URL('supabase/migrations/', root));
  const name = files.find(file => /_member_dossiers\.sql$/.test(file));
  assert.ok(name, 'migration for member_dossiers exists');
  assert.match(name, /^\d{14}_member_dossiers\.sql$/, 'migration follows the house timestamp convention');
  const sql = await readFile(new URL(`supabase/migrations/${name}`, root), 'utf8');
  assert.match(sql, /create table if not exists public\.member_dossiers[\s\S]*?user_id uuid primary key references auth\.users\(id\) on delete cascade/);
  assert.match(sql, /markdown text not null/);
  assert.match(sql, /data jsonb not null/);
  assert.match(sql, /compiled_from timestamptz/);
  assert.match(sql, /updated_at timestamptz not null default now\(\)/);
  assert.match(sql, /alter table public\.member_dossiers enable row level security/);
  assert.match(sql, /create policy member_dossiers_own_select on public\.member_dossiers\s+for select to authenticated\s+using \(user_id = auth\.uid\(\) and public\.member_has_access\(\)\)/);
  assert.doesNotMatch(sql, /create policy[\s\S]{0,200}?for (insert|update|delete)/i, 'no write policy for authenticated: the VPS compiler is the only writer');
  assert.match(sql, /revoke all on public\.member_dossiers from anon, authenticated/);
  assert.match(sql, /grant select on public\.member_dossiers to authenticated/);
  assert.doesNotMatch(sql, /grant (insert|update|delete)/i);
  assert.doesNotMatch(sql, /service_role/i);
});
