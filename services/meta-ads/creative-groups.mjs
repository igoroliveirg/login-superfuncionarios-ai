// Never merge by thumbnail/text: only a provider creative ID establishes identity.
export function groupCreatives(rows){
  const groups=new Map();
  for(const row of rows){
    const key=JSON.stringify([row.creative?.id||'ad:'+row.id,row.measurement?.goal||null]);
    if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);
  }
  return [...groups.entries()].map(([id,ads])=>{
    const sum=read=>ads.every(a=>Number.isFinite(read(a)))?ads.reduce((n,a)=>n+read(a),0):null;
    const spend=sum(a=>a.spend),impressions=sum(a=>a.impressions),clicks=sum(a=>a.clicks),results=sum(a=>a.measurement?.result);
    const costUnit=ads[0].measurement?.costUnit||1;
    return {id,creativeId:ads[0].creative?.id||null,creative:ads[0].creative,
      name:ads[0].name,ads:ads.map(a=>({id:a.id,name:a.name,campaignId:a.campaignId,adsetId:a.adsetId,status:a.status})),
      spend,impressions,clicks,ctr:impressions>0&&clicks!=null?clicks/impressions*100:null,
      measurement:{goal:ads[0].measurement?.goal||null,label:ads[0].measurement?.label||'Resultado',result:results,cost:results>0&&spend!=null?spend/results*costUnit:null,costUnit},
      frequency:null,complete:spend!=null&&results!=null,
      limitation:'CTR e custo recalculados pelos totais. Frequência não somada: alcance pode se repetir entre anúncios. Resultados seguem atribuição da Meta, não pessoas únicas.'};
  }).sort((a,b)=>(b.spend??-1)-(a.spend??-1));
}
