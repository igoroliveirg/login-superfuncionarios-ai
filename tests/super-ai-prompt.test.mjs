import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const root=new URL('../',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');
const require=createRequire(import.meta.url);
const {_test}=require(new URL('../api/super-ai.js',import.meta.url).pathname);

const jsonResponse=body=>({ok:true,status:200,text:async()=>JSON.stringify(body),json:async()=>body});
function fakeRes(){
  const res={statusCode:0,body:'',headers:{},status(code){res.statusCode=code;return res;},setHeader(key,value){res.headers[key]=value;},write(){},end(chunk){res.body=chunk||'';}};
  return res;
}
function turnEnv(){
  process.env.SUPABASE_URL='https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY='anon-key';
  process.env.OPENAI_API_KEY='test-key';
  delete process.env.SUPER_AI_LOCAL_CODEX;
}
const filledDiagnosis={business_context:'clínica',constraint:'follow-up manual',evidence:['propostas paradas'],metric:'propostas fechadas por semana'};

// Roda um turno com uma sequência de respostas do modelo e captura cada body.
async function runTurn({turns,stage='diagnosis',questionNumber=2,questionLimit=6}){
  turnEnv();
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  const openaiBodies=[];
  const originalFetch=global.fetch;
  global.fetch=async(url,options={})=>{
    const target=String(url);
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-1',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('/rest/v1/member_dossiers'))return jsonResponse([]);
    if(target.includes('api.openai.com/v1/responses')){
      openaiBodies.push(JSON.parse(options.body));
      const reply=turns[Math.min(openaiBodies.length-1,turns.length-1)];
      return jsonResponse({output_text:JSON.stringify(reply)});
    }
    if(target.includes('member_agent_threads?select='))return jsonResponse([]);
    if(target.includes('/rest/v1/member_agent_')&&(options.method||'GET')==='POST')return jsonResponse([{id:'thread-1',journey:'super-ia',stage,status:'active'}]);
    if(target.includes('/rest/v1/member_agent_'))return jsonResponse([]);
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const res=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'turn',stage,question_number:questionNumber,question_limit:questionLimit,summary:{},approvals:[],messages:[{role:'user',text:'Vendas.'}]}},res);
    return {res,openaiBodies};
  }finally{global.fetch=originalFetch;}
}

test('baseSystem carrega apenas o contrato da etapa atual',()=>{
  const diagnosis=_test.baseSystem('diagnosis',1,6);
  assert.match(diagnosis,/Em diagnosis, consolide contexto/);
  assert.doesNotMatch(diagnosis,/Em backend,/);
  assert.doesNotMatch(diagnosis,/Em deploy,/);
  assert.doesNotMatch(diagnosis,/Em screens,/);
  assert.match(diagnosis,/student_dossier/,'a explicação do dossiê é universal');
  assert.match(diagnosis,/business_context, constraint, evidence, metric/,'checklist de fechamento da etapa');
  const backend=_test.baseSystem('backend',1,6);
  assert.match(backend,/Em backend, descubra entidades/);
  assert.doesNotMatch(backend,/Em diagnosis,/);
});

test('a etapa deploy aponta a Entrada do kit como caminho preferido',()=>{
  assert.match(_test.baseSystem('deploy',1,6),/Entrada do kit/);
});

test('stageSummaryGaps aponta campos vazios e aceita etapa completa',()=>{
  assert.deepEqual(_test.stageSummaryGaps('diagnosis',{}),['business_context','constraint','evidence','metric']);
  assert.deepEqual(_test.stageSummaryGaps('diagnosis',{...filledDiagnosis,evidence:[]}),['evidence']);
  assert.deepEqual(_test.stageSummaryGaps('diagnosis',filledDiagnosis),[]);
  assert.deepEqual(_test.stageSummaryGaps('etapa-desconhecida',{}),[]);
});

test('o turnSchema exige o campo recommended',async()=>{
  const source=await read('api/super-ai.js');
  assert.match(source,/recommended:\{type:'string'\}/);
  assert.match(source,/'question_type','options','recommended','ready_to_approve'/);
});

