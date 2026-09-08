import test from 'node:test';
import assert from 'node:assert/strict';
import {createContentInstagramInsights} from '../content-instagram-insights.mjs';

function fixture(extra={}){
  let at=Date.parse('2026-10-03T12:00:00Z');const scope={ownerId:'owner',brandId:'brand',profileId:'profile'},binding={...scope,externalProfileId:'123',provider:'instagram_login',connectionId:'connection',credentialRevision:'1'},receipt={id:'receipt',...scope,externalProfileId:'123',attemptId:'attempt',contentRevisionId:'revision',mediaId:'999',permalink:'https://www.instagram.com/p/EXAMPLE/',publishedAt:'2026-10-01T12:00:00.000Z',verifiedAt:'2026-10-01T12:00:01.000Z',evidence:{provider:'instagram_login',apiVersion:'v99.0',ownerVerified:true,method:'GET',capabilitiesId:'cap'}};
  const context={...binding,status:'connected',accountType:'BUSINESS',token:'PRIVATE_FIXTURE_TOKEN',expiresAt:at+864e5,grants:Object.fromEntries(['instagram_business_basic','instagram_business_manage_insights'].map(g=>[g,{status:'granted',expiresAt:at+864e5}])),capabilities:{...binding,id:'cap',apiVersion:'v99.0',observedAt:at-1,validUntil:at+864e5,operations:{insights:{status:'supported',evidenceId:'profile-insights'}}}},calls=[];
  let data={data:[{id:'999/insights/reach/lifetime',name:'reach',period:'lifetime',values:[{value:125}]},{id:'999/insights/saved/lifetime',name:'saved',period:'lifetime',values:[{value:0}]}]};
  const options={apiVersion:'v99.0',enabled:true,now:()=>at,resolveContext:async()=>structuredClone(context),resolveReceipt:async()=>({receipt:structuredClone(receipt),format:'image'}),evidence:{id:'insights-contract',apiVersion:'v99.0',verifiedAt:at-1,validUntil:at+864e5,metrics:{reach:{unit:'accounts',organicOnly:true,formats:['image','carousel'],evidenceId:'reach-evidence'},saved:{unit:'interactions',organicOnly:true,formats:['image','carousel'],evidenceId:'saved-evidence'}}},transport:async(url,init)=>{calls.push({url:String(url),...init});return Response.json(url.pathname.endsWith('/insights')?data:{id:'999',owner:{id:'123'},timestamp:receipt.publishedAt});},...extra};
  return {scope,receipt,context,calls,options,collector:createContentInstagramInsights(options),input:{receipt,period:{start:receipt.publishedAt,end:'2026-10-02T12:00:00.000Z'},windowSeconds:86400},setData:v=>data=v,advance:n=>at+=n};
}

test('lifetime media insights retain actual observation time and never impersonate a historical window',async()=>{
  const f=fixture(),r=await f.collector.collect(f.scope,f.input);assert.equal(r.metrics.reach.value,125);assert.equal(r.metrics.saved.value,0);assert.equal(r.windowKind,'observed_cumulative');assert.equal(r.comparisonEligible,false);assert.equal(r.observationPeriod.end,'2026-10-03T12:00:00.000Z');assert.equal(r.period.end,'2026-10-02T12:00:00.000Z');
  assert.equal(f.calls[1].url,'https://graph.instagram.com/v99.0/999/insights?metric=reach%2Csaved');assert.equal(f.calls[1].method,'GET');assert.equal(f.calls[1].headers.Authorization,'Bearer PRIVATE_FIXTURE_TOKEN');assert.doesNotMatch(f.calls[1].url,/PRIVATE|since|until/);
});

test('missing values are unavailable and revoked grants or missing evidence cause no provider reads',async()=>{
  const f=fixture();f.setData({data:[]});const result=await f.collector.collect(f.scope,f.input);assert.equal(result.metrics.reach.value,null);assert.equal(result.metrics.reach.reason,'INSIGHTS_NOT_RETURNED');
  for(const kind of ['disabled','grant','evidence','receipt']){const g=fixture();if(kind==='disabled')g.options.enabled=false;if(kind==='grant')g.context.grants.instagram_business_manage_insights.status='revoked';if(kind==='evidence')g.options.evidence.metrics.reach.organicOnly=false;if(kind==='receipt')g.options.resolveReceipt=async()=>null;await assert.rejects(createContentInstagramInsights(g.options).collect(g.scope,g.input));assert.equal(g.calls.length,0,kind);}
});

test('mismatched media, malformed metric IDs, non-lifetime data and token revocation discard results',async()=>{
  for(const response of [{data:[{id:'foreign/insights/reach/lifetime',name:'reach',period:'lifetime',values:[{value:3}]}]},{data:[{id:'999/insights/reach/day',name:'reach',period:'day',values:[{value:3}]}]},{data:[{id:'999/insights/reach/lifetime',name:'reach',period:'lifetime',values:[{value:-1}]}]},{data:[],paging:{next:'https://evil.test/?token=private'}}]){const f=fixture();f.setData(response);await assert.rejects(f.collector.collect(f.scope,f.input),e=>e.code==='INSIGHTS_RESPONSE_INVALID');}
  const f=fixture(),transport=f.options.transport;f.options.transport=async(...args)=>{const r=await transport(...args);f.context.status='disconnected';return r;};await assert.rejects(createContentInstagramInsights(f.options).collect(f.scope,f.input),e=>e.code==='INSIGHTS_CONNECTION_UNAVAILABLE');
  const g=fixture({transport:async()=>Response.json({id:'999',owner:{id:'666'},timestamp:'2026-10-01T12:00:00Z'})});await assert.rejects(g.collector.collect(g.scope,g.input),e=>e.code==='INSIGHTS_RECEIPT_MISMATCH');
});

test('provider errors remain sanitized and oversized responses cannot exhaust memory',async()=>{
  const f=fixture({transport:async()=>{throw Error('PRIVATE_FIXTURE_TOKEN');}});await assert.rejects(f.collector.collect(f.scope,f.input),e=>e.code==='INSIGHTS_PROVIDER_UNAVAILABLE'&&!e.message.includes('PRIVATE'));
  const g=fixture({transport:async()=>new Response('x'.repeat(66000))});await assert.rejects(g.collector.collect(g.scope,g.input),e=>e.code==='INSIGHTS_RESPONSE_INVALID');
});
