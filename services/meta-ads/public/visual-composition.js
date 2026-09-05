export const formats={square:[1080,1080],portrait:[1080,1350],story:[1080,1920]};
export function validateComposition(value){
  if(!value||!Object.hasOwn(formats,value.format)||!/^[a-f0-9]{32}$/.test(value.sourceId||'')||!['contain','cover'].includes(value.fit))throw Error('Formato ou imagem de origem inválidos.');
  const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
  const color=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
  if(!color(value.background)||!finite(value.imageX,0,1)||!finite(value.imageY,0,1)||!finite(value.zoom,1,3)||!Array.isArray(value.layers)||value.layers.length>8)throw Error('Composição inválida.');
  const layers=value.layers.map(l=>{
    if(typeof l.text!=='string'||l.text.length>600||!finite(l.x,0,.95)||!finite(l.y,0,.95)||!finite(l.width,.1,1)||!finite(l.size,12,120)||!color(l.color)||!['left','center','right'].includes(l.align))throw Error('Confira as camadas de texto.');
    return {text:l.text,x:l.x,y:l.y,width:l.width,size:l.size,color:l.color,align:l.align};
  });
  return {version:1,sourceId:value.sourceId,format:value.format,fit:value.fit,background:value.background,imageX:value.imageX,imageY:value.imageY,zoom:value.zoom,layers};
}
export function drawComposition(canvas,image,value){
  const c=validateComposition(value),[w,h]=formats[c.format];canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});ctx.fillStyle=c.background;ctx.fillRect(0,0,w,h);
  const scale=(c.fit==='cover'?Math.max(w/image.width,h/image.height):Math.min(w/image.width,h/image.height))*c.zoom,iw=image.width*scale,ih=image.height*scale;
  ctx.drawImage(image,(w-iw)*c.imageX,(h-ih)*c.imageY,iw,ih);
  const warnings=[];
  c.layers.forEach((l,index)=>{
    ctx.font=`600 ${l.size}px Arial`;ctx.fillStyle=l.color;ctx.textAlign=l.align;ctx.textBaseline='top';const max=l.width*w,x=l.x*w+(l.align==='center'?max/2:l.align==='right'?max:0);let y=l.y*h;
    const lines=[];for(const paragraph of l.text.split('\n')){let line='';for(const word of paragraph.split(/\s+/)){if(line&&ctx.measureText(line+' '+word).width>max){lines.push(line);line=word;}else line+=(line?' ':'')+word;}lines.push(line);}
    for(const line of lines){if(ctx.measureText(line).width>max)warnings.push(`Camada ${index+1}: uma palavra ultrapassa a largura.`);ctx.fillText(line,x,y);y+=l.size*1.25;}
    if(y>h||l.x+l.width>1)warnings.push(`Camada ${index+1}: texto pode sair da imagem.`);
  });return [...new Set(warnings)];
}
