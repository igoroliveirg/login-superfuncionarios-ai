import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
import vm from 'node:vm';

const root=new URL('../',import.meta.url);
const read=name=>readFile(new URL(name,root),'utf8');

async function superIaHarness(){
  const source=await read('super-ai.js');
  const context={
    window:{MEMBER_CONFIG:{siteUrl:'https://login.example.com/'}},
    document:{addEventListener:()=>{}},
    location:{origin:'https://local.example',hash:''},
    localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},
    crypto:webcrypto,
    TextEncoder,
    setTimeout:()=>0,clearTimeout:()=>{},
    requestAnimationFrame:()=>{}
  };
  vm.runInNewContext(source,context);
  return context.window.SuperIA;
}

// ---------------------------------------------------------------------------
// Ticket 117-18: funcoes puras de classe de motion
// ---------------------------------------------------------------------------

test('messageEntranceClass marca somente mensagens novas deste render',async()=>{
  const {_test}=await superIaHarness();
  assert.equal(_test.messageEntranceClass(3,3),'super-ai-enter','indice igual ao contador anterior = mensagem nova');
  assert.equal(_test.messageEntranceClass(5,3),'super-ai-enter');
  assert.equal(_test.messageEntranceClass(2,3),'','mensagem que ja estava na tela nao anima de novo');
  assert.equal(_test.messageEntranceClass(0,Number.MAX_SAFE_INTEGER),'','primeiro render (historico restaurado) nao anima nada');
});

test('optionsSwapClass anima o swap so quando o conjunto de opcoes muda entre turnos',async()=>{
  const {_test}=await superIaHarness();
  const previous=_test.optionsSignature(['Vendas','Margem ou lucro']);
  const next=_test.optionsSignature(['Estoque','Financeiro']);
  assert.equal(_test.optionsSwapClass(next,previous),'super-ai-options-swap');
  assert.equal(_test.optionsSwapClass(previous,previous),'','mesmo conjunto re-renderizado nao replaya');
  assert.equal(_test.optionsSwapClass(_test.optionsSignature([]),previous),'','sem opcoes = sem classe');
  assert.equal(_test.optionsSignature(null),'','entrada invalida vira assinatura vazia');
});

test('panelOpenClass abre painel uma unica vez e nao replaya em re-render',async()=>{
  const {_test}=await superIaHarness();
  assert.equal(_test.panelOpenClass(true,false),'super-ai-panel-open');
  assert.equal(_test.panelOpenClass(true,true),'','painel que ja estava aberto nao anima de novo');
  assert.equal(_test.panelOpenClass(false,false),'');
});

test('approvalPopClass da pop no check apenas na aprovacao recem-conquistada',async()=>{
  const {_test}=await superIaHarness();
  assert.equal(_test.approvalPopClass('diagnosis',['diagnosis'],[]),'super-ai-pop');
  assert.equal(_test.approvalPopClass('diagnosis',['diagnosis'],['diagnosis']),'','aprovacao antiga nao replaya');
  assert.equal(_test.approvalPopClass('diagnosis',['diagnosis'],null),'','primeiro render (estado restaurado) nunca da pop');
  assert.equal(_test.approvalPopClass('solution',['diagnosis'],[]),'');
});

// ---------------------------------------------------------------------------
// Ticket 117-18: contrato do CSS (tokens, reduced motion, zero dependencia)
// ---------------------------------------------------------------------------

test('tokens de motion (vocabulario transitions.dev) ficam no topo do CSS e carregam os valores extraidos',async()=>{
  const css=await read('super-ai.css');
  assert.ok(css.trimStart().startsWith('/* Ticket 117-18: motion tokens'),'bloco de tokens abre o arquivo');
  const tokens=css.slice(0,css.indexOf('.super-ai-nav'));
  for(const expected of [
    '--motion-duration-stagger:40ms',
    '--motion-duration-quick:150ms',
    '--motion-duration-fast:250ms',
    '--motion-duration-medium:350ms',
    '--motion-duration-slow:400ms',
    '--motion-duration-very-slow:500ms',
    '--motion-duration-shimmer:2000ms',
    '--motion-ease-smooth-out:cubic-bezier(.22,1,.36,1)',
    '--motion-ease-in-out:ease-in-out',
    '--motion-ease-linear:linear',
    '--motion-ease-bounce:cubic-bezier(.34,1.36,.64,1)'
  ]) assert.ok(tokens.includes(expected),`token ${expected} presente no topo`);
});

