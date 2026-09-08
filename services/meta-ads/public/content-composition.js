import {validateComposition,drawComposition} from './visual-composition.js';
export const contentFormats={square:[1080,1080],portrait:[1080,1350]};
const RENDER_ID='00000000000000000000000000000000';
export function validateContentComposition(value){
  if(!value||!Object.hasOwn(contentFormats,value.format)||typeof value.sourceId!=='string'||!/^[-a-zA-Z0-9_.:]{1,128}$/.test(value.sourceId))throw Error('Composição de conteúdo inválida.');
  if(Object.keys(value).some(key=>!['version','sourceId','format','fit','background','imageX','imageY','zoom','layers'].includes(key)))throw Error('A composição contém campos não permitidos.');
  return {...validateComposition({...value,sourceId:RENDER_ID}),sourceId:value.sourceId};
}
export function drawContentComposition(canvas,image,value){
  const validated=validateContentComposition(value);
  return drawComposition(canvas,image,{...validated,sourceId:RENDER_ID});
}
