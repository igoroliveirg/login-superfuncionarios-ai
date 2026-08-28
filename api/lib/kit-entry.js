'use strict';
// kit-entry.js (ticket 117-13): transforma o resumo estruturado do diagnóstico
// na entrada executável do kit member-area (ciano-templates). Função pura e
// determinística: sem LLM, sem env, sem rede, sem relógio.
//
// Contrato do kit (member-area/scripts/install.sh): --answers lê exatamente as
// chaves business_name (obrigatória) e slug (opcional); nome e slug não podem
// conter aspas duplas nem barra invertida (usage_error 64 no script). O slug é
// derivado aqui com transliteração de acentos porque a derivação do script
// descarta caracteres acentuados inteiros ("São" viraria "so").
//
// D9: nenhum dado do aluno atravessa para o repositório do kit; a entrada
// gerada roda inteira na máquina do aluno.
//
// Ticket 117-14: os callbacks de marco entram por placeholders estáticos
// {{CALLBACK_TOKEN}} e {{CALLBACK_URL}}; quem resolve os dois é o front
// (super-ai.js) na hora de entregar o pacote. A função continua pura.
//
// Campos ausentes no resumo recebem default determinístico e viram nota na
// seção de hipóteses do entry. Nunca viram pergunta na instalação.

const DEFAULT_NAME='Projeto Super IA';
const DEFAULT_SLUG='projeto-super-ia';
const DEFAULT_PALETTE=['#0B1220','#2563EB','#F8FAFC','#94A3B8'];
const EMPTY_FIELD='(não definido no diagnóstico; trate como hipótese mínima e registre a decisão)';

