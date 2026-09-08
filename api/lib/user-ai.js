const {AsyncLocalStorage}=require('node:async_hooks');
const {randomUUID}=require('node:crypto');
const context=new AsyncLocalStorage();
const enabled=()=>Boolean(process.env.SUPER_AI_BYOK_URL);
function base(){
  const value=process.env.SUPER_AI_BYOK_URL;
  if(!['http://sf-meta-ads:4186/integracoes/meta/api','http://127.0.0.1:4191/integracoes/meta/api'].includes(value))throw Object.assign(new Error('Conexão individual de IA indisponível.'),{status:503});
  return value;
}
async function call(action,payload){
  const authorization=context.getStore()?.authorization;
  if(!authorization?.startsWith('Bearer '))throw Object.assign(new Error('Entre novamente para usar sua OpenAI.'),{status:401});
  let response;
  try{response=await fetch(base()+'/'+action,{method:payload?'POST':'GET',headers:{Authorization:authorization,Origin:'https://login.superfuncionarios.ai','Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined,redirect:'error',signal:AbortSignal.timeout(190000)});}catch{throw Object.assign(new Error('Sua conexão OpenAI não respondeu. Confira o histórico antes de tentar novamente.'),{status:503});}
  if(!response.ok){let result;try{result=await response.json();}catch{}throw Object.assign(new Error(result?.error||'Sua conexão OpenAI não está disponível.'),{status:response.status});}
  return response;
}
module.exports={enabled,run:(req,fn)=>context.run({authorization:req.headers.authorization},fn),
  async readiness(){const c=await(await call('ai-credentials')).json();return {text:c.connected,image:c.connected&&c.imageLimit>0,billing:'user_openai',settingsUrl:'/integracoes/meta/credenciais/'};},
  async fetch(url,options){
    const kind=url==='https://api.openai.com/v1/responses'?'text':url==='https://api.openai.com/v1/images/generations'?'image':null;
    if(!kind)throw Object.assign(new Error('Ação de IA não permitida.'),{status:400});
    return call('ai-relay',{kind,requestId:randomUUID(),payload:JSON.parse(options.body)});
  }
};
