// One authorized paid text + image check. No credentials leave the existing VPS process.
// Never run as part of npm test, CI, startup, or an automatic retry.
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
if(process.argv[2]!=='--authorized-paid-check')throw new Error('Explicit authorization required.');
const modules=new Map();
function bundle(url){
  if(modules.has(url.href))return modules.get(url.href);
  let source=readFileSync(url,'utf8');
  source=source.replace(/from (['"])(\.\/[^'"]+)\1/g,(_all,quote,path)=>'from '+quote+bundle(new URL(path,url))+quote);
  const result='data:text/javascript;base64,'+Buffer.from(source).toString('base64');modules.set(url.href,result);return result;
}
const text=bundle(new URL('../generation.mjs',import.meta.url)),image=bundle(new URL('../image-generation.mjs',import.meta.url));
const reference=readFileSync(new URL('../../../assets/brand/logo-superfuncionarios-dark.png',import.meta.url)).toString('base64');
const script=`
import {mkdtempSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const {createTextProvider}=await import(${JSON.stringify(text)});
const {createImageProvider}=await import(${JSON.stringify(image)});
const key=process.env.OPENAI_API_KEY;
try{
  if(!key)throw Error('missing_key');
  const proposal={prompt:'Crie somente uma proposta técnica para testar uma integração, sem oferta, preço ou promessa comercial. Título: Teste de integração. Indique no texto que não haverá veiculação.',goal:'clicks',business:{name:'SuperFuncionários',offer:'Demonstração técnica privada. Não é uma oferta comercial.',audience:'Equipe interna',tone:'Português simples e direto',destination:'https://superfuncionarios.ai/',brandNotes:'Preservar logo oficial. Navy #020812, creme, ouro e ciano. Não inventar pessoas ou depoimentos.'}};
  const generated=await createTextProvider({enabled:true,key,model:'gpt-4.1-mini',dailyLimit:10,maxOutputTokens:1024}).generate(proposal);
  const media=await createImageProvider({enabled:true,key,model:'gpt-image-2',dailyLimit:3,quality:'medium'}).generate({...proposal,content:generated.content},{bytes:Buffer.from(${JSON.stringify(reference)},'base64'),mime:'image/png'});
  const dir=mkdtempSync('/tmp/sf-meta-ai-check-');
  writeFileSync(dir+'/image.png',media.bytes,{mode:0o600});
  writeFileSync(dir+'/proposal.json',JSON.stringify(generated.content,null,2),{mode:0o600});
  console.log(JSON.stringify({status:'generated',directory:dir,headline:generated.content.headline,textModel:generated.model,imageModel:media.model,media:media.metadata,metaWrites:false}));
}catch(error){console.log(JSON.stringify({status:'failed',error:error.status?error.message:'Generation validation did not complete.',metaWrites:false}));process.exitCode=1;}
`;
const child=spawnSync('ssh',['imersao-ia-vps','docker','exec','-i','imersao-app','node','--input-type=module'],{input:script,encoding:'utf8',timeout:260000,maxBuffer:20000});
if(child.stdout)process.stdout.write(child.stdout);
if(child.error)process.stderr.write('Generation check interrupted; do not retry automatically.\n');
process.exitCode=child.status??1;
