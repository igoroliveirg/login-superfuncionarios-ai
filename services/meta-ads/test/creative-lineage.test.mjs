import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveLineage} from '../creative-lineage.mjs';
test('experiment lineage requires reviewed revision and uses saved hypothesis, not forged text',()=>{
  const rows=[{id:'1',name:'Original',measurement:{goal:'leads'},creative:{id:'2',body:'Original'}}],experiments=[{id:'test',adId:'1',revision:3,status:'observing',hypothesis:'Salva',criterion:'Vinte resultados'}];
  const input={adId:'1',experimentId:'test',experimentRevision:2,hypothesis:'Forjada'};
  assert.throws(()=>resolveLineage(input,rows,experiments,'leads','last_7d'),/teste mudou/);
  const lineage=resolveLineage({...input,experimentRevision:3},rows,experiments,'leads','last_7d');assert.equal(lineage.hypothesis,'Salva');assert.equal(lineage.experimentRevision,3);
  assert.throws(()=>resolveLineage({...input,experimentRevision:3},rows,[{...experiments[0],status:'closed'}],'leads','last_7d'));
});
