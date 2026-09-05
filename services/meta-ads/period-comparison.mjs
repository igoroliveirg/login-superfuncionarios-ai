import {commercialWindow} from './crm-source.mjs';
import {measurement} from './workspace.mjs';
const day=86400000;
const shift=(date,n)=>new Date(Date.parse(date+'T00:00:00Z')+n*day).toISOString().slice(0,10);
export function comparisonWindows(period,timeZone,now=new Date()){
  const current=commercialWindow(period,timeZone,now);
  const days=Math.round((Date.parse(current.endExclusive)-Date.parse(current.start))/day);
  return {days,timeZone,current:{since:current.start,until:shift(current.endExclusive,-1)},previous:{since:shift(current.start,-days),until:shift(current.start,-1)}};
}
export function compareSnapshots(current,previous,goal){
  const present=v=>Number.isFinite(v)?v:null;
  const values=s=>s?{spend:present(s.spend),results:present(measurement(s,goal).result),cost:present(measurement(s,goal).cost),clicks:present(s.clicks),impressions:present(s.impressions)}:{};
  const a=values(current),b=values(previous);
  return ['spend','results','cost','clicks','impressions'].map(metric=>({metric,current:a[metric]??null,previous:b[metric]??null,change:a[metric]!=null&&b[metric]!=null?a[metric]-b[metric]:null,percent:a[metric]!=null&&b[metric]>0?(a[metric]-b[metric])/b[metric]*100:null}));
}
