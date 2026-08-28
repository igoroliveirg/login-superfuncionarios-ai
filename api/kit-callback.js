'use strict';
// kit-callback.js (ticket 117-14): recebe marcos do kit rodando no terminal do
// aluno, sem JWT de browser. A autenticação é o token de capacidade: a RPC
// security definer kit_report_milestone hasheia o token, resolve o dono e
// insere o evento como aquele aluno. Somente anon key aqui; nada de chave
// privilegiada. Fail-closed: qualquer erro vira {ok:false}, sem detalhe, para
// não vazar se um token existe ou não.
const MAX_BODY_BYTES=10_000;

function send(res,status,body){res.status(status);res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(body));}

async function reportMilestone(body){
  const supabaseUrl=process.env.SUPABASE_URL,anonKey=process.env.SUPABASE_ANON_KEY;
  if(!supabaseUrl||!anonKey)return false;
  const token=typeof body.token==='string'?body.token:'';
  const milestone=typeof body.milestone==='string'?body.milestone:'';
  if(!token||!milestone)return false;
  const payload=body.payload&&typeof body.payload==='object'&&!Array.isArray(body.payload)?body.payload:{};
  const response=await fetch(`${supabaseUrl}/rest/v1/rpc/kit_report_milestone`,{
    method:'POST',
    headers:{apikey:anonKey,Authorization:`Bearer ${anonKey}`,'Content-Type':'application/json'},
    signal:AbortSignal.timeout(10_000),
    body:JSON.stringify({p_token:token,p_milestone:milestone,p_payload:payload})
  });
  if(!response.ok)return false;
  return (await response.json())===true;
}

module.exports=async function handler(req,res){
  if(req.method!=='POST')return send(res,405,{ok:false});
  try{
    const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body||{});
    if(Buffer.byteLength(raw)>MAX_BODY_BYTES)return send(res,200,{ok:false});
    const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
    return send(res,200,{ok:await reportMilestone(body)});
  }catch{return send(res,200,{ok:false});}
};

module.exports._test={reportMilestone};
