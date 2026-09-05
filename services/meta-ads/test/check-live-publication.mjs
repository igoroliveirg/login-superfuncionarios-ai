// Manually authorized PAUSED -> DELETE smoke. Never CI, startup or auto-retry.
// One durable operation. Running again ONLY verifies/cleans that operation.
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
if(!['--authorized-paused-delete','--diagnose-only','--reconcile-only','--authorized-resume-after-publication'].includes(process.argv[2]))throw Error('Explicit test authorization required.');
const diagnoseOnly=process.argv[2]==='--diagnose-only';
const resumeAuthorized=process.argv[2]==='--authorized-resume-after-publication';
const reconcileOnly=process.argv[2]==='--reconcile-only';
const mediaPath=process.argv[3];if(!mediaPath?.startsWith('/'))throw Error('Provide the reviewed image absolute path.');
const modules=new Map();
function bundle(url){if(modules.has(url.href))return modules.get(url.href);const source=readFileSync(url,'utf8').replace(/from (['"])(\.\/[^'"]+)\1/g,(_all,q,p)=>'from '+q+bundle(new URL(p,url))+q);const result='data:text/javascript;base64,'+Buffer.from(source).toString('base64');modules.set(url.href,result);return result;}
const storeModule=bundle(new URL('../store.mjs',import.meta.url)),publicationModule=bundle(new URL('../publication.mjs',import.meta.url)),metaModule=bundle(new URL('../meta.mjs',import.meta.url)),mediaModule=bundle(new URL('../media.mjs',import.meta.url));
const resumeModule=bundle(new URL('./manual-publication-resume.mjs',import.meta.url));
const bytes=readFileSync(mediaPath);if(bytes.length>5*1024*1024)throw Error('Image exceeds limit.');
const script=`
import {DatabaseSync} from 'node:sqlite';
import {createDecipheriv,createHmac} from 'node:crypto';
const {createStore}=await import(${JSON.stringify(storeModule)}),{createPublication}=await import(${JSON.stringify(publicationModule)}),{createMeta}=await import(${JSON.stringify(metaModule)}),{inspectMedia}=await import(${JSON.stringify(mediaModule)});
const account='act_1546176577031421',expectedOwner='4bba1d60-2f01-4467-a6e1-654e58ad2391',dbPath='/data/publication-smoke-20260905.sqlite';
let store,db;
try{
  db=new DatabaseSync(process.env.META_DB_PATH||'/data/meta.sqlite',{readOnly:true});
  const current=()=>{
    const rows=db.prepare('SELECT * FROM connections WHERE account=?').all(account);if(rows.length!==1||rows[0].owner!==expectedOwner||rows[0].expires<=Date.now())throw Error('connection_scope');
    const r=rows[0],raw=Buffer.from(r.sealed,'base64'),d=createDecipheriv('aes-256-gcm',Buffer.from(process.env.META_TOKEN_KEY,'hex'),raw.subarray(0,12));d.setAAD(Buffer.from(r.owner));d.setAuthTag(raw.subarray(12,28));return {...r,token:Buffer.concat([d.update(raw.subarray(28)),d.final()]).toString()};
  };
  const connection=current();store=createStore(dbPath,process.env.META_TOKEN_KEY);
  // Never duplicate credentials in the smoke database; recheck the live connection.
  store.get=owner=>owner===expectedOwner?current():null;
  const meta=createMeta({version:process.env.META_GRAPH_VERSION||'v26.0',appId:process.env.META_APP_ID,secret:process.env.META_APP_SECRET});
  const service=createPublication({store,meta,enabled:true});
  const previous=store.publications(expectedOwner,account);
  if(${diagnoseOnly||resumeAuthorized||reconcileOnly}){
    if(previous.length!==1)throw Error('expected_smoke_receipt');
    const p=previous[0].proposal;
    const graph=async(path,params,body)=>{
      const url=new URL('https://graph.facebook.com/'+(process.env.META_GRAPH_VERSION||'v26.0')+'/'+path);url.search=new URLSearchParams({...params,appsecret_proof:createHmac('sha256',process.env.META_APP_SECRET).update(connection.token).digest('hex')});
      const r=await fetch(url,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+connection.token,...(body?{'Content-Type':'application/x-www-form-urlencoded'}:{})},body:body?new URLSearchParams(body):undefined,signal:AbortSignal.timeout(20000),redirect:'error'});
      const result=await r.json();return {http:r.status,result};
    };
    let after,matches=[],complete=false,scanned=0;
    // Cheap diagnostics do not scan the full creative catalog.
    const needsCatalog=${reconcileOnly}||(${resumeAuthorized}&&!p.manualResumeAttempted);
    for(let n=0;needsCatalog&&n<100;n++){
      const r=await graph(account+'/adcreatives',{fields:'id,name,account_id',limit:'100',...(after?{after}:{})});
      if(!Array.isArray(r.result.data))throw Error('creative_catalog');
      scanned+=r.result.data.length;
      if((n+1)%20===0)console.log(JSON.stringify({mode:'catalog_reconciliation_progress',scanned,adCreateSent:false}));
      matches.push(...r.result.data.filter(c=>c.name===p.name&&String(c.account_id)===account.slice(4)).map(c=>({id:c.id,name:c.name})));
      if(!r.result.paging?.next){complete=true;break;}after=r.result.paging?.cursors?.after;if(!after)throw Error('pagination');
    }
    const story={page_id:p.target.pageId,instagram_user_id:p.target.instagramId,link_data:{image_hash:p.remote.imageHash,link:p.content.destination,message:p.content.body,name:p.content.headline,description:p.content.description,call_to_action:{type:'LEARN_MORE',value:{link:p.content.destination}}}};
    const check=await graph(account+'/adcreatives',{}, {name:p.name,object_story_spec:JSON.stringify(story),execution_options:JSON.stringify(['validate_only'])});
    const error=check.result.error||{};
    const clean=value=>typeof value==='string'?value.split(connection.token).join('[redacted]').split(process.env.META_APP_SECRET).join('[redacted]').replace(/https?:\\/\\/[^ ]+/g,'[url]').replace(/[A-Za-z0-9_-]{60,}/g,'[redacted]').slice(0,600):null;
    console.log(JSON.stringify({mode:'validation_only',operationId:previous[0].id,matches,catalogChecked:needsCatalog,catalogComplete:complete,scanned,http:check.http,code:error.code,subcode:error.error_subcode,title:clean(error.error_user_title),detail:clean(error.error_user_msg),validationSuccess:check.result.success,unexpectedId:check.result.id||null,adCreateSent:false}));
    if(${resumeAuthorized}){
      const {resumePublicationSmoke}=await import(${JSON.stringify(resumeModule)});
      const result=await resumePublicationSmoke({store,meta,service,owner:expectedOwner,account,token:connection.token,id:previous[0].id,evidence:{operationId:previous[0].id,name:p.name,complete,matches,scanned,validated:check.http===200&&check.result.success===true&&!check.result.id,checkedAt:Date.now()}});
      console.log(JSON.stringify({mode:'manual_resume',status:result.status,operationId:result.id,remote:result.proposal.remote,message:result.proposal.message,audit:dbPath}));
      if(result.status!=='deleted')process.exitCode=2;
    }
    store.close();store=null;db.close();db=null;
  }else{
  let result;
  if(previous.length){if(previous.length!==1)throw Error('ambiguous_smoke');result=await service.verify(expectedOwner,account,connection.token,previous[0].id);}
  else{
    const image=Buffer.from(${JSON.stringify(bytes.toString('base64'))},'base64'),media=store.saveMedia(expectedOwner,account,inspectMedia(image),image);
    const proposal={business:{name:'SuperFuncionários'},contextRevision:0,prompt:'Teste técnico autorizado; criar pausado e excluir imediatamente.',content:{headline:'Teste de integração',body:'Demonstração técnica privada da integração SuperFuncionários. Não haverá veiculação.',description:'Teste técnico. Sem oferta comercial.',destination:'https://superfuncionarios.ai/',rationale:'Validar criação pausada e exclusão.',visualBrief:'Imagem técnica previamente conferida.',claimsToVerify:[]}};
    let c=store.beginCreative(expectedOwner,account,'controlled-meta-smoke-20260905',proposal,1).record;
    if(c.status==='generating')c=store.finishCreative(expectedOwner,account,c.id,'ready',proposal);
    if(!c.proposal.media)c=store.attachMedia(expectedOwner,account,c.id,c.revision,media.id);
    result=await service.publish(expectedOwner,account,connection.token,{id:c.id,revision:c.revision,mode:'test_delete',adsetId:'120250199836440718',pageId:'1156927310834874',instagramId:'17841442089581081',confirmation:'PUBLICAR PAUSADO E EXCLUIR'});
  }
  console.log(JSON.stringify({status:result.status,operationId:result.id,remote:result.proposal.remote,message:result.proposal.message,audit:dbPath}));
  if(result.status!=='deleted')process.exitCode=2;
  }
}catch(error){console.log(JSON.stringify({status:'interrupted',error:error.status?error.message:'Check the durable smoke receipt; do not create another ad.',audit:dbPath}));process.exitCode=1;}
finally{store?.close();db?.close();}
`;
const child=spawnSync('ssh',['imersao-ia-vps','docker','exec','-i','sf-meta-ads','node','--input-type=module'],{input:script,encoding:'utf8',timeout:600000,maxBuffer:20000});
if(child.stdout)process.stdout.write(child.stdout);if(child.error)process.stderr.write('Smoke interrupted. Verify existing receipt; do not create another ad.\n');process.exitCode=child.status??1;
