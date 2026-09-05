// Current targeting configuration, not demographic delivery or historical targeting.
export function audienceReport(adset){
  const t=adset.targeting;
  if(!t||typeof t!=='object'||Array.isArray(t)||!Object.keys(t).length)return {available:false,adsetId:adset.id,name:adset.name||null};
  const names=items=>Array.isArray(items)?items.map(x=>typeof x==='object'&&x?x.name||x.id||x.key: x).filter(x=>typeof x==='string'||typeof x==='number').join(', '):'';
  const locations=geo=>geo&&typeof geo==='object'?Object.entries(geo).map(([key,value])=>`${({countries:'Países',regions:'Regiões',cities:'Cidades',zips:'CEPs',location_types:'Tipos de localização',custom_locations:'Locais personalizados'})[key]||key}: ${names(value)||JSON.stringify(value)}`).join(' · '):'';
  const fields=[
    ['Idade mínima',t.age_min],['Idade máxima',t.age_max],
    ['Gêneros',Array.isArray(t.genders)?t.genders.map(g=>({1:'Homens',2:'Mulheres'})[g]||`Código ${g}`).join(', '):null],
    ['Localizações incluídas',locations(t.geo_locations)],['Localizações excluídas',locations(t.excluded_geo_locations)],
    ['Públicos personalizados incluídos',names(t.custom_audiences)],['Públicos personalizados excluídos',names(t.excluded_custom_audiences)],
    ['Idiomas (códigos Meta)',names(t.locales)],['Plataformas configuradas',names(t.publisher_platforms)]
  ].filter(([,v])=>v!=null&&v!=='').map(([label,value])=>({label,value:String(value)}));
  const ruleLabels={interests:'Interesses',behaviors:'Comportamentos',work_positions:'Cargos',industries:'Setores',education_schools:'Instituições de ensino'};
  const rules=group=>Object.entries(group||{}).map(([key,value])=>`${ruleLabels[key]||key}: ${names(value)||JSON.stringify(value)}`).join(' · ');
  for(const [key,label] of Object.entries(ruleLabels))if(t[key])fields.push({label,value:names(t[key])||JSON.stringify(t[key])});
  if(Array.isArray(t.flexible_spec))t.flexible_spec.forEach((group,i)=>fields.push({label:`Regras detalhadas — grupo ${i+1}`,value:rules(group)}));
  if(t.exclusions)fields.push({label:'Exclusões detalhadas',value:rules(t.exclusions)});
  return {available:true,adsetId:adset.id,name:adset.name||null,fields,configuration:t};
}
