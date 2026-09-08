const AUTHORIZE='https://www.instagram.com/oauth/authorize';
const TOKEN='https://api.instagram.com/oauth/access_token';
const LONG_LIVED='https://graph.instagram.com/access_token';
const MAX_RESPONSE_BYTES=64*1024;

export class InstagramOAuthError extends Error{
  constructor(code,message){super(message);this.name='InstagramOAuthError';this.code=code;this.status=503;this.retryable=false;}
}
function fail(code,message){throw new InstagramOAuthError(code,message);}
function httpsUrl(value,label){try{const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password||url.port||url.hash||!url.hostname)throw Error();return url;}catch{fail('INSTAGRAM_OAUTH_CONFIGURATION',`${label} precisa ser HTTPS válido.`);}}
function evidence(value){
  if(!value||typeof value!=='object'||typeof value.id!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(value.id)||typeof value.apiVersion!=='string'||!/^v\d{1,3}\.0$/.test(value.apiVersion)||!Number.isSafeInteger(value.observedAt)||!Number.isSafeInteger(value.validUntil)||value.observedAt>=value.validUntil)fail('INSTAGRAM_OAUTH_CONFIGURATION','A evidência do protocolo Instagram Login está incompleta.');
  httpsUrl(value.source,'A fonte da evidência');return {id:value.id,apiVersion:value.apiVersion,source:value.source,observedAt:value.observedAt,validUntil:value.validUntil,publicationVerified:value.publicationVerified===true,insightsVerified:value.insightsVerified===true};
}
function responseJson(response){
  return (async()=>{
    if(!response?.ok)fail('INSTAGRAM_OAUTH_PROVIDER','O Instagram não confirmou a operação OAuth.');
    const reader=response.body?.getReader();if(!reader)fail('INSTAGRAM_OAUTH_PROVIDER','O Instagram não retornou uma resposta válida.');
    const chunks=[];let size=0;
    try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_RESPONSE_BYTES)fail('INSTAGRAM_OAUTH_PROVIDER','O Instagram retornou uma resposta acima do limite.');chunks.push(value);}}catch(error){if(error instanceof InstagramOAuthError)throw error;fail('INSTAGRAM_OAUTH_PROVIDER','Não foi possível ler a resposta do Instagram.');}finally{await reader.cancel().catch(()=>{});}
    try{const value=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!value||typeof value!=='object'||Array.isArray(value))throw Error();return value;}catch{fail('INSTAGRAM_OAUTH_PROVIDER','O Instagram retornou uma resposta inválida.');}
  })();
}
function token(value){if(typeof value!=='string'||!/^[A-Za-z0-9._~+\/=-]{8,8192}$/.test(value))fail('INSTAGRAM_OAUTH_PROVIDER','O Instagram não confirmou uma credencial válida.');return value;}
function clock(value){try{if(typeof value==='function')value=value();}catch{fail('INSTAGRAM_OAUTH_PROVIDER','Não foi possível confirmar o horário da resposta Instagram.');}if(!Number.isSafeInteger(value)||value<0)fail('INSTAGRAM_OAUTH_PROVIDER','Não foi possível confirmar o horário da resposta Instagram.');return value;}
function scopes(value){
  const allowed=new Set(['instagram_business_basic','instagram_business_content_publish','instagram_business_manage_insights']);
  if(!Array.isArray(value)||!value.length||value.length>allowed.size||new Set(value).size!==value.length||value.some(scope=>!allowed.has(scope)))fail('INSTAGRAM_OAUTH_CONFIGURATION','Os escopos de Instagram Login são inválidos.');
  if(!value.includes('instagram_business_basic'))fail('INSTAGRAM_OAUTH_CONFIGURATION','Instagram Login exige instagram_business_basic para identificar o perfil.');return [...value];
}
async function call(transport,url,options){
  if(typeof transport!=='function')fail('INSTAGRAM_OAUTH_PROVIDER','O transporte OAuth não está disponível.');
  let response;try{response=await transport(url,{...options,redirect:'error',signal:AbortSignal.timeout(20_000)});}catch{fail('INSTAGRAM_OAUTH_PROVIDER','O Instagram não concluiu a operação OAuth.');}return responseJson(response);
}