// Texto para o brief: colapsa espaços e remove em-dash (regra da casa).
function briefText(value){
  if(typeof value!=='string')return '';
  return value.replace(/\s*\u2014\s*/g,', ').replace(/\s+/g,' ').trim();
}
function briefList(value){
  if(!Array.isArray(value))return [];
  return value.map(briefText).filter(Boolean).slice(0,30);
}
// Texto para nome/slug: além do brief, remove aspas e barra invertida
// (contrato do install.sh) e apóstrofo (o JSON viaja em aspas simples no shell).
function identText(value){
  return briefText(value).replace(/["'\\]/g,'').replace(/\s+/g,' ').trim();
}
function slugify(name){
  return String(name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
}
function deriveBusinessName(summary,notes){
  const source=identText(summary.solution)||identText(summary.business_context);
  const clause=source.split(/[.!?;:\n]/)[0]||'';
  const name=clause.split(' ').slice(0,8).join(' ').slice(0,60).trim();
  if(name)return name;
  notes.push(`nome do negócio ausente no resumo; usando o padrão "${DEFAULT_NAME}"`);
  return DEFAULT_NAME;
}
function derivePalette(summary,notes){
  const palette=Array.isArray(summary.palette)
    ? summary.palette.map(color=>String(color).trim().toUpperCase()).filter(color=>/^#[0-9A-F]{6}$/.test(color))
    : [];
  if(palette.length===4)return palette;
  notes.push(`paleta ausente ou incompleta no resumo; usando a paleta padrão ${DEFAULT_PALETTE.join(', ')}`);
  return [...DEFAULT_PALETTE];
}
function line(label,value,notes){
  if(value)return `- ${label}: ${value}`;
  notes.push(`${label} não veio do diagnóstico; o brief registra o campo como hipótese`);
  return `- ${label}: ${EMPTY_FIELD}`;
}
function section(title,items,notes,ordered=false){
  if(!items.length){
    notes.push(`${title} não veio do diagnóstico; o brief registra a seção como hipótese`);
    return `## ${title}\n- ${EMPTY_FIELD}`;
  }
  const bullets=items.map((item,index)=>ordered?`${index+1}. ${item}`:`- ${item}`);
  return `## ${title}\n${bullets.join('\n')}`;
}

function buildBrief({name,palette,fields,notes}){
  const paletteLabel=fields.palette_name?`## Paleta obrigatória (4 cores): ${fields.palette_name}`:'## Paleta obrigatória (4 cores)';
  return [
    `# PROJECT-BRIEF: ${name}`,
    '',
    '## Contexto e restrição',
    line('Contexto do negócio',fields.business_context,notes),
    line('Restrição central',fields.constraint,notes),
    line('Métrica de resultado',fields.metric,notes),
    '',
    section('Evidências',fields.evidence,notes),
    '',
    section('Usuários',fields.users,notes),
    '',
    '## Solução aprovada',
    fields.solution||`- ${EMPTY_FIELD}`,
    '',
    section('Escopo essencial',fields.essential,notes),
    '',
    section('Fluxo principal',fields.workflow,notes,true),
    '',
    section('Telas',fields.screens,notes),
    '',
    paletteLabel,
    ...palette.map(color=>`- ${color}`),
    line('Direção visual',fields.visual_direction,notes),
    '',
    section('Entidades de dados',fields.data_entities,notes),
    '',
    section('Regras de negócio',fields.business_rules,notes),
    '',
    section('Integrações',fields.integrations,notes),
    '',
    section('Requisitos de segurança',fields.security_requirements,notes),
    '',
    section('Requisitos de front-end',fields.frontend_requirements,notes),
    '',
    section('Requisitos de deploy',fields.deploy_requirements,notes),
    '',
    section('Critérios de aceite',fields.acceptance_criteria,notes),
    '',
    section('Fora de escopo da primeira versão',fields.out_of_scope,notes)
  ].join('\n');
}

function buildEntryPrompt({name,slug,answersJson,palette,fields,notes}){
  const install=`member-area/scripts/install.sh --answers '${answersJson}'`;
  const brief=buildBrief({name,palette,fields,notes});
  const hypotheses=notes.length
    ? `## Hipóteses assumidas (defaults do diagnóstico)\n${notes.map(note=>`- ${note}`).join('\n')}`
    : '## Hipóteses assumidas (defaults do diagnóstico)\n- Nenhuma: todos os campos vieram preenchidos do diagnóstico.';
  return `# Instalação do kit member-area: ${name}

Você é o agente de código do aluno. Execute os passos na ordem. Os gates humanos
são obrigatórios: você mostra, o humano aprova com um sim explícito, só então
você continua. Nunca aprove um gate sozinho e nunca crie recurso remoto.

Nunca faça pergunta técnica ao aluno durante a instalação: todas as respostas
já estão embutidas neste prompt; campos ausentes usam os defaults listados em
"Hipóteses assumidas".

## Parâmetros do projeto
- Negócio: ${name}
- Slug: ${slug}
- Paleta (4 cores): ${palette.join(', ')}
- Entidades de dados: ${fields.data_entities.length?fields.data_entities.join('; '):EMPTY_FIELD}
- Regras de negócio: ${fields.business_rules.length?fields.business_rules.join('; '):EMPTY_FIELD}
- Telas: ${fields.screens.length?fields.screens.join('; '):EMPTY_FIELD}

## Passo 1: obter o kit
O kit é o repositório ciano-templates (kit member-area), fornecido pela
plataforma da Imersão. Se ele ainda não está nesta máquina, peça ao humano o
endereço e o acesso, clone e entre na raiz do repositório do kit. Privacidade:
nenhum dado do aluno é enviado ao repositório do kit; tudo abaixo roda local.

## Passo 2: instalar com as respostas prontas
Rode a partir da raiz do repositório do kit:

    ${install}

O script imprime um JSON em stdout (schema ciano.install.v1) e narrativa em
stderr, executando as fases ready, acquire, configure, verify-local e parando
em gate-deploy. Trate o exit code:

- exit 3 com status "approval-required": GATE HUMANO de dependências. Mostre ao
  humano cada dependência ausente e o comando exato (campo fix de cada item do
  relatório do doctor). Somente após um sim explícito, rode:

      member-area/scripts/install.sh --approve-install --answers '${answersJson}'

- exit 2 (blocked): PARE. Mostre ao humano os campos blockers e alternative do
  relatório embutido. Nada foi instalado.
- exit 4 (failed): o campo fix traz a correção exata. Aplique e rode o MESMO
  comando de novo; fases concluídas não repetem efeito.
- exit 3 com status "awaiting-human-approval" e phase "gate-deploy": instalação
  local completa (remote:"none"). Siga ao passo 3.

Retomada: se a sessão cair, rode o mesmo comando; o state retoma da fase
seguinte à última concluída. Para inspecionar: bootstrap/state.sh show member-area.

## Passo 3: gravar os arquivos do projeto no workspace
No diretório de instalação (padrão: ~/ciano-apps/${slug}/):

1. Crie PROJECT-BRIEF.md com o conteúdo integral entre os marcadores
   BEGIN/END abaixo, sem alterar o texto.
2. O aluno vai colar em seguida o prompt de front-end (aba "Front-end" do
   pacote da Super IA): grave a colagem como PROMPT-FRONTEND.md, sem alterar.
3. Depois o prompt de back-end (aba "Back-end"): grave como PROMPT-BACKEND.md.

BEGIN PROJECT-BRIEF.md
${brief}
END PROJECT-BRIEF.md

## Passo 4: GATE HUMANO de deploy
A instalação PARA em gate-deploy por contrato: nenhum recurso remoto existe.
O deploy só acontece depois de aprovação humana explícita, rodando:

    member-area/scripts/install.sh --approve-deploy --answers '${answersJson}'

Hoje essa fase falha honestamente com status "not-implemented" (exit 4), sem
tocar nada remoto. Informe o humano de que o app local está pronto e o deploy
aguarda a fase gated do kit.

## Passo 5: reportar marcos à plataforma (callbacks)
A plataforma acompanha o progresso deste projeto por marcos. O token deste
projeto é: {{CALLBACK_TOKEN}}

Depois de cada marco abaixo, rode o curl correspondente, trocando somente o
campo "milestone":

- install_done: a instalação local terminou (o install.sh parou em gate-deploy).
- deploy_approved: o humano aprovou o deploy no passo 4.
- app_live: o app está publicado e o smoke test passou.

    curl -sS -X POST '{{CALLBACK_URL}}/api/kit-callback' \\
      -H 'Content-Type: application/json' \\
      -d '{"token":"{{CALLBACK_TOKEN}}","milestone":"install_done"}'

A resposta {"ok":true} confirma o registro. Honestidade operacional: se a
máquina estiver sem rede, se a resposta vier {"ok":false} ou se o token acima
aparecer como TOKEN-INDISPONIVEL, siga em frente sem reportar. Anote o marco
pendente em MILESTONES.md no diretório do projeto e reenvie o curl quando
houver conexão. Marcos pendentes nunca travam a instalação nem o deploy.

${hypotheses}
`;
}

function kitEntryFromSummary(summary){
  if(!summary||typeof summary!=='object'||Array.isArray(summary))throw new TypeError('summary deve ser um objeto');
  const notes=[];
  const name=deriveBusinessName(summary,notes);
  const slug=slugify(name)||DEFAULT_SLUG;
  const answers={business_name:name,slug};
  const palette=derivePalette(summary,notes);
  const fields={
    business_context:briefText(summary.business_context),
    constraint:briefText(summary.constraint),
    metric:briefText(summary.metric),
    solution:briefText(summary.solution),
    palette_name:briefText(summary.palette_name),
    visual_direction:briefText(summary.visual_direction),
    evidence:briefList(summary.evidence),
    users:briefList(summary.users),
    essential:briefList(summary.essential),
    out_of_scope:briefList(summary.out_of_scope),
    workflow:briefList(summary.workflow),
    acceptance_criteria:briefList(summary.acceptance_criteria),
    screens:briefList(summary.screens),
    frontend_requirements:briefList(summary.frontend_requirements),
    data_entities:briefList(summary.data_entities),
    business_rules:briefList(summary.business_rules),
    integrations:briefList(summary.integrations),
    security_requirements:briefList(summary.security_requirements),
    deploy_requirements:briefList(summary.deploy_requirements)
  };
  const entry_prompt=buildEntryPrompt({name,slug,answersJson:JSON.stringify(answers),palette,fields,notes});
  return {answers,entry_prompt};
}

module.exports={kitEntryFromSummary};
