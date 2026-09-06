import {AppError} from './meta.mjs';
import {createContentEditor} from './content-editor.mjs';

function fail(status,code,message,retryable=false){
  const error=new AppError(status,message);
  error.code=code;
  error.retryable=retryable;
  throw error;
}

function query(url,allowed){
  const value={};
  for(const [key,item] of url.searchParams){
    if(!allowed.includes(key)||Object.hasOwn(value,key))fail(400,'invalid_query','Consulta de conteúdo inválida.');
    value[key]=item;
  }
  return value;
}

export function createContentHttp(content,assets=null,{sources,publishing,assertMember=async()=>{}}={}){
  const editor=createContentEditor({content,assets});
  const requireContent=()=>{
    if(!content)fail(503,'content_unavailable','O espaço de conteúdo não está configurado neste ambiente.');
    return content;
  };
  return {
    async assetList(owner,url){
      requireContent();if(!assets)fail(503,'assets_unavailable','A biblioteca não está configurada neste ambiente.');
      return {assets:await assets.list(owner,query(url,['brandId']))};
    },
    async assetFile(owner,url){
      requireContent();if(!assets)fail(503,'assets_unavailable','A biblioteca não está configurada neste ambiente.');
      return assets.file(owner,query(url,['brandId','id']));
    },
    async assetUpload(owner,input,bytes,options={}){
      requireContent();if(!assets)fail(503,'assets_unavailable','A biblioteca não está configurada neste ambiente.');
      if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(key=>!['brandId','requestId','filename','source'].includes(key)))fail(400,'invalid_payload','Dados da imagem inválidos.');
      return assets.upload(owner,{...input,bytes},options);
    },
    workspace(owner,url){
      const service=requireContent();
      const input=query(url,['kind','brandId','contentId','limit']);
      if(input.limit!==undefined){
        if(!/^[1-9][0-9]{0,2}$/.test(input.limit))fail(400,'invalid_limit','Limite inválido.');
        input.limit=Number(input.limit);
      }
      if(input.kind==='brands')return {brands:service.list(owner,input)};
      if(input.kind==='briefs')return {briefs:service.list(owner,input)};
      if(input.kind==='items')return {items:service.list(owner,input)};
      if(input.kind==='brand-revisions')return {brandRevisions:service.list(owner,input)};
      return {records:service.list(owner,input)};
    },
    record(owner,url){
      const service=requireContent();
      return {record:service.read(owner,query(url,['kind','brandId','id']))};
    },
    async save(owner,input){
      const service=requireContent();
      if(!input||typeof input!=='object'||Array.isArray(input))fail(400,'invalid_payload','Requisição de conteúdo inválida.');
      if(['brief','revision'].includes(input.kind)&&Array.isArray(input.payload?.sourceIds)&&input.payload.sourceIds.length){
        if(!sources)fail(503,'sources_unavailable','As fontes deste conteúdo não podem ser conferidas neste ambiente.');
        for(const id of input.payload.sourceIds)await sources.read(owner,{brandId:input.brandId,id});
      }
      const existing=input.kind==='revision'?input.contentId!==undefined:input.id!==undefined;
      await assertMember(owner);
      const options={assertMember,...(publishing?{beforeCommit:({brandId,contentId})=>publishing.invalidateContent(owner,brandId,contentId,'PUBLISH_EDITORIAL_CHANGED')}:{})};
      return {status:existing?200:201,record:input.kind==='revision'?await editor.save(owner,input,options):service.save(owner,input)};
    }
  };
}
