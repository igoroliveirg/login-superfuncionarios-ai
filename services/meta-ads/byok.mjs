import {randomBytes,createHash} from 'node:crypto';
import {AppError} from './meta.mjs';
import {createTextProvider} from './generation.mjs';
import {createImageProvider} from './image-generation.mjs';
const TEXT_MODEL='gpt-4.1-mini', IMAGE_MODEL='gpt-image-2', TRANSCRIBE_MODEL='gpt-transcribe';
export function createByok({store,fetcher=fetch,assertMember=async()=>{}}){
  function credential(owner){const c=store.aiCredential(owner);if(!c)throw new AppError(403,'Conecte sua própria chave OpenAI em Minha OpenAI para gerar.');return c;}
  function status(owner){const c=store.aiCredential(owner);return {connected:!!c,revision:c?.revision||null,updated:c?.updated||null,billing:'user_openai',textModel:TEXT_MODEL,imageModel:IMAGE_MODEL,textLimit:c?.textLimit??20,imageLimit:c?.imageLimit??3,usage:store.aiUsage(owner)};}
  async function save(owner,input){
    await assertMember(owner);
    if(input.confirmation!=='CONECTAR MINHA OPENAI')throw new AppError(400,'Confirme que a chave e a cobrança pertencem à sua conta OpenAI.');
    if(typeof input.key!=='string'||!/^sk-[A-Za-z0-9_-]{20,500}$/.test(input.key))throw new AppError(400,'Informe uma chave OpenAI válida.');
    if(!Number.isSafeInteger(input.textLimit)||input.textLimit<1||input.textLimit>200||!Number.isSafeInteger(input.imageLimit)||input.imageLimit<0||input.imageLimit>20)throw new AppError(400,'Escolha de 1 a 200 textos e de 0 a 20 imagens por dia.');
    if(input.revision!==null&&!/^[a-f0-9]{32}$/.test(input.revision||''))throw new AppError(400,'Atualize a página antes de salvar.');
    let response;
    try{response=await fetcher('https://api.openai.com/v1/models/'+TEXT_MODEL,{headers:{Authorization:'Bearer '+input.key},redirect:'error',signal:AbortSignal.timeout(12000)});}catch{throw new AppError(503,'Não foi possível validar a chave com a OpenAI. Tente mais tarde.');}
    await response.body?.cancel();
    if(!response.ok)throw new AppError(400,'A OpenAI não confirmou acesso ao modelo de texto. Confira a chave e as permissões do projeto. Sua conexão anterior foi preservada.');
    await assertMember(owner);
    store.saveAiCredential(owner,{key:input.key,textLimit:input.textLimit,imageLimit:input.imageLimit},input.revision);
    return status(owner);
  }
  async function metered(owner,c,url,options,id=randomBytes(16).toString('hex')){
    if(!['https://api.openai.com/v1/responses','https://api.openai.com/v1/images/edits','https://api.openai.com/v1/images/generations','https://api.openai.com/v1/audio/transcriptions'].includes(String(url)))throw new AppError(400,'Destino de IA inválido.');
    const kind=String(url).includes('/images/')?'image':'text';
    await assertMember(owner);
    store.claimAiUsage(owner,id,kind,createHash('sha256').update(String(options.body)).digest('hex'),c.revision);
    let response;
    try{
      response=await fetcher(url,{...options,redirect:'error',headers:{...options.headers,Authorization:'Bearer '+c.key}});
      if(!response.ok){await response.body?.cancel();throw new AppError(502,'A OpenAI recusou a solicitação na sua conta. Confira saldo, modelo e permissões no painel OpenAI. Não houve uso de outra chave.');}
      const chunks=[];let size=0;const reader=response.body?.getReader();if(!reader)throw Error('empty');
      try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>12*1024*1024)throw Error('large');chunks.push(value);}}finally{await reader.cancel();}
      const bytes=Buffer.concat(chunks),data=JSON.parse(bytes.toString());
      await assertMember(owner);
      if(store.aiCredential(owner)?.revision!==c.revision)throw new AppError(409,'Sua chave foi alterada ou removida durante a geração. Pode ter havido consumo na sua conta.');
      store.finishAiUsage(owner,id,'completed',data.usage);
      return new Response(bytes,{status:200,headers:{'Content-Type':'application/json'}});
    }catch(e){store.finishAiUsage(owner,id,e instanceof AppError&&e.status===502?'failed':'uncertain');throw e instanceof AppError?e:new AppError(504,'A geração ficou sem confirmação. Pode ter havido consumo na sua OpenAI. Não será repetida automaticamente.');}
  }
  function providers(owner){
    const c=credential(owner),fetchOwn=(url,options)=>metered(owner,c,url,options);
    const text=createTextProvider({enabled:true,key:c.key,model:TEXT_MODEL,dailyLimit:c.textLimit,maxOutputTokens:4096},fetchOwn);
    const image=createImageProvider({enabled:c.imageLimit>0,key:c.key,model:IMAGE_MODEL,dailyLimit:c.imageLimit,quality:'medium',size:'1024x1024'},fetchOwn);
    for(const p of [text,image]){p.billing='user_openai';p.credentialRevision=c.revision;}
    return {text,image,revision:c.revision};
  }
  async function relay(owner,input){
    const c=credential(owner);
    if(input.credentialRevision!==undefined&&input.credentialRevision!==c.revision)throw new AppError(409,'A chave autorizada foi alterada. Autorize novamente antes de consumir.');
    if(!/^[a-zA-Z0-9_-]{16,80}$/.test(input.requestId||''))throw new AppError(400,'Solicitação sem identificador válido.');
    let url,body;
    if(input.kind==='text'){
      const p=input.payload;
      if(!p||!Array.isArray(p.input)||p.input.length>24||!p.text?.format||Buffer.byteLength(JSON.stringify(p))>30*1024*1024)throw new AppError(400,'Pedido de texto inválido.');
      const max=p.max_output_tokens;if(!Number.isSafeInteger(max)||max<1||max>12000)throw new AppError(400,'Limite de saída inválido.');
      let attachmentCount=0,attachmentBytes=0;
      const messages=p.input.map(m=>{
        if(!['system','user','assistant'].includes(m.role))throw new AppError(400,'Conteúdo de texto inválido.');
        if(typeof m.content==='string')return {role:m.role,content:m.content};
        if(m.role!=='user'||!Array.isArray(m.content)||m.content.length>12)throw new AppError(400,'Anexos inválidos.');
        const content=m.content.map(part=>{
          if(part.type==='input_text'&&typeof part.text==='string'&&part.text.length<=150000)return {type:'input_text',text:part.text};
          const data=part.type==='input_image'?part.image_url:part.type==='input_file'?part.file_data:null;
          if(typeof data!=='string'||!/^data:[a-zA-Z0-9.+/-]+;base64,[a-zA-Z0-9+/]*={0,2}$/.test(data))throw new AppError(400,'Envie o arquivo como anexo, sem URL externa.');
          const bytes=Buffer.from(data.slice(data.indexOf(',')+1),'base64').length;
          if(++attachmentCount>5||bytes>8*1024*1024||(attachmentBytes+=bytes)>20*1024*1024)throw new AppError(413,'Anexos acima do limite.');
          if(part.type==='input_image'){
            if(!/^data:image\/(png|jpeg|webp|gif);/.test(data))throw new AppError(400,'Formato de imagem inválido.');
            return {type:'input_image',image_url:data,detail:'high'};
          }
          return {type:'input_file',filename:String(part.filename||'arquivo').slice(0,160),file_data:data};
        });
        return {role:m.role,content};
      });
      url='https://api.openai.com/v1/responses';body={model:TEXT_MODEL,store:false,max_output_tokens:max,input:messages,text:{format:p.text.format}};
    }else if(input.kind==='image'){
      const p=input.payload;if(typeof p?.prompt!=='string'||p.prompt.length>16000||!p.prompt.trim())throw new AppError(400,'Pedido de imagem inválido.');
      url='https://api.openai.com/v1/images/generations';body={model:IMAGE_MODEL,prompt:p.prompt,size:'1536x1024',quality:'medium',output_format:'webp',n:1};
    }else if(input.kind==='transcription'){
      const p=input.payload;
      const supplied=[p?.audioBase64,p?.mediaBase64].filter(value=>value!==undefined);if(!p||supplied.length!==1||typeof supplied[0]!=='string'||supplied[0].length>Math.ceil(20*1024*1024*4/3)+8||!/^[A-Za-z0-9+/]*={0,2}$/.test(supplied[0])||typeof p.mime!=='string'||!['audio/mpeg','audio/mp4','audio/wav','audio/webm','audio/ogg','video/mp4'].includes(p.mime)||typeof p.filename!=='string'||!/^[A-Za-z0-9._-]{1,160}$/.test(p.filename)||(p.language!==undefined&&(typeof p.language!=='string'||!/^[a-z]{2,3}$/i.test(p.language))))throw new AppError(400,'Pedido de transcrição inválido.');
      const media=Buffer.from(supplied[0],'base64');if(!media.length||media.length>20*1024*1024)throw new AppError(413,'Envie áudio ou vídeo de até 20 MB para transcrição.');
      const form=new FormData();form.set('model',TRANSCRIBE_MODEL);form.set('response_format','json');if(p.language)form.set('language',p.language.toLowerCase());form.set('file',new Blob([media],{type:p.mime}),p.filename);
      url='https://api.openai.com/v1/audio/transcriptions';body=form;
    }else throw new AppError(400,'Tipo de geração inválido.');
    const multipart=input.kind==='transcription';
    const response=await metered(owner,c,url,{method:'POST',headers:multipart?{}:{'Content-Type':'application/json'},body:multipart?body:JSON.stringify(body),signal:AbortSignal.timeout(180000)},input.requestId);
    return response.json();
  }
  return {status,save,providers,relay,remove:(owner,revision)=>{store.removeAiCredential(owner,revision);return status(owner);}};
}
