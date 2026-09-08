import test from 'node:test';
import assert from 'node:assert/strict';
import {generationConfiguration,createTextProvider} from '../generation.mjs';
import {imageConfiguration,createImageProvider} from '../image-generation.mjs';
test('Personal credential policy overrides both generation enable flags and removes provider keys',async()=>{
 const env={PLATFORM_PERSONAL_AI_BLOCKED:'1',META_AI_OPENAI_KEY:'fixture',META_AI_ENABLED:'1',META_AI_IMAGES_ENABLED:'1',META_AI_TEXT_MODEL:'gpt-fixture',META_AI_DAILY_REQUEST_LIMIT:'5',META_AI_MAX_OUTPUT_TOKENS:'1024',META_AI_IMAGE_MODEL:'gpt-image-2',META_AI_IMAGE_DAILY_LIMIT:'3',META_AI_IMAGE_QUALITY:'medium'};
 for(const [config,provider]of [[generationConfiguration(env),createTextProvider],[imageConfiguration(env),createImageProvider]]){
   assert.equal(config.enabled,false);assert.equal(config.key,'');let calls=0;
   await assert.rejects(()=>provider(config,async()=>{calls++;}).generate({}),/habilitad/);assert.equal(calls,0);
 }
});
