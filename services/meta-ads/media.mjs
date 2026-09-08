import {createHash} from 'node:crypto';
import {crc32} from 'node:zlib';
import {AppError} from './meta.mjs';

export const MAX_MEDIA_BYTES=5*1024*1024;
// Only raster bytes are accepted. SVG, URLs, HTML, animated PNG and arbitrary MIME claims are not.
// This is a container/size check, not an image decoder; the final visual review remains mandatory.
export function inspectMedia(bytes){
  if(!Buffer.isBuffer(bytes)||bytes.length<24||bytes.length>MAX_MEDIA_BYTES)throw new AppError(413,'Envie uma imagem PNG ou JPEG de até 5 MB.');
  let mime,width,height;
  if(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))){
    mime='image/png';let offset=8,seenHeader=false,seenData=false,ended=false;
    while(offset+12<=bytes.length){
      const length=bytes.readUInt32BE(offset),type=bytes.toString('ascii',offset+4,offset+8);
      if(length>MAX_MEDIA_BYTES||offset+12+length>bytes.length)throw new AppError(422,'O arquivo PNG está incompleto.');
      if(crc32(bytes.subarray(offset+4,offset+8+length))!==bytes.readUInt32BE(offset+8+length))throw new AppError(422,'O arquivo PNG está corrompido.');
      if(!seenHeader&&type!=='IHDR')throw new AppError(422,'Cabeçalho PNG inválido.');
      if(type==='IHDR'){
        if(seenHeader||length!==13)throw new AppError(422,'Cabeçalho PNG inválido.');
        seenHeader=true;width=bytes.readUInt32BE(offset+8);height=bytes.readUInt32BE(offset+12);
      }
      if(type==='acTL')throw new AppError(422,'Use uma imagem estática, sem animação.');
      if(type==='IDAT')seenData=true;
      offset+=length+12;
      if(type==='IEND'){if(length||offset!==bytes.length)throw new AppError(422,'O arquivo PNG contém dados adicionais.');ended=true;break;}
    }
    if(!seenHeader||!seenData||!ended)throw new AppError(422,'O arquivo PNG está incompleto.');
  }else if(bytes[0]===255&&bytes[1]===216){
    mime='image/jpeg';let offset=2,scan=false;
    while(offset+4<=bytes.length){
      if(bytes[offset++]!==255)throw new AppError(422,'Estrutura JPEG inválida.');
      while(bytes[offset]===255)offset++;
      const marker=bytes[offset++];
      if(marker===218){scan=true;break;}
      const length=bytes.readUInt16BE(offset);
      if(length<2||offset+length>bytes.length)throw new AppError(422,'O arquivo JPEG está incompleto.');
      if([192,193,194].includes(marker)){
        if(length<8||width)throw new AppError(422,'Cabeçalho JPEG inválido.');
        height=bytes.readUInt16BE(offset+3);width=bytes.readUInt16BE(offset+5);
      }
      offset+=length;
    }
    if(!scan||bytes.at(-2)!==255||bytes.at(-1)!==217)throw new AppError(422,'O arquivo JPEG está incompleto.');
  }else throw new AppError(415,'Use PNG ou JPEG. Outros tipos de arquivo não são aceitos.');
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<100||height<100||width>4096||height>4096||width*height>16000000)throw new AppError(422,'A imagem precisa ter entre 100 e 4.096 pixels por lado, até 16 megapixels.');
  return {mime,width,height,size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
}
