import test from 'node:test';import assert from 'node:assert/strict';import {createMemberAuthorization} from '../member-authorization.mjs';
test('worker membership requires exact true from fixed RPC and fails closed',async()=>{
  const owner='11111111-1111-4111-8111-111111111111',token=role=>'x.'+Buffer.from(JSON.stringify({role,exp:Date.now()/1000+3600})).toString('base64url')+'.x',config={supabaseUrl:'https://auth.example.test',anon:'fixture',membershipToken:token('sf_meta_worker')};let response=true,calls=0;
  const check=createMemberAuthorization(config,async(url,options)=>{calls++;assert.equal(String(url),'https://auth.example.test/rest/v1/rpc/sf_meta_member_active');assert.equal(options.headers.Authorization,'Bearer '+config.membershipToken);assert.equal(options.redirect,'error');assert.deepEqual(JSON.parse(options.body),{p_owner:owner});return Response.json(response);});await check.assertActive(owner);
  for(const result of [false,null,{},[true],'true']){response=result;await assert.rejects(check.assertActive(owner),e=>e.status===403);}
  await assert.rejects(createMemberAuthorization({...config,membershipToken:''}).assertActive(owner),e=>e.status===503);
  await assert.rejects(createMemberAuthorization({...config,membershipToken:token('service_role')}).assertActive(owner),e=>e.status===503);
  await assert.rejects(createMemberAuthorization(config,async()=>{throw Error('secret transport failure');}).assertActive(owner),e=>e.status===503&&!e.message.includes('secret'));assert.equal(calls,6);
});
