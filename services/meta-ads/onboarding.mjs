import {inferredGoal} from './workspace.mjs';

export function onboarding({account,workspace,campaigns,aiConnected}){
  const counts=new Map();
  for(const campaign of campaigns||[]){
    const goal=inferredGoal(campaign.objective);
    if(goal)counts.set(goal,(counts.get(goal)||0)+1);
  }
  const objectives=[...counts].map(([goal,campaigns])=>({goal,campaigns})).sort((a,b)=>b.campaigns-a.campaigns||a.goal.localeCompare(b.goal));
  const value=workspace.value;
  return {account,workspace,objectives,
    suggestedGoal:objectives.length&&objectives[0].campaigns!==(objectives[1]?.campaigns)?objectives[0].goal:null,
    campaignsAvailable:campaigns!==null,
    ready:Boolean(value.goal&&value.targetCost!==null),
    businessReady:['name','offer','audience','destination'].every(key=>Boolean(value.business[key])),
    ai:{connected:aiConnected,billing:'user_openai'},
    explanation:'Sugestão baseada na quantidade de campanhas por objetivo. Salvar define o resumo da conta; não altera os objetivos das campanhas na Meta.'};
}
