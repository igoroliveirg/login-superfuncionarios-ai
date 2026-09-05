import {AppError} from './meta.mjs';
export const conceptTemplates=[
  {id:'demonstration',name:'Mostrar como funciona',approach:'Demonstrar uma aplicação concreta da oferta.',opening:'Começar pelo que a pessoa consegue fazer.',visual:'Usar uma demonstração ou material real autorizado.'},
  {id:'problem',name:'Partir de um problema',approach:'Explicar um problema do público e como a oferta pode ajudar.',opening:'Começar por uma situação concreta do dia a dia.',visual:'Mostrar a situação com material contextualizado, sem inventar provas.'},
  {id:'objection',name:'Responder a uma dúvida',approach:'Responder a uma objeção real do público.',opening:'Apresentar a dúvida em linguagem direta.',visual:'Usar uma explicação ou evidência verificável, sem promessa de resultado.'},
  {id:'custom',name:'Meu próprio conceito',approach:'',opening:'',visual:''}
];
export function validateConcept(value){
  if(value==null)return null; // Previously saved/API clients remain compatible.
  if(!conceptTemplates.some(t=>t.id===value.template))throw new AppError(400,'Escolha um conceito válido.');
  const result={template:value.template,source:'user_reviewed'};
  for(const [key,max] of Object.entries({name:120,approach:1000,opening:1000,visual:1500})){
    if(typeof value[key]!=='string'||!value[key].trim()||value[key].length>max)throw new AppError(400,'Revise nome, abordagem, abertura e direção visual do conceito.');result[key]=value[key].trim();
  }
  return result;
}
