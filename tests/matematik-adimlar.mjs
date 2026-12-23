// Run with node tests/matematik-adimlar.mjs. Every supported operand pair.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const moduleFromScript = (file,name) => runInNewContext(readFileSync(new URL('../js/'+file,import.meta.url),'utf8')+';'+name);
const {plan, correction} = moduleFromScript('matematik-adimlar.js','NotebookSteps');
const {candidates} = moduleFromScript('matematik-kalem.js','NotebookPen');
let checked=0;
function verify(op,a,b) {
    const sheet=plan(op,a,b);
    const rows={result:0,first:0,second:0};
    const keys=new Set();
    const fail=reason=>{ throw Error(a+' '+op+' '+b+' '+reason); };
    for (const s of sheet.steps) {
        if (keys.has(s.key) || !sheet.rows.includes(s.row) || s.col>=sheet.columns ||
            !Number.isInteger(s.value) || s.value<0 || s.value>9 || !s.prompt || !s.hint || !s.model ||
            !s.material || !s.skill || (s.note && s.col===0)) fail(s.key);
        keys.add(s.key);
        if (!s.note) rows[s.row]+=s.value*10**s.col;
    }
    if (!keys.has('result:0') || rows.result!==(op==='x'?a*b:op==='+'?a+b:a-b)) fail('result');
    if (sheet.long && (rows.first!==a*(b%10) || rows.second!==a*(b-b%10))) fail('partial');
    checked++;
}
for (let a=1;a<=999;a++) {
    for (let b=1;b<=999;b++) {
        if (b<=a) verify('-',a,b);
        verify('+',a,b);
        if (b<100) verify('x',a,b);
    }
}
const valueList=(...args)=>Array.from(plan(...args).steps,s=>[s.key,s.value]);
assert.deepEqual(valueList('+',47,28),[['result:0',5],['carry:1',1],['result:1',7]]);
assert.deepEqual(valueList('-',402,175),[['regroup:2',3],['regroup:1',9],['result:0',7],['result:1',2],['result:2',2]]);
assert.match(correction(plan('x',76,95).steps[2],5),/Eldeyi/);
assert.equal(candidates([[[50,0],[50,85]]])[0],1);
assert.equal(candidates([[[1,1],[99,1],[30,99]]])[0],7);
assert.equal(candidates([]).length,0);
console.log(checked+' işlemde tüm sonuçlar, ara çarpımlar ve basamak adresleri doğrulandı.');
