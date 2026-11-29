/* Hunter System V41 — selector único de equipamiento combinado.
 * Solo trabaja con ejercicios ya aprobados por los filtros tradicionales.
 * Una única selección global; ningún cupo obligatorio por modalidad.
 * V39/V40 siguen siendo responsables de la progresión, una sola vez al final.
 */
(function(root){
'use strict';
if(root.HunterSmartEquipment41)return;
const MODES=Object.freeze(['body','db','gym']);
const DATE=/^\d{4}-\d{2}-\d{2}$/;
const validModes=p=>Array.isArray(p?.equipmentModes3880)?MODES.filter(x=>p.equipmentModes3880.includes(x)):
 p?.equipment==='gym'?['body','db','gym']:p?.equipment==='db'?['body','db']:['body'];
const modeOf=e=>!e?null:(e.gymOnly23||e.equipment==='gym')?'gym':e.equipment==='db'?'db':e.equipment==='body'?'body':null;
const focusGroups={upper:['Pecho','Espalda','Brazos','Hombros'],lower:['Piernas','Cadera'],core:['Core','Abdomen']};
function recentModes(logs,date,engine){
 const counts={body:0,db:0,gym:0};
 for(const [day,log] of Object.entries(logs||{})){
  if(!DATE.test(day)||day>=date||day<engine.plus(date,-7)||log?.complete!==true)continue;
  for(const item of log.items||[]){
   if(!Array.isArray(item.actual)||!item.actual.some(a=>a?.done===true))continue;
   const mode=modeOf(engine.byId(item.id));if(mode)counts[mode]++;
  }
 }
 return counts;
}
function candidatePool(ctx,modes,dailyFocus,levelContext){
 const {profile:p,kind,pool,matchesMode,root:runtime}=ctx;
 const candidates=new Map();
 for(const mode of modes){
  const legacyLoad=Number(p.load)||0;
  const firstWeight=Number(p.loadInventory40?.dumbbells?.[0])||0;
  if(mode==='db'&&legacyLoad<=0&&firstWeight<=0)continue;
  const single={...p,equipment:mode,load:mode==='db'?(legacyLoad||firstWeight):legacyLoad,
   __singleMode3880:true,__onlyMode3880:mode};
  let list=pool(single,kind).filter(e=>matchesMode(e,mode));
  if(kind==='strength'&&dailyFocus&&focusGroups[dailyFocus])
   list=list.filter(e=>runtime.HunterGroups49?.matches?.(e,dailyFocus));
  if(levelContext?.preview){
   let extra=pool({...single,difficulty:'advanced'},kind).filter(e=>matchesMode(e,mode));
   if(kind==='strength'&&dailyFocus&&focusGroups[dailyFocus])
    extra=extra.filter(e=>runtime.HunterGroups49?.matches?.(e,dailyFocus));
   list=list.concat(extra);
  }
  for(const e of list)if(e?.id&&!candidates.has(e.id))candidates.set(e.id,{e,mode});
 }
 return candidates;
}
function choose(ctx){
 const {profile:p,kind,seed,logs={},date,usedBases=new Set(),tracker=null,weekIndex=0,
  gate,pool,sortPool,feedback,historyIds,dose,matchesMode,engine:E,schedule:S,root:runtime}=ctx;
 const status=gate(p);
 if(!status.ok)return {items:[],blocked:status.reason,requested:kind};
 if(kind==='rest')return {items:[],effective:'rest',requested:'rest'};
 const modes=validModes(p);
 if(!modes.length)return {items:[],blocked:'Selecciona al menos una modalidad de equipamiento en Perfil.',requested:kind};
 const weekday=S.weekday(date),dailyType=p?.weekPlan?.[weekday];
 const explicit=Object.prototype.hasOwnProperty.call(focusGroups,p?.dynamicRequestedFocus3847)?p.dynamicRequestedFocus3847:null;
 const dailyFocus=kind==='strength'?(explicit||(dailyType==='train'?(['lower','core'].includes(p?.weekFocus?.[weekday])?p.weekFocus[weekday]:'upper'):null)):null;
 const tierCategory=kind==='cardio'?'cardio':kind==='recovery'?'mobility':
  ['upper','lower','core'].includes(dailyFocus)?dailyFocus:['upper','lower','core'].includes(p.focus)?p.focus:'upper';
 const levelContext=runtime.HunterLevel3851?.context?.(p,logs,date,tierCategory,5)||null;
 const candidates=candidatePool(ctx,modes,dailyFocus,levelContext);
 if(!candidates.size)return {items:[],blocked:'No hay ejercicios compatibles con el equipamiento seleccionado y las restricciones del perfil.',requested:kind};
 const baseCap=runtime.HunterMaterials3814?.sessionCap?.(p,kind,status)??Math.max(1,Math.min(7,Number(p.dailyMissions)||3));
 const capped=kind==='recovery'?Math.min(3,baseCap):baseCap;
 const count=Math.max(1,Math.min(7,Number(runtime.HunterIntegration3869?.activityLimit?.(capped)??capped)||1));
 const hist=historyIds(logs,date),rawFeedback=feedback(logs,date),
  fb=runtime.HunterCategoryProgress51?.feedback?.(rawFeedback,logs,date)||rawFeedback;
 const baseFeedback={...fb,canProgress:false};
 const weekly=runtime.HunterTraining387?.load?.(logs,date)||{groups:{},patterns:{},ids:{}};
 const previousUsage=recentModes(logs,date,E),during={body:0,db:0,gym:0};
 const selected=[],used=new Set(),counts={},patterns={},chosen=[];
 const selectionContext=runtime.HunterGroups49?.context?.(p,kind,dailyFocus||p.focus||'general',
  {logs,date,tracker,status,feedback:baseFeedback});
 for(let slot=0;slot<count;slot++){
  const remaining=[...candidates.values()].filter(({e})=>!used.has(e.id));
  // Prioriza familias que no se usaron anteriormente en la semana, pero
  // evita dejar la sesión vacía si solo existen familias previamente vistas.
  const fresh=remaining.filter(({e})=>!usedBases.has(runtime.HunterGroups49.family(e)));
  const unselected=fresh.length?fresh:remaining;
  const unique=unselected.filter(({e})=>!selected.some(s=>runtime.HunterGroups49.family(s)===runtime.HunterGroups49.family(e)));
  let eligible=(unique.length?unique:unselected).map(x=>x.e);
  if(!eligible.length)break;
  eligible=runtime.HunterIntegration3869?.prefers?.(eligible)||eligible;
  eligible=runtime.HunterGroups49?.selectionPool?.(eligible,selected,count,selectionContext)||eligible;
  eligible=runtime.HunterLevel3851?.levelPool?.(eligible,selected,levelContext,count)||eligible;
  if(!eligible.length)break;
  // Conservamos la puntuación de fuerza, patrones, historial y recuperación V38.
  // Una pequeña penalización por modalidad reciente favorece variedad semanal
  // sin obligar a introducir una máquina o mancuerna en todas las sesiones.
  const ranked=sortPool(eligible,p,seed+'|smart41|'+slot,kind,hist,used,counts,weekly,patterns,tracker,date,selected);
  ranked.sort((a,b)=>{
   const ma=candidates.get(a.e.id)?.mode||modeOf(a.e),mb=candidates.get(b.e.id)?.mode||modeOf(b.e);
   const score=x=>x.rank-6*(during[candidates.get(x.e.id)?.mode||modeOf(x.e)]||0)-
    2*Math.min(4,previousUsage[candidates.get(x.e.id)?.mode||modeOf(x.e)]||0);
   return score(b)-score(a)||a.lottery-b.lottery||a.e.id.localeCompare(b.e.id);
  });
  const next=ranked[0].e,mode=candidates.get(next.id)?.mode||modeOf(next);
  selected.push(next);used.add(next.id);chosen.push({id:next.id,mode});
  if(mode)during[mode]++;
  counts[next.group]=(counts[next.group]||0)+1;
  const pattern=runtime.HunterTraining387?.pattern?.(next);if(pattern)patterns[pattern]=(patterns[pattern]||0)+1;
 }
 if(!selected.length)return {items:[],blocked:'No hay selección compatible después de aplicar los controles de nivel y patrones.',requested:kind};
 const baseline=selected.map(e=>{
  const first=dose(e,p,kind,status,baseFeedback,date);
  const training=runtime.HunterTraining387?.dose?.(e,p,kind,status,baseFeedback,date,first,weekly)||first;
  const metadata=runtime.HunterMetadata3812?.dose?.(e,p,kind,status,baseFeedback,date,training)||training;
  const grouped=runtime.HunterGroups49?.adjustDose?.(e,p,kind,metadata,{status,feedback:baseFeedback,logs,date})||metadata;
  const limited=runtime.HunterCatalog46?.cap?.(e,p,grouped,{status,feedback:baseFeedback,logs,date})||grouped;
  return runtime.HunterLevel3851?.dose?.(limited,e,levelContext)||limited;
 });
 // ÚNICO punto que aplica V39/V40 sobre el resultado definitivo.
 const category=runtime.HunterCategoryProgress51?.categoryOfItems?.(selected,kind,dailyFocus)||null;
 const unified=runtime.HunterUnifiedProgress39?.applyItems?.(baseline,{profile:p,logs,date,category,status,kind});
 const items=unified?.items||baseline;
 for(const item of items){const e=E.byId(item.id);if(e)tracker?.add?.(date,e,item.sets);}
 const usedModes=MODES.filter(x=>during[x]>0);
 return {items,effective:kind,requested:kind,substituted:false,count:items.length,
  mixedEquipment3880:true,progression39:unified?.progress||null,
  equipment41:{version:'41',available:modes,used:usedModes,counts:during,weeklyHistory:previousUsage,
   reason:'Selección global por objetivo, historial, patrones y equipamiento compatible; sin cuotas obligatorias.'}};
}
root.HunterSmartEquipment41=Object.freeze({version:'41',modes:validModes,modeOf,recentModes,choose});
})(window);