test('animacoes do chat referenciam os tokens e cobrem entrada, swap, pop, painel e shimmer',async()=>{
  const css=await read('super-ai.css');
  const client=await read('super-ai.js');
  assert.match(css,/@keyframes super-ai-enter/);
  assert.match(css,/\.super-ai-enter\{animation:super-ai-enter var\(--motion-duration-medium\) var\(--motion-ease-smooth-out\)/);
  assert.match(css,/\.super-ai-options-swap button\{animation:super-ai-option-in var\(--motion-duration-quick\) var\(--motion-ease-in-out\)/);
  assert.match(css,/animation-delay:var\(--motion-duration-stagger\)/);
  assert.match(css,/\.super-ai-pop\{animation:super-ai-pop var\(--motion-duration-very-slow\) var\(--motion-ease-bounce\)/);
  assert.match(css,/@keyframes super-ai-panel-open\{from\{overflow:hidden;max-height:0;opacity:0/);
  assert.match(css,/\.super-ai-thinking::before\{[^}]*background-clip:text/);
  assert.match(css,/animation:super-ai-shimmer var\(--motion-duration-shimmer\) var\(--motion-ease-linear\) infinite/);
  assert.match(client,/super-ai-stage-medallion \$\{approvalPopClass\(/,'pop de aprovacao ligado no medalhao da etapa');
  assert.match(client,/class="super-ai-thinking" aria-hidden="true" data-text=/,'indicador pensando usa shimmer text no lugar dos pontos');
  assert.match(client,/super-ai-typing super-ai-enter/,'indicador pensando entra com a mesma entrada de mensagem');
  assert.ok(!client.includes('<span aria-hidden="true"><i></i><i></i><i></i></span>'),'os tres pontos antigos sairam');
});

test('prefers-reduced-motion: bloco unico no fim zera os tokens e desliga as animations',async()=>{
  const css=await read('super-ai.css');
  const marker='@media(prefers-reduced-motion:reduce)';
  const finalBlock=css.slice(css.lastIndexOf(marker));
  for(const expected of [
    '--motion-duration-stagger:0ms',
    '--motion-duration-quick:0ms',
    '--motion-duration-fast:0ms',
    '--motion-duration-medium:0ms',
    '--motion-duration-slow:0ms',
    '--motion-duration-very-slow:0ms',
    '--motion-duration-shimmer:0ms'
  ]) assert.ok(finalBlock.includes(expected),`token zerado no bloco final: ${expected}`);
  assert.match(finalBlock,/\.super-ai-enter,\.super-ai-options-swap button,\.super-ai-pop,\.super-ai-panel-open\{animation:none!important\}/);
  assert.match(finalBlock,/\.super-ai-thinking::before\{display:none;animation:none!important\}/);
});

test('zero dependencia externa: nenhuma URL http(s), @import ou url() no front do chat',async()=>{
  const css=await read('super-ai.css');
  const client=await read('super-ai.js');
  assert.ok(!/https?:\/\//.test(css),'CSS sem URL externa');
  assert.ok(!css.includes('@import'),'CSS sem @import');
  assert.ok(!css.includes('url('),'CSS sem url()');
  assert.ok(!/https?:\/\//.test(client),'JS do chat sem URL externa');
});

test('blocos novos do ticket 18 nao carregam em-dash',async()=>{
  const css=await read('super-ai.css');
  const client=await read('super-ai.js');
  const cssTop=css.slice(0,css.indexOf('.super-ai-nav'));
  const cssMotion=css.slice(css.indexOf('Ticket 117-18: motion do chat'));
  const jsMotion=client.slice(client.indexOf('Ticket 117-18'),client.indexOf('function transcript'));
  assert.ok(cssTop.length>0&&!cssTop.includes('\u2014'),'tokens sem em-dash');
  assert.ok(cssMotion.length>0&&!cssMotion.includes('\u2014'),'bloco de motion sem em-dash');
  assert.ok(jsMotion.length>0&&!jsMotion.includes('\u2014'),'funcoes puras sem em-dash');
});
