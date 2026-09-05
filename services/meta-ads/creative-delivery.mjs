// Video metrics are play events, not unique people or a causal retention diagnosis.
export const videoFields=['video_play_actions','video_p25_watched_actions','video_p50_watched_actions','video_p75_watched_actions','video_p100_watched_actions','video_avg_time_watched_actions'];
function number(value){if(value==null||value==='')return null;const n=Number(value);return Number.isFinite(n)&&n>=0?n:null;}
function action(row,key){const values=row?.[key];if(!Array.isArray(values))return null;const matches=values.filter(v=>v.action_type==='video_view');return matches.length===1?number(matches[0].value):null;}
export function videoReport(rows){
  if(rows.length!==1)return {available:false,reason:'A Meta não disponibilizou métricas de vídeo para este anúncio no período.'};
  const row=rows[0],plays=action(row,'video_play_actions'),averageSeconds=action(row,'video_avg_time_watched_actions');
  const milestones=[25,50,75,100].map(percent=>{const count=action(row,`video_p${percent}_watched_actions`);return {percent,count,shareOfPlays:plays>0&&count!=null&&count<=plays?count/plays*100:null};});
  return {available:plays!=null||averageSeconds!=null||milestones.some(m=>m.count!=null),plays,averageSeconds,milestones,start:row.date_start||null,end:row.date_stop||null};
}
export function placementReport(rows){return rows.map(r=>({platform:r.publisher_platform||'Não informado',position:r.platform_position||'Não informado',spend:number(r.spend),impressions:number(r.impressions),clicks:number(r.clicks),start:r.date_start||null,end:r.date_stop||null}));}
