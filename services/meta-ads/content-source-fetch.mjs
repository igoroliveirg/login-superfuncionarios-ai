import {request as httpsRequest} from 'node:https';
import {isIP} from 'node:net';
import {AppError} from './meta.mjs';

const MAX_REDIRECTS=4;
const DEFAULT_MAX_BYTES=1024*1024;
const DEFAULT_TIMEOUT_MS=12_000;
const TEXT_MIME=new Set(['text/plain','text/markdown','text/csv','text/html']);

function fail(status,code,message){const error=new AppError(status,message);error.code=code;error.retryable=false;throw error;}
function safeUrl(value){
  try{
    const url=new URL(value);
    if(url.protocol!=='https:'||url.username||url.password||(url.port&&url.port!=='443')||!url.hostname)throw Error('unsafe');
    return url;
  }catch{fail(422,'unsafe_link','O link deve usar HTTPS público, sem credenciais ou porta alternativa.');}
}
function ipv4Private(value){
  const parts=value.split('.').map(Number);if(parts.length!==4||parts.some(part=>!Number.isInteger(part)||part<0||part>255))return true;
  const [a,b]=parts;
  return a===0||a===10||a===127||a>=224||(a===100&&b>=64&&b<=127)||(a===169&&b===254)||(a===172&&b>=16&&b<=31)||(a===192&&(b===0||b===168||b===2))||(a===198&&(b===18||b===19||b===51))||(a===203&&b===0);
}
function publicAddress(value){
  if(typeof value!=='string'||!isIP(value))return false;
  if(isIP(value)===4)return !ipv4Private(value);
  const address=value.toLowerCase();
  // Do not try to accept IPv4-compatible, IPv4-mapped or tunnel forms. A
  // narrow native-global allowlist avoids equivalent hexadecimal spellings of
  // loopback/private IPv4 addresses such as ::ffff:7f00:1.
  const first=Number.parseInt(address.split(':',1)[0],16);
  if(!Number.isInteger(first)||first<0x2000||first>0x3fff)return false;
  return !/^2001:0{1,3}:/.test(address)&&!address.startsWith('2001:db8:')&&!address.startsWith('2002:');
}
async function resolvePublic(hostname,resolveHost){
  if(isIP(hostname)){
    if(!publicAddress(hostname))fail(422,'unsafe_link','O link aponta para um endereço de rede não público.');
    return [hostname];
  }
  let timeout,addresses;
  try{addresses=await Promise.race([resolveHost(hostname),new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error('dns_timeout')),5_000);})]);}catch{fail(503,'source_fetch_unavailable','Não foi possível resolver o host público do link.');}finally{clearTimeout(timeout);}
  const normalized=Array.isArray(addresses)?addresses.map(address=>typeof address==='string'?address:address?.address):[];
  if(!normalized.length||normalized.length>16||normalized.some(address=>!publicAddress(address)))fail(422,'unsafe_link','O host do link não resolve somente para endereços públicos.');
  return [...new Set(normalized)];
}
function mime(headers,value){
  const raw=value||headers?.['content-type']||headers?.get?.('content-type')||'';
  return String(raw).split(';',1)[0].trim().toLowerCase();
}
function extractHtml(value){
  return value.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/\s+/g,' ').trim();
}
function asText(bytes,contentType){
  let decoded;
  try{decoded=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{fail(422,'source_extraction_failed','O link não retornou texto UTF-8 revisável.');}
  const text=contentType==='text/html'?extractHtml(decoded):decoded.trim();
  if(!text)fail(422,'source_extraction_failed','O link não retornou texto revisável.');
  return text;
}
function defaultRequest({url,addresses,maxBytes,timeoutMs}){
  return new Promise((resolve,reject)=>{
    const target=new URL(url),request=httpsRequest(target,{method:'GET',headers:{Accept:'text/plain, text/markdown, text/csv, text/html;q=0.9','User-Agent':'SuperFuncionariosContentSource/1.0'},timeout:timeoutMs,lookup:(_host,options,callback)=>{const results=addresses.map(address=>({address,family:isIP(address)}));return options?.all?callback(null,results):callback(null,results[0].address,results[0].family);}},response=>{
      response.once('error',reject);const declared=Number(response.headers['content-length']);if(Number.isFinite(declared)&&declared>maxBytes){response.destroy(Object.assign(new Error('source_too_large'),{code:'source_too_large'}));return;}
      const chunks=[];let size=0;
      response.on('data',chunk=>{size+=chunk.length;if(size>maxBytes){response.destroy(Object.assign(new Error('source_too_large'),{code:'source_too_large'}));return;}chunks.push(chunk);});
      response.on('end',()=>resolve({status:response.statusCode||0,location:response.headers.location,headers:response.headers,mime:mime(response.headers),bytes:Buffer.concat(chunks),url:target.href}));
      response.on('error',reject);
    });
    request.once('timeout',()=>request.destroy(Object.assign(new Error('timeout'),{code:'ETIMEDOUT'})));
    request.once('error',reject);request.end();
  });
}

// The injected request seam lets the caller supply a network adapter. It is always
// given already-resolved public addresses; redirects are re-resolved before reuse.
export async function fetchContentSource({url,resolveHost,request=defaultRequest,maxBytes=DEFAULT_MAX_BYTES,timeoutMs=DEFAULT_TIMEOUT_MS,maxRedirects=MAX_REDIRECTS}={}){
  if(typeof resolveHost!=='function'||typeof request!=='function')fail(503,'source_fetch_unavailable','A extração segura de links não está configurada.');
  if(!Number.isSafeInteger(maxBytes)||maxBytes<1||maxBytes>DEFAULT_MAX_BYTES||!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>60_000||!Number.isSafeInteger(maxRedirects)||maxRedirects<0||maxRedirects>MAX_REDIRECTS)fail(400,'invalid_source_fetch','Limites de extração inválidos.');
  let current=safeUrl(url);
  for(let redirect=0;redirect<=maxRedirects;redirect++){
    const addresses=await resolvePublic(current.hostname,resolveHost);
    let response;
    try{response=await request({url:current.href,addresses,maxBytes,timeoutMs});}catch(error){
      if(error?.code==='source_too_large')fail(413,'source_too_large','O link excede o limite de 1 MB.');
      fail(503,'source_fetch_unavailable','Não foi possível obter o link com segurança.');
    }
    const status=Number(response?.status);
    if([301,302,303,307,308].includes(status)){
      if(redirect===maxRedirects||typeof response.location!=='string')fail(422,'unsafe_link','O link redirecionou além do limite seguro.');
      try{current=new URL(response.location,current);}catch{fail(422,'unsafe_link','O redirecionamento do link é inválido.');}
      current=safeUrl(current.href);continue;
    }
    if(status<200||status>299)fail(502,'source_fetch_failed','O link não respondeu com conteúdo disponível.');
    const contentType=mime(response?.headers,response?.mime);
    if(!TEXT_MIME.has(contentType))fail(422,'source_extraction_failed','O link não retornou um formato textual suportado.');
    const bytes=Buffer.isBuffer(response.bytes)?response.bytes:Buffer.from(response.bytes||[]);
    if(!bytes.length)fail(422,'source_extraction_failed','O link não retornou texto revisável.');
    if(bytes.length>maxBytes)fail(413,'source_too_large','O link excede o limite de 1 MB.');
    return {url:current.href,mime:'text/plain',bytes:Buffer.from(asText(bytes,contentType),'utf8'),text:asText(bytes,contentType)};
  }
  fail(422,'unsafe_link','O link redirecionou além do limite seguro.');
}