// This produces the `instagram_login` provider consumed by createContentSocial.
// It never registers a provider when disabled: capability evidence remains a
// deployment gate, not a claim that the app has been reviewed or activated.
export function createInstagramLoginOAuth(config={}){
  if(config?.enabled!==true)return null;
  if(!config||typeof config!=='object'||Array.isArray(config)||typeof config.appId!=='string'||!/^\d{5,30}$/.test(config.appId)||typeof config.appSecret!=='string'||!/^[A-Za-z0-9._~-]{16,500}$/.test(config.appSecret))fail('INSTAGRAM_OAUTH_CONFIGURATION','Configure appId e appSecret do Instagram Login no servidor.');
  const callback=httpsUrl(config.callbackUrl,'O callback OAuth'),registeredEvidence=evidence(config.evidence),requestedScopes=scopes(config.scopes||['instagram_business_basic']);
  return {
    evidence:registeredEvidence,
    authorizationUrl({state}){
      if(typeof state!=='string'||!/^[A-Za-z0-9_-]{16,256}$/.test(state))fail('INSTAGRAM_OAUTH_PROVIDER','O estado OAuth é inválido.');
      const url=new URL(AUTHORIZE);url.searchParams.set('client_id',config.appId);url.searchParams.set('redirect_uri',callback.href);url.searchParams.set('response_type','code');url.searchParams.set('scope',requestedScopes.join(','));url.searchParams.set('state',state);return url.href;
    },
    async exchange({code,transport,now}){
      const at=clock(now);if(typeof code!=='string'||!/^[A-Za-z0-9._~-]{8,8192}$/.test(code))fail('INSTAGRAM_OAUTH_PROVIDER','O código OAuth do Instagram é inválido.');
      const body=new URLSearchParams({client_id:config.appId,client_secret:config.appSecret,grant_type:'authorization_code',redirect_uri:callback.href,code}).toString();
      let short;try{short=await call(transport,TOKEN,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','Accept':'application/json'},body});}catch(error){console.warn('Instagram OAuth exchange failed',{stage:'short-exchange',code:error?.code||'unknown'});throw error;}
      let shortToken;try{shortToken=token(short.access_token);}catch(error){console.warn('Instagram OAuth exchange failed',{stage:'short-token',code:error?.code||'unknown'});throw error;}const userId=short.user_id;if(!(typeof userId==='string'&&/^\d{1,30}$/.test(userId))&&!(typeof userId==='number'&&Number.isInteger(userId)&&userId>0)){console.warn('Instagram OAuth exchange failed',{stage:'short-user',code:'INSTAGRAM_OAUTH_PROVIDER'});fail('INSTAGRAM_OAUTH_PROVIDER','O Instagram não confirmou o usuário autenticado.');}
      const longUrl=new URL(LONG_LIVED);longUrl.searchParams.set('grant_type','ig_exchange_token');longUrl.searchParams.set('client_secret',config.appSecret);longUrl.searchParams.set('access_token',shortToken);
      let long;try{long=await call(transport,longUrl.href,{method:'GET',headers:{Accept:'application/json'}});}catch(error){console.warn('Instagram OAuth exchange failed',{stage:'long-exchange',code:error?.code||'unknown'});throw error;}const expiresIn=long.expires_in;
      if(!Number.isSafeInteger(expiresIn)||expiresIn<60||expiresIn>90*24*60*60){console.warn('Instagram OAuth exchange failed',{stage:'long-expiry',code:'INSTAGRAM_OAUTH_PROVIDER'});fail('INSTAGRAM_OAUTH_PROVIDER','O Instagram não confirmou a validade da credencial.');}
      let longToken;try{longToken=token(long.access_token);}catch(error){console.warn('Instagram OAuth exchange failed',{stage:'long-token',code:error?.code||'unknown'});throw error;}return {token:longToken,expiresAt:at+expiresIn*1000};
    },
    async inspect({token:accessToken,expiresAt,transport,now}){
      const at=clock(now),credential=token(accessToken),credentialExpiresAt=clock(expiresAt);if(credentialExpiresAt<=at)fail('INSTAGRAM_OAUTH_PROVIDER','A credencial Instagram já expirou.');const profileUrl=new URL(`https://graph.instagram.com/${registeredEvidence.apiVersion}/me`);profileUrl.searchParams.set('fields','id,username,account_type');
      const headers={Authorization:`Bearer ${credential}`,Accept:'application/json'};let profile;try{profile=await call(transport,profileUrl.href,{method:'GET',headers});}catch(error){console.warn('Instagram OAuth inspection failed',{stage:'profile-request',code:error?.code||'unknown'});throw error;}
      const accountType=profile.account_type==='BUSINESS'?'BUSINESS':['CREATOR','MEDIA_CREATOR'].includes(profile.account_type)?'CREATOR':null;if(!/^\d{1,30}$/.test(String(profile.id||''))||typeof profile.username!=='string'||!/^[A-Za-z0-9._]{1,30}$/.test(profile.username)||!accountType){console.warn('Instagram OAuth inspection failed',{stage:'profile-validation',code:'INSTAGRAM_OAUTH_PROVIDER'});fail('INSTAGRAM_OAUTH_PROVIDER','O Instagram não confirmou um perfil profissional elegível.');}
      // Instagram Login confirms the requested scope set through its all-or-nothing
      // consent screen. Unlike Facebook Login, graph.instagram.com does not expose
      // GET /me/permissions for this token type. These grants record consent only;
      // server-side capability evidence still gates every publishing/insights action.
      const grantExpiresAt=Math.min(credentialExpiresAt,registeredEvidence.validUntil),grants=Object.fromEntries(requestedScopes.map(name=>[name,{status:'granted',expiresAt:grantExpiresAt}]));
      const externalProfileId=String(profile.id);let capabilities;
      if(config.resolveCapabilities!==undefined){
        if(typeof config.resolveCapabilities!=='function')fail('INSTAGRAM_OAUTH_CONFIGURATION','O verificador de capacidades precisa ser uma função de servidor.');
        try{capabilities=await config.resolveCapabilities({externalProfileId,accountType,grants:structuredClone(grants),apiVersion:registeredEvidence.apiVersion,expiresAt:credentialExpiresAt});}catch{fail('INSTAGRAM_OAUTH_CAPABILITIES','Não foi possível verificar as capacidades deste perfil.');}
      }
      return {externalProfileId,handle:profile.username,accountType,grants,capabilities};
    }
  };
}
