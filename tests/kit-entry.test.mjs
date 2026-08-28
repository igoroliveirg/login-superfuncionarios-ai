import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {kitEntryFromSummary}=require(new URL('../api/lib/kit-entry.js',import.meta.url).pathname);
const {_test}=require(new URL('../api/super-ai.js',import.meta.url).pathname);

const fullSummary={
  business_context:'Clínica odontológica em São Paulo com agenda no papel',
  constraint:'Recepção perde horários — remarcações se acumulam',
  evidence:['30% de faltas por mês','Agenda dupla em dois cadernos'],
  metric:'Reduzir faltas de 30% para 10% em 90 dias',
  users:['Recepcionista','Dentista'],
  essential:['Agendar consulta','Confirmar por lembrete'],
  out_of_scope:['Prontuário eletrônico'],
  solution:'Agenda "São João" para agendamento de clientes. Reduz faltas com lembretes.',
  workflow:['Recepção cadastra o paciente','Sistema envia lembrete','Paciente confirma'],
  acceptance_criteria:['Consulta agendada aparece na agenda do dia'],
  screens:['Agenda do dia','Novo agendamento','Confirmação'],
  palette:['#061321','#f2b544','#F7F1E7','#62D6CE'],
  palette_name:'Stardust',
  visual_direction:'Sofisticada e clara',
  frontend_requirements:['Responsivo no celular da recepção'],
  data_entities:['Paciente','Consulta','Lembrete'],
  business_rules:['Consulta não pode sobrepor horário — nunca','Lembrete sai 24h antes'],
  integrations:['WhatsApp para lembretes'],
  security_requirements:['Acesso somente com login'],
  deploy_requirements:['Publicar no Cloudflare']
};

test('kit entry is deterministic: two calls are byte-identical',()=>{
  const first=kitEntryFromSummary(fullSummary);
  const second=kitEntryFromSummary(fullSummary);
  assert.equal(JSON.stringify(first),JSON.stringify(second));
  assert.equal(first.entry_prompt,second.entry_prompt);
});

test('full summary maps to the exact install.sh answers contract with a clean slug',()=>{
  const {answers}=kitEntryFromSummary(fullSummary);
  assert.deepEqual(Object.keys(answers),['business_name','slug']);
  assert.equal(answers.business_name,'Agenda São João para agendamento de clientes');
  assert.equal(answers.slug,'agenda-sao-joao-para-agendamento-de-clientes');
  assert.match(answers.slug,/^[a-z0-9-]+$/);
  for(const value of Object.values(answers)){
    assert.ok(!value.includes('"')&&!value.includes('\\')&&!value.includes("'"));
  }
});

test('empty and partial summaries fall back to deterministic defaults and never throw',()=>{
  const empty=kitEntryFromSummary({});
  assert.equal(empty.answers.business_name,'Projeto Super IA');
  assert.equal(empty.answers.slug,'projeto-super-ia');
  assert.match(empty.entry_prompt,/Hipóteses assumidas/);
  assert.match(empty.entry_prompt,/paleta padrão/);
  assert.match(empty.entry_prompt,/Nunca faça pergunta técnica/);
  const partial=kitEntryFromSummary({business_context:'Barbearia do Zé em Fortaleza'});
  assert.equal(partial.answers.business_name,'Barbearia do Zé em Fortaleza');
  assert.equal(partial.answers.slug,'barbearia-do-ze-em-fortaleza');
});

test('entry prompt carries the install command, both human gates and the project files',()=>{
  const {answers,entry_prompt}=kitEntryFromSummary(fullSummary);
  assert.ok(entry_prompt.includes(`member-area/scripts/install.sh --answers '${JSON.stringify(answers)}'`));
  assert.match(entry_prompt,/--approve-install/);
  assert.match(entry_prompt,/--approve-deploy/);
  assert.match(entry_prompt,/GATE HUMANO de dependências/);
  assert.match(entry_prompt,/GATE HUMANO de deploy/);
  assert.match(entry_prompt,/aprovação humana/);
  assert.match(entry_prompt,/BEGIN PROJECT-BRIEF\.md/);
  assert.match(entry_prompt,/END PROJECT-BRIEF\.md/);
  assert.match(entry_prompt,/PROMPT-FRONTEND\.md/);
  assert.match(entry_prompt,/PROMPT-BACKEND\.md/);
  for(const color of ['#061321','#F2B544','#F7F1E7','#62D6CE']) assert.ok(entry_prompt.includes(color));
  for(const parameter of ['Paciente','Consulta não pode sobrepor horário','Agenda do dia']) assert.ok(entry_prompt.includes(parameter));
});

test('generated entry never contains an em-dash',()=>{
  for(const summary of [fullSummary,{}]){
    const {answers,entry_prompt}=kitEntryFromSummary(summary);
    assert.ok(!entry_prompt.includes('—'));
    assert.ok(!JSON.stringify(answers).includes('—'));
  }
});

test('enrichFinalPackage is fail-open: invalid summary omits kit_entry and keeps the package intact',()=>{
  const result={project_brief:'Briefing',frontend_prompt:'Frontend.',backend_prompt:'Backend.',deploy_prompt:'Deploy.'};
  const without=_test.enrichFinalPackage({...result},undefined);
  assert.ok(!('kit_entry' in without));
  assert.equal(without.project_brief,'Briefing');
  assert.match(without.frontend_prompt,/^Frontend\./);
  assert.match(without.frontend_prompt,/image-to-code/);
  assert.match(without.backend_prompt,/matriz de permissões/);
  assert.match(without.deploy_prompt,/npx wrangler deploy/);
  const withKit=_test.enrichFinalPackage({...result},fullSummary);
  assert.ok(withKit.kit_entry);
  assert.equal(withKit.kit_entry.answers.slug,'agenda-sao-joao-para-agendamento-de-clientes');
  assert.match(withKit.kit_entry.entry_prompt,/install\.sh --answers/);
});
