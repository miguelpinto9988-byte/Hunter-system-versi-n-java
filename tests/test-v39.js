'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const code=fs.readFileSync(__dirname+'/../apk_contents/assets/hunter-unifiedprogress-v39.js','utf8');
const group={push:'upper',legs:'lower',core:'core',arm:'upper',time:'cardio',none:'lower'};
const data={push:{id:'push',unit:'reps',repRange19:[5,16]},legs:{id:'legs',unit:'reps',repRange19:[5,16]},core:{id:'core',unit:'reps',repRange19:[5,16]},arm:{id:'arm',unit:'reps',repRange19:[5,16]},time:{id:'time',unit:'sec',repRange19:[5,90]},none:{id:'none',unit:'reps'}};
const context={
 Engine:{byId:id=>data[id]},
 HunterGroups49:{classify:id=>({group:group[id]})},
 state:{profile:{age:20},logs:{}},
 capacityForm13: date=>'<section class="dp-form3870"><form onsubmit="HunterDailyProgress3870.submit(event,\''+date+'\')"><button type="submit" class="btn primary full">Guardar</button></form></section>',
 HunterDailyProgress3870:{submit(){return true},questionnaire:date=>'form'+date,invalidateFuture(){}},
 save(){},document:{querySelector(){return null}},console
};
context.window=context;
vm.createContext(context);vm.runInContext(code,context);
const V=context.HunterUnifiedProgress39;
const day='2026-11-28';
function log(items,{scores={},efforts={},rpe=2,symptoms={},symptom='none',complete=true}={}){
 return {complete,rpe,pain:false,items:items.map(([id,target,actual=target])=>({id,target,sets:2,actual:[{done:true,value:actual},{done:true,value:actual}]})),
  afterFeedback3870:{categoryEfforts39:scores,exerciseEfforts:efforts,categorySymptoms39:symptoms,exercises:{},symptom}};
}
const plan=()=>[{id:'push',sets:2,target:10},{id:'legs',sets:2,target:10},{id:'core',sets:2,target:8}];
const run=(items,logs,profile={age:20})=>V.applyItems(items,{logs,profile,date:day});
let n=0;function check(name,cb){cb();n++;console.log('OK',n,name)}
check('Escala 1-10 idéntica al módulo 38.71',()=>assert.deepEqual(Object.values({...V.SCALE}),[5,3,1,0,0,0,0,-1,-2,-3]));
check('Normaliza las dos nomenclaturas',()=>assert.equal(V.normalizeCategory('tren_central'),'core'));
check('Categorías mixtas se ajustan de forma independiente',()=>{
 const results=run(plan(),{'2026-11-25':log([['push',10],['legs',10],['core',8]],{scores:{upper:2,lower:8,core:5}})});
 assert.deepEqual(results.items.map(x=>x.target),[13,9,8]);
});
check('Nota global no modifica un ejercicio en misión mixta',()=>{
 const results=run(plan(),{'2026-11-25':log([['push',10],['legs',10],['core',8]],{rpe:1})});
 assert.deepEqual(results.items.map(x=>x.target),[10,10,8]);
});
check('Nota global sí puede orientar sesión de una sola categoría',()=>{
 const results=run(plan().slice(0,1),{'2026-11-25':log([['push',10]],{rpe:3})});
 assert.equal(results.items[0].target,11);
});
check('Prioridad de valoración del ejercicio sobre su categoría',()=>{
 const results=run(plan().slice(0,1),{'2026-11-25':log([['push',10]],{scores:{upper:1},efforts:{push:7}})});
 assert.equal(results.items[0].target,10);
});
check('Límite de variante evita sobrepasar el máximo',()=>{
 const results=run([{id:'push',target:15}],{'2026-11-25':log([['push',15]],{scores:{upper:1}})});
 assert.equal(results.items[0].target,16);
});
check('Si falta techo verificado no incrementa',()=>{
 const results=run([{id:'none',target:10}],{'2026-11-25':log([['none',10]],{scores:{lower:1}})});
 assert.equal(results.items[0].target,10);
});
check('Ejercicio incompleto nunca sube pese a RPE bajo',()=>{
 const results=run(plan().slice(0,1),{'2026-11-25':log([['push',10,8]],{scores:{upper:1}})});
 assert.equal(results.items[0].target,10);
});
check('Síntoma localizado no bloquea otra categoría',()=>{
 const results=run(plan().slice(0,2),{'2026-11-25':log([['push',10],['legs',10]],{scores:{upper:1,lower:2},symptoms:{upper:true}})});
 assert.equal(results.items[0].target,10);assert.equal(results.items[1].target,13);
});
check('No aplica escala de repeticiones directamente a segundos',()=>{
 const results=run([{id:'time',target:30}],{'2026-11-25':log([['time',30]],{rpe:1})});
 assert.equal(results.items[0].target,35);
});
check('Una única progresión por categoría y revisión',()=>{
 const results=run([{id:'push',target:10},{id:'arm',target:10}],{'2026-11-25':log([['push',10],['arm',10]],{scores:{upper:2}})});
 assert.equal(results.items.filter(x=>x.progression39.action==='aumentar').length,1);
});
check('Para menores aplica ajuste más gradual automáticamente',()=>{
 const results=run([{id:'push',target:10}],{'2026-11-25':log([['push',10]],{rpe:1})},{age:16});
 assert.equal(results.items[0].target,11);
});
check('En modo restringido conserva referencia',()=>{
 const results=V.applyItems([{id:'push',target:8}],{logs:{'2026-11-25':log([['push',10]],{rpe:1})},profile:{age:20,limits:true},date:day});
 assert.equal(results.items[0].target,8);
});
check('Cuestionario muestra una puntuación por categoría entrenada',()=>{
 context.state.logs={['2026-11-25']:log([['push',10],['legs',10]])};
 const s=context.capacityForm13('2026-11-25');
 assert.ok(s.includes('name="category39_upper"'));assert.ok(s.includes('name="category39_lower"'));
 assert.ok(!s.includes('name="category39_core"'));assert.ok(s.includes('name="exEff_0"'));
});
check('No altera los logs originales; decisiones deterministas',()=>{
 const logs={'2026-11-25':log([['push',10]],{rpe:2})},before=JSON.stringify(logs);
 const a=run(plan().slice(0,1),logs),b=run(plan().slice(0,1),logs);
 assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));assert.equal(JSON.stringify(logs),before);
});
console.log('PASSED',n);
