'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const files=path.join(__dirname,'..','assets');
const context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(files,'hunter-smart-equipment-v41.js'),'utf8'),context);
const Smart=context.window.HunterSmartEquipment41;
let tests=0;
function test(name,fn){fn();tests++;console.log('OK',name)}
const exercises=[
 {id:'body-a',equipment:'body',group:'Pecho',family:'push',pattern:'push',level:0,rank:8},
 {id:'body-b',equipment:'body',group:'Espalda',family:'pull',pattern:'pull',level:0,rank:7},
 {id:'db-a',equipment:'db',group:'Espalda',family:'pull-db',pattern:'pull',level:0,rank:28},
 {id:'db-b',equipment:'db',group:'Brazos',family:'curl',pattern:'curl',level:0,rank:15},
 {id:'gym-a',equipment:'gym',gymOnly23:true,group:'Piernas',family:'squat',pattern:'legs',level:0,rank:29},
 {id:'gym-b',equipment:'gym',gymOnly23:true,group:'Pecho',family:'press',pattern:'push',level:0,rank:10}
];
const byId=Object.fromEntries(exercises.map(e=>[e.id,e]));
let calls=0,applied=0,trackerAdds=0,model=null;
function makeCtx(profile={equipmentModes3880:['body','db','gym'],equipment:'gym',load:4,minutes:30,dailyMissions:3,focus:'general',weekPlan:{}},kind='strength',date='2026-11-28',logs={}){
 const runtime={
  HunterGroups49:{family:e=>e.family,matches:(e,f)=>({upper:['Pecho','Espalda','Brazos','Hombros'],lower:['Piernas','Cadera'],core:['Core','Abdomen']}[f]||[]).includes(e.group),
  selectionPool:x=>x,context:()=>({}),adjustDose:(e,p,k,item)=>item},
  HunterMaterials3814:{sessionCap:()=>profile.dailyMissions||3},
  HunterLevel3851:{context:()=>null,levelPool:x=>x,dose:item=>item},
  HunterTraining387:{load:()=>({groups:{},patterns:{},ids:{}}),pattern:e=>e.pattern,dose:(e,p,k,s,f,d,item)=>item},
  HunterMetadata3812:{dose:(e,p,k,s,f,d,item)=>item},
  HunterCatalog46:{cap:(e,p,item)=>item},
  HunterCategoryProgress51:{feedback:x=>x,categoryOfItems:()=>null},
  HunterIntegration3869:{activityLimit:n=>n,prefers:x=>x},
  HunterUnifiedProgress39:{applyItems:(items)=>{applied++;return {items:items.map(x=>({...x,progression39:{action:'mantener'}})),progress:{version:'40'}}}}
 };
 const engine={byId:id=>byId[id],plus:(day,n)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}};
 return {profile,kind,seed:'seed41',logs,date,usedBases:new Set(),tracker:{add:()=>trackerAdds++},
  gate:()=>({ok:true,reduced:false}),pool:(p,k)=>{calls++;return exercises.filter(e=>e.equipment===p.equipment)},
  sortPool:(xs,p,seed,k,hist,used,counts,weekly,patterns,tracker,date,selected)=>xs.map(e=>({e,rank:e.rank,lottery:0})),
  feedback:()=>({strain:false,canProgress:true}),historyIds:()=>new Set(),
  dose:e=>({id:e.id,sets:2,target:8,rest:60}),matchesMode:(e,mode)=>e.equipment===mode,
  engine,schedule:{weekday:()=>0},root:runtime};
}
const p={equipmentModes3880:['body','db','gym'],equipment:'gym',load:4,minutes:30,dailyMissions:3,focus:'general',weekPlan:{}};
test('Tres modalidades detectadas en orden estable',()=>assert.equal(JSON.stringify(Smart.modes(p)),JSON.stringify(['body','db','gym'])));
test('Modo principal del ejercicio de gimnasio',()=>assert.equal(Smart.modeOf(byId['gym-a']),'gym'));
test('No confundir mancuernas con gimnasio',()=>assert.equal(Smart.modeOf(byId['db-a']),'db'));
test('Filtro de equipamiento mantiene solo lo declarado',()=>{const c=makeCtx({...p,equipmentModes3880:['body']});const out=Smart.choose(c);assert(out.items.every(i=>byId[i.id].equipment==='body'));});
test('Sin equipamiento no produce rutina',()=>{const c=makeCtx({...p,equipmentModes3880:[]});const out=Smart.choose(c);assert(out.blocked);});
test('Se llama una vez al árbitro V39/V40',()=>{applied=0;Smart.choose(makeCtx(p));assert.equal(applied,1)});
test('No se ejecutan tres generadores completos',()=>{calls=0;Smart.choose(makeCtx(p));assert(calls<=3);});
test('No se imponen cuotas iguales: predominan las mejores puntuaciones',()=>{const out=Smart.choose(makeCtx({...p,dailyMissions:2}));assert.equal(out.items.length,2);const names=out.items.map(x=>x.id);assert(names.includes('gym-a'));assert(names.includes('db-a'));});
test('No mezcla equipamiento que no estaba marcado',()=>{const out=Smart.choose(makeCtx({...p,equipmentModes3880:['body','db']}));assert(out.items.every(x=>byId[x.id].equipment!=='gym'));});
test('Mancuernas necesitan que conste peso disponible',()=>{const out=Smart.choose(makeCtx({...p,load:0,loadInventory40:{dumbbells:[]},equipmentModes3880:['db']}));assert(out.blocked);});
test('Inventario V40 habilita mancuernas aunque el campo antiguo esté vacío',()=>{const out=Smart.choose(makeCtx({...p,load:0,loadInventory40:{dumbbells:[4]},equipmentModes3880:['db']}));assert(out.items.length>0);});
test('Evita duplicar familias cuando hay opciones nuevas',()=>{const out=Smart.choose(makeCtx(p));const ids=out.items.map(x=>byId[x.id].family);assert.equal(new Set(ids).size,ids.length);});
test('Mantiene el foco explícito de tren inferior',()=>{const out=Smart.choose(makeCtx({...p,dynamicRequestedFocus3847:'lower',dailyMissions:2}));assert(out.items.every(x=>['Piernas','Cadera'].includes(byId[x.id].group)));});
test('Sin posibilidad de filtro de foco inventado, devuelve bloqueo',()=>{const out=Smart.choose(makeCtx({...p,dynamicRequestedFocus3847:'core'}));assert(out.blocked);});
test('Historial solo cuenta sesiones completadas y series realizadas',()=>{const logs={'2026-11-27':{complete:true,items:[{id:'db-a',actual:[{done:true}]}]},'2026-11-26':{complete:true,items:[{id:'body-a',actual:[{done:false}]}]},'2026-11-24':{complete:false,items:[{id:'gym-a',actual:[{done:true}]}]}};const counts=Smart.recentModes(logs,'2026-11-28',makeCtx(p).engine);assert.equal(counts.db,1);assert.equal(counts.body,0);assert.equal(counts.gym,0);});
test('Selección determinista con la misma entrada',()=>{const a=Smart.choose(makeCtx(p)).items.map(x=>x.id);const b=Smart.choose(makeCtx(p)).items.map(x=>x.id);assert.equal(JSON.stringify(a),JSON.stringify(b));});
test('No modifica el objeto original del perfil',()=>{const x=JSON.stringify(p);Smart.choose(makeCtx(p));assert.equal(JSON.stringify(p),x);});
test('Regresa información de modalidad y justificación',()=>{const out=Smart.choose(makeCtx(p));assert(out.equipment41?.used.length);assert.equal(out.equipment41.version,'41');});
test('El código de la app V41 y el bundle contienen la misma delegación',()=>{const a=fs.readFileSync(path.join(files,'hunter-dynamic381.js'),'utf8'),b=fs.readFileSync(path.join(files,'hunter-bundle3874-10.js'),'utf8');const sample='if(smart?.choose)return smart.choose';assert(a.includes(sample));assert(b.includes(sample));});
test('V41 se carga antes del bundle de planificación',()=>{const h=fs.readFileSync(path.join(files,'index.html'),'utf8');assert(h.indexOf('hunter-smart-equipment-v41.js')>0);assert(h.indexOf('hunter-smart-equipment-v41.js')<h.indexOf('hunter-bundle3874-10.js'));});
console.log(`${tests}/${tests} pruebas V41 superadas`);
