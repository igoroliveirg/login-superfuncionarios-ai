import test from 'node:test';
import assert from 'node:assert/strict';
import {createMeta} from '../meta.mjs';
import {videoReport,placementReport} from '../creative-delivery.mjs';
import {audienceReport} from '../creative-audience.mjs';
import {randomBytes} from 'node:crypto';
import {createStore} from '../store.mjs';
import {createServer,BASE} from '../server.mjs';
const action=value=>[{action_type:'video_view',value:String(value)}];
test('audience preserves advanced grouping, exclusions and missing fields without inventing a broad audience',()=>{
  assert.equal(audienceReport({id:'1'}).available,false);assert.equal(audienceReport({targeting:{}}).available,false);
  const targeting={age_min:25,geo_locations:{countries:['BR']},excluded_geo_locations:{cities:[{key:'1',name:'Cidade'}]},custom_audiences:[{id:'20'}],flexible_spec:[{interests:[{id:'30'}]},{behaviors:[{id:'40'}]}],targeting_automation:{advantage_audience:1}};
  const result=audienceReport({id:'2',name:'Test',targeting});assert.deepEqual(result.configuration,targeting);assert.equal(result.fields.find(x=>x.label==='Gêneros'),undefined);assert.equal(result.fields.find(x=>x.label==='Públicos personalizados incluídos').value,'20');assert.match(result.fields.find(x=>x.label==='Localizações excluídas').value,/Cidade/);
});
test('audience reads only the linked owned adset and preserves healthy delivery if targeting fails',async()=>{
  let foreign=false,denied=false;const calls=[];
  const meta=createMeta({version:'v23.0',secret:'fixture'},async(url,options)=>{const u=new URL(url);calls.push(u);assert.equal(options.method,'GET');
    if(u.pathname.endsWith('/123'))return Response.json({id:'123',account_id:'1',adset_id:'456'});
    if(u.pathname.endsWith('/456')){assert.equal(u.searchParams.get('fields'),'id,account_id,name,targeting');if(denied)return Response.json({error:{code:100}},{status:400});return Response.json({id:'456',account_id:foreign?'2':'1',targeting:{age_min:25}});}
    return Response.json({data:[]});
  });
  let r=await meta.creativeDelivery('fixture','act_1','last_7d','123');assert.equal(r.audience.data.fields[0].value,'25');assert.equal(calls.length,4);
  foreign=true;r=await meta.creativeDelivery('fixture','act_1','last_7d','123');assert.equal(r.audience.status,'error');assert.equal(r.audience.data,undefined);assert.equal(r.placements.status,'ready');
  foreign=false;denied=true;r=await meta.creativeDelivery('fixture','act_1','last_7d','123');assert.equal(r.audience.status,'error');assert.equal(r.video.status,'ready');
});
test('video keeps missing distinct from zero and refuses invalid denominators',()=>{
  assert.equal(videoReport([]).available,false);
  const v=videoReport([{video_play_actions:action(100),video_p25_watched_actions:action(70),video_p50_watched_actions:action(0),video_p100_watched_actions:action(120)}]);
  assert.equal(v.milestones[0].shareOfPlays,70);assert.equal(v.milestones[1].count,0);assert.equal(v.milestones[2].count,null);assert.equal(v.milestones[3].shareOfPlays,null);
  assert.equal(videoReport([{video_play_actions:action(0),video_p25_watched_actions:action(0)}]).milestones[0].shareOfPlays,null);
  assert.equal(placementReport([{spend:'0',impressions:'bad'}])[0].spend,0);assert.equal(placementReport([{}])[0].clicks,null);
});
test('Meta adapter proves ownership before insights, preserves partial failures and uses read-only contracts',async()=>{
  const calls=[];let account='1';
  const meta=createMeta({version:'v23.0',secret:'fixture'},async(url,options)=>{
    const u=new URL(url);calls.push(u);assert.equal(options.method,'GET');
    if(u.pathname.endsWith('/123'))return Response.json({id:'123',account_id:account});
    if(u.searchParams.has('breakdowns')){assert.equal(u.searchParams.get('breakdowns'),'publisher_platform,platform_position');return Response.json({data:[{publisher_platform:'instagram',platform_position:'reels',spend:'10',impressions:'100'}]});}
    assert.ok(u.searchParams.get('fields').includes('video_p100_watched_actions'));assert.equal(u.searchParams.get('date_preset'),'last_7d');return Response.json({error:{code:100}},{status:400});
  });
  const r=await meta.creativeDelivery('fixture','act_1','last_7d','123');assert.equal(r.video.status,'error');assert.equal(r.placements.data[0].spend,10);
  calls.length=0;account='2';await assert.rejects(meta.creativeDelivery('fixture','act_1','last_7d','123'),e=>e.status===403);assert.equal(calls.length,1);
});
test('HTTP delivery requires selected account and discards results after connection change',async t=>{
  const owner='11111111-1111-4111-8111-111111111111',store=createStore(':memory:',randomBytes(32).toString('hex'));t.after(()=>store.close());store.save(owner,'1','fixture-token',Date.now()+60000);store.select(owner,'act_1');let revoke=false,calls=0;
  const config={origin:'http://127.0.0.1',supabaseUrl:'https://auth.example.test',anon:'fixture'};
  const server=createServer({config,store,meta:{creativeDelivery:async(token,account,period,id)=>{calls++;assert.equal(account,'act_1');assert.equal(id,'123');if(revoke)store.remove(owner);return {video:{status:'ready',data:{available:false}},placements:{status:'ready',data:[]}};}},fetcher:async()=>Response.json({id:owner,email:'a@example.test',email_confirmed_at:'2026-01-01'})});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());
  const url=`http://127.0.0.1:${server.address().port}${BASE}/api/creative-delivery?adId=123&account=`;const call=account=>fetch(url+account,{headers:{Authorization:'Bearer fixture'}});
  assert.equal((await call('act_2')).status,409);assert.equal(calls,0);assert.equal((await call('act_1')).status,200);revoke=true;assert.equal((await call('act_1')).status,409);
});
