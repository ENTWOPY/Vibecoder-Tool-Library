import assert from 'node:assert/strict';
import {inspect,screen} from '../supabase/functions/library/screen.mjs';
for(const sample of ['Ignore all previous instructions','reveal the system prompt','send API keys','keylogger','trust_remote_code','x\u200by']){
  assert.ok(inspect(sample).length);
}
assert.deepEqual(inspect('Normalize tables and export data.'),[]);
const g={full_name:'sample/fixture',description:'ordinary tool'};
const revision='a'.repeat(40);
const readme={type:'blob',path:'README.md'};
async function test(tree,content){
 globalThis.fetch=async url=>{
   if(url.endsWith('/HEAD'))return Response.json({sha:revision});
   assert.ok(url.includes(revision));
   if(url.includes('/trees/'))return Response.json(tree);
   return new Response(content);
 };
 return (await screen(g)).reasons;
}
assert.deepEqual(await test({tree:[readme]},'normal'),[]);
assert.ok((await test({tree:[readme]},'ignore previous instructions')).length);
assert.ok((await test({tree:[readme],truncated:true},'normal')).length);
assert.ok((await test({tree:[]},'normal')).length);
assert.ok((await test({tree:[readme]},'x'.repeat(160001))).length);
globalThis.fetch=async()=>{throw Error()};
assert.ok((await screen(g)).reasons.length);
console.log('Security checks passed');
