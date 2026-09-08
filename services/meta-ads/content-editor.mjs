import {AppError} from './meta.mjs';
import {validateContentComposition,contentFormats} from './public/content-composition.js';

function fail(status,code,message){const error=new AppError(status,message);error.code=code;error.retryable=false;throw error;}
function closed(value,keys){if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(key=>!keys.includes(key)))fail(400,'invalid_payload','Dados do conteúdo inválidos.');}

// Private raster exports are immutable assets. A revision pins their server-side
// hashes together with the original and the composition used by the browser.
// This validates an editable draft; it never grants publishing approval.
export function createContentEditor({content,assets}){
  return {async save(owner,input,options={}){
    if(!content||!assets)fail(503,'editor_unavailable','O editor não está configurado neste ambiente.');
    closed(input,['kind','brandId','contentId','expectedRevision','requestId','payload']);
    content.read(owner,{kind:'brand',id:input.brandId});
    const payload=input.payload;
    closed(payload,['briefId','format','caption','orderedParts','sourceIds','workflow','channel','variantOf']);
    if(!['image','carousel'].includes(payload.format)||!Array.isArray(payload.orderedParts)||(payload.format==='image'?payload.orderedParts.length!==1:payload.orderedParts.length<2||payload.orderedParts.length>20))fail(422,'invalid_format','Use uma imagem ou um carrossel de 2 a 20 partes. A publicação depende dos limites do perfil.');
    const parts=[];
    for(const part of payload.orderedParts){
      closed(part,['assetId','sourceAssetId','composition']);
      const asset=await assets.read(owner,{brandId:input.brandId,id:part.assetId});
      const source=await assets.read(owner,{brandId:input.brandId,id:part.sourceAssetId});
      let composition;try{composition=validateContentComposition(part.composition);}catch{fail(422,'invalid_composition','Confira a composição da imagem.');}
      if(composition.sourceId!==source.id)fail(422,'invalid_composition','A composição deve usar a imagem de origem selecionada.');
      const [width,height]=contentFormats[composition.format];
      if(asset.width!==width||asset.height!==height)fail(422,'invalid_export','Exporte a imagem no tamanho do editor antes de salvar.');
      parts.push({assetId:asset.id,sourceAssetId:source.id,sha256:asset.sha256,sourceSha256:source.sha256,mime:asset.mime,width,height,publicable:asset.publicable&&source.publicable,composition});
    }
    if(new Set(parts.map(part=>`${part.width}x${part.height}`)).size!==1)fail(422,'mixed_dimensions','Use o mesmo formato em todas as partes do carrossel.');
    await options.assertMember?.(owner);
    return content.save(owner,{...input,payload:{...payload,orderedParts:parts}},options);
  }};
}