test('síntese antecipada com resumo vazio ganha uma repescagem determinística',async()=>{
  const early={message:'Síntese.',question:'',question_type:'open',options:[],recommended:'',ready_to_approve:true,summary:{}};
  const corrected={message:'Decisão.',question:'Qual é o gargalo hoje?',question_type:'open',options:[],recommended:'',ready_to_approve:false,summary:{}};
  const {res,openaiBodies}=await runTurn({turns:[early,corrected]});
  assert.equal(openaiBodies.length,2,'uma repescagem, nunca mais de uma');
  assert.match(openaiBodies[1].input[0].content,/CORREÇÃO OBRIGATÓRIA/);
  assert.match(openaiBodies[1].input[0].content,/business_context/);
  const body=JSON.parse(res.body);
  assert.equal(body.ready_to_approve,false);
  assert.equal(body.question,'Qual é o gargalo hoje?');
});

test('síntese com os campos obrigatórios preenchidos passa sem repescagem',async()=>{
  const ready={message:'Síntese.',question:'',question_type:'open',options:[],recommended:'',ready_to_approve:true,summary:filledDiagnosis};
  const {res,openaiBodies}=await runTurn({turns:[ready]});
  assert.equal(openaiBodies.length,1);
  assert.equal(JSON.parse(res.body).ready_to_approve,true);
});

test('no teto, a síntese vence mesmo com campo vazio',async()=>{
  const early={message:'Síntese.',question:'',question_type:'open',options:[],recommended:'',ready_to_approve:true,summary:{}};
  const {res,openaiBodies}=await runTurn({turns:[early],questionNumber:6,questionLimit:6});
  assert.equal(openaiBodies.length,1,'sem repescagem no teto');
  assert.equal(JSON.parse(res.body).ready_to_approve,true);
});

test('recommended só sobrevive quando repete uma opção fechada',async()=>{
  const closed={message:'Decisão.',question:'Qual caminho?',question_type:'closed',options:['Agenda própria','Planilha compartilhada'],recommended:'Agenda própria',ready_to_approve:false,summary:{}};
  const {res}=await runTurn({turns:[closed]});
  assert.equal(JSON.parse(res.body).recommended,'Agenda própria');
  const stray={...closed,recommended:'Outra coisa qualquer'};
  const second=await runTurn({turns:[stray]});
  assert.equal(JSON.parse(second.res.body).recommended,'');
});

test('o pacote final declara a hierarquia de autoridade e o tamanho novo',async()=>{
  turnEnv();
  const handler=require(new URL('../api/super-ai.js',import.meta.url).pathname);
  let finalBody=null;
  const originalFetch=global.fetch;
  global.fetch=async(url,options={})=>{
    const target=String(url);
    if(target.includes('/auth/v1/user'))return jsonResponse({id:'user-1',email:'a@example.com'});
    if(target.includes('/rest/v1/member_access'))return jsonResponse([{email:'a@example.com'}]);
    if(target.includes('api.openai.com/v1/responses')){finalBody=JSON.parse(options.body);return jsonResponse({output_text:JSON.stringify({project_brief:'b',frontend_prompt:'f',backend_prompt:'k',deploy_prompt:'d'})});}
    throw new Error(`unexpected fetch ${target}`);
  };
  try{
    const res=fakeRes();
    await handler({method:'POST',headers:{authorization:'Bearer jwt'},body:{action:'final_prompt',stage:'deploy',summary:filledDiagnosis,approvals:[],messages:[]}},res);
    assert.match(finalBody.input[0].content,/HIERARQUIA DE AUTORIDADE/);
    assert.match(finalBody.input[0].content,/NÃO repita essas regras/);
    assert.match(finalBody.input[0].content,/300 e 700 palavras/);
    assert.match(finalBody.input[0].content,/comandos exatos de verificação/);
  }finally{global.fetch=originalFetch;}
});

test('os guias carregam a hierarquia do kit e o gate humano da skill',()=>{
  assert.match(_test.cloudflareDeployGuide(),/Entrada do kit/);
  assert.match(_test.frontendExecutionGuide(),/aguarde aprovação explícita/);
  assert.match(_test.frontendExecutionGuide(),/fixando e registrando a versão/);
});

test('as linhas novas do ticket 19 não usam em-dash',()=>{
  const emdash=String.fromCharCode(8212);
  for(const contract of Object.values(_test.stageContracts))assert.ok(!contract.includes(emdash));
  const afterStage=_test.baseSystem('diagnosis',1,6).split('ETAPA ATUAL')[1];
  assert.ok(!afterStage.includes(emdash));
});
