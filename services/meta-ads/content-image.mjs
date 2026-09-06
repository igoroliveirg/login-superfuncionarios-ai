import sharp from 'sharp';
import {AppError} from './meta.mjs';

function fail(status,code,message){const error=new AppError(status,message);error.code=code;error.retryable=false;return error;}
let active=0;

// libvips may expose only the default APNG image and omit metadata.pages.
// Walk length-delimited PNG chunks; never search compressed pixels for text.
function staticPng(bytes){
  let offset=8;
  while(offset<bytes.length){
    if(bytes.length-offset<12)throw fail(422,'invalid_image','A estrutura PNG está incompleta.');
    const length=bytes.readUInt32BE(offset),end=offset+12+length;
    if(end>bytes.length)throw fail(422,'invalid_image','A estrutura PNG está incompleta.');
    const type=bytes.toString('ascii',offset+4,offset+8);
    if(type==='acTL')throw fail(422,'animated_image_unsupported','Use uma imagem PNG estática ou JPEG.');
    if(type==='IEND')return;
    offset=end;
  }
  throw fail(422,'invalid_image','A estrutura PNG está incompleta.');
}

// Decode pixels, not only headers. Private originals are never fetched from URLs.
// Bound native decoder work independently of the Ads request path.
export async function decodeContentImage(bytes){
  if(!Buffer.isBuffer(bytes)||bytes.length>5*1024*1024)throw fail(413,'image_too_large','Use uma imagem de até 5 MB.');
  const png=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const jpeg=bytes[0]===255&&bytes[1]===216;
  if(!png&&!jpeg)throw fail(415,'unsupported_image','Use uma imagem PNG ou JPEG.');
  if(png)staticPng(bytes);
  if(active>=2)throw fail(503,'image_decoder_busy','Há imagens sendo processadas. Tente novamente em instantes.');
  active++;
  try{
    const pipeline=sharp(bytes,{failOn:'warning',limitInputPixels:16000000,sequentialRead:true});
    const meta=await pipeline.metadata();
    if(!['png','jpeg'].includes(meta.format)||(meta.pages||1)!==1||meta.width<100||meta.height<100||meta.width>4096||meta.height>4096)throw new Error('invalid dimensions');
    await pipeline.timeout({seconds:5}).raw().toBuffer();
    return {mime:`image/${meta.format}`,width:meta.width,height:meta.height};
  }catch{throw fail(422,'invalid_image','A imagem está incompleta, inválida ou fora dos limites permitidos.');}
  finally{active--;}
}
