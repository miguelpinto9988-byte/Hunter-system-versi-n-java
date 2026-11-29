/* Hunter System V39 — árbitro central de progresión para el plan dinámico.
 * Reutiliza el catálogo, la escala RPE V38.71 y el historial; no reescribe sesiones.
 * Las puntuaciones globales de sesiones mixtas NO se distribuyen por categorías.
 */
(function(root){
 'use strict';
 if(root.HunterUnifiedProgress39)return;
 const SCALE=Object.freeze({1:5,2:3,3:1,4:0,5:0,6:0,7:0,8:-1,9:-2,10:-3});
 const ALIAS=Object.freeze({upper:'upper',tren_superior:'upper',pecho:'upper',lower:'lower',tren_inferior:'lower',piernas:'lower',core:'core',tren_central:'core',zona_media:'core',cardio:'cardio',mobility:'mobility',movilidad:'mobility'});
 const KEYS=['upper','lower','core','cardio','mobility'];
 const LABELS={upper:'Tren superior',lower:'Tren inferior',core:'Zona media',cardio:'Cardio',mobility:'Movilidad'};
 const valid=v=>Number.isInteger(Number(v))&&Number(v)>=1&&Number(v)<=10;
 const normalized=v=>ALIAS[String(v||'').trim().toLowerCase()]||null;
 const score=v=>valid(v)?Number(v):null;
 function category(id){
  const m=root.HunterGroups49?.classify?.(id)?.group||root.HunterPortable3868?.exerciseMeta?.(id)?.category;
  return normalized(m);
 }
 function completedItems(log){
  return (Array.isArray(log?.items)?log.items:[]).filter(x=>Array.isArray(x.actual)&&x.actual.some(a=>a?.done===true&&Number(a.value)>0));
 }
 function categoriesOf(log){return [...new Set(completedItems(log).map(x=>category(x.id)).filter(Boolean))];}
 function categoryScores(log){
  const available=new Set(categoriesOf(log)),raw=log?.afterFeedback3870?.categoryEfforts39||{},out={};
  for(const [cat,value] of Object.entries(raw)){
   const normalizedKey=normalized(cat);
   if(normalizedKey&&available.has(normalizedKey)&&valid(value))out[normalizedKey]=Number(value);
  }
  return out;
 }
 function effectiveScore(log,id){
  const cat=category(id),q=log?.afterFeedback3870||{};
  if(!cat)return null;
  const individual=score(q.exerciseEfforts?.[id]);
  if(individual!==null)return {value:individual,source:'ejercicio'};
  const group=categoryScores(log)[cat];
  if(valid(group))return {value:group,source:'categoría'};
  const cats=categoriesOf(log);
  if(cats.length===1&&cats[0]===cat&&valid(log.rpe))return {value:Number(log.rpe),source:'sesión de categoría única'};
  return null;
 }
 function lastMeasured(logs,date,id){
  return Object.entries(logs||{}).filter(([d,l])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<date&&l?.complete===true&&!l?.manual&&completedItems(l).some(x=>x.id===id))
   .sort(([a],[b])=>b.localeCompare(a))[0]||null;
 }
 function bounds(ex,baseline){
  const range=Array.isArray(ex?.repRange19)?ex.repRange19:[];
  const low=Number(range[0]),minimum=Number.isFinite(low)&&low>0?Math.ceil(low):1;
  const caps=[ex?.doseCap46?.target,range[1]].map(Number).filter(n=>Number.isFinite(n)&&n>=minimum);
  return {minimum,max:caps.length?Math.floor(Math.min(...caps)):null};
 }
 const isSymptom=q=>['pain','discomfort'].includes(q?.symptom);
 function exerciseDecision(item,{logs={},date,profile={},status={}}={}){
  const ex=root.Engine?.byId?.(item?.id),cat=category(item?.id);
  const orig={...item};
  if(!ex||!cat||!Number.isFinite(Number(item?.target))||Number(item.target)<1)
   return {...orig,progression39:{action:'mantener',reason:'Ejercicio sin metadatos suficientes.'}};
  const old=lastMeasured(logs,date,item.id);
  if(!old)return {...orig,progression39:{category:cat,action:'mantener',reason:'Sin historial medido de este ejercicio.'}};
  const [day,log]=old,previous=completedItems(log).find(x=>x.id===item.id);
  const restricted=status.reduced||profile?.limits||profile?.health?.acute||profile?.health?.special||
   (profile?.health?.pain&&profile.health.pain!=='none')||Number(profile.trainingScale)>0&&Number(profile.trainingScale)<1;
  const current=Number(item.target),upper=bounds(ex,current),ref=Number(previous?.target);
  const base=restricted||!Number.isFinite(ref)||ref<1?current:
    Math.max(upper.minimum,Math.min(upper.max??Number.MAX_SAFE_INTEGER,ref));
  const rating=effectiveScore(log,item.id),ratingValue=rating?.value??null;
  const q=log.afterFeedback3870||{},catSymptom=q.categorySymptoms39?.[cat]===true;
  const localized=Object.values(q.categorySymptoms39||{}).some(Boolean);
  const generalSymptom=log.pain===true||isSymptom(q);
  let action='mantener',reason='',target=base,raw=ratingValue===null?null:SCALE[ratingValue];
  if(restricted||item.noAutoLoad){target=current;reason='Se conserva la adaptación y la protección del perfil.';}
  else if(catSymptom||generalSymptom&&!localized){target=Math.min(current,base);action='revisar';reason='Molestias registradas para el movimiento o sin grupo localizado: no aumentar.';}
  else if(!rating){reason='La sesión mixta anterior no tiene una valoración atribuible a este ejercicio o categoría.';}
  else if(ex.unit==='sec'){
   // La tabla 5/3/1 es exclusivamente para repeticiones.
   const step=ratingValue<=3?(cat==='mobility'?2:5):ratingValue>=8?-(cat==='mobility'?2:5):0;
   if(step>0&&upper.max===null){reason='Sin techo de duración registrado: mantener.';}
   else {target=Math.max(upper.minimum,Math.min(upper.max??Number.MAX_SAFE_INTEGER,base+step));reason='Ajuste de tiempo independiente de la tabla de repeticiones.';}
  }else if(raw>0){
   const fullyDone=Array.isArray(previous.actual)&&previous.actual.length>=Number(previous.sets||1)&&
     previous.actual.every(a=>a?.done===true&&Number(a.value)>=Number(previous.target));
   const hard=q.exercises?.[item.id]==='hard'||q.exercises?.[item.id]==='unfinished';
   if(!fullyDone||hard){reason='Antes de aumentar, el último objetivo del movimiento debe haberse completado.';}
   else if(upper.max===null){reason='La variante no tiene un límite superior de repeticiones comprobado.';}
   else {
    // La escala original sigue íntegra; para menores se limita el ajuste automático a una repetición.
    const step=Number(profile?.age)<18?Math.min(raw,1):raw;
    target=Math.min(upper.max,base+step);
    reason='Escala Hunter RPE '+ratingValue+'/10: '+(raw>0?'+':'')+raw+'; aplicado dentro de límites.';
   }
  }else {
   target=Math.max(Math.min(upper.minimum,base),base+raw);
   reason=raw<0?'Esfuerzo elevado: ajustar sólo este grupo y movimiento.':'Esfuerzo adecuado: conservar objetivo.';
  }
  if(q.categorySymptoms39?.[cat]===true&&target>current)target=current;
  if(target>base)action='aumentar';else if(target<base)action='reducir';
  if(target===base&&action!=='revisar')action='mantener';
  return {...orig,target,progression39:{category:cat,sourceDate:day,source:rating?.source||'sin_valoración',rpe:ratingValue,scaleDelta:raw,previousTarget:base,action,reason}};
 }
 function applyItems(items,ctx={}){
  if(!Array.isArray(items))return {items:[],progress:{version:'39',affected:0}};
  const modifiedCategories=new Set();let changed=0,reviewed=0;
  const output=items.map(item=>{
   const result=exerciseDecision(item,ctx),decision=result.progression39||{},cat=decision.category;
   if((decision.action==='aumentar'||decision.action==='reducir')&&modifiedCategories.has(cat)){
    result.target=decision.previousTarget??item.target;
    result.progression39={...decision,action:'mantener',reason:'Máximo un incremento por categoría en la revisión.'};
   }else if(decision.action==='aumentar'||decision.action==='reducir')modifiedCategories.add(cat);
   if(Number(result.target)!==Number(item.target))changed++;
   if(result.progression39.action==='revisar')reviewed++;
   return result;
  });
  return {items:output,progress:{version:'39',affected:changed,reviewed,actions:output.map(x=>({id:x.id,...x.progression39})),summary:changed?'Motor V39: '+changed+' ajustes calculados por categoría con registros medidos.':'Motor V39: se conserva la referencia hasta disponer de evidencia individual.'}};
 }
 function questionnaire(date,html){
  if(typeof html!=='string'||!html.includes('dp-form3870')||html.includes('data-v39="true"'))return html;
  const log=typeof state!=='undefined'?state?.logs?.[date]:null;
  if(!log?.complete)return html;
  const cats=categoriesOf(log),q=log.afterFeedback3870||{};
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const choices=(name,value)=>'<select name="'+name+'"><option value="">Sin valorar</option>'+
   Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'" '+(Number(value)===i+1?'selected':'')+'>'+(i+1)+'/10</option>').join('')+'</select>';
  let fields='<fieldset class="progress39-fields" data-v39="true"><legend>Valoración por categorías · V39</legend>'+
   '<p>Indica el esfuerzo de cada categoría entrenada. La nota general nunca se reparte automáticamente entre categorías de una sesión mixta.</p>';
  for(const cat of cats){
   fields+='<div class="progress39-group"><label>'+esc(LABELS[cat])+' '+choices('category39_'+cat,q.categoryEfforts39?.[cat])+'</label>'+
    '<label class="progress39-symptom"><input type="checkbox" name="symptom39_'+cat+'" value="1" '+(q.categorySymptoms39?.[cat]?'checked':'')+'> Molestias en este grupo</label></div>';
  }
  const items=completedItems(log);
  if(items.length){fields+='<details><summary>Valoración de ejercicios individuales (opcional)</summary>';
   for(const x of items){const e=root.Engine?.byId?.(x.id),i=(log.items||[]).indexOf(x),grade=q.exercises?.[x.id]||'';
    fields+='<div class="progress39-group"><strong>'+esc(e?.name||x.id)+'</strong><label>Dificultad <select name="ex_'+i+'">'+
     [['','Sin evaluar'],['comfortable','Cómodo'],['normal','Normal'],['hard','Exigente'],['unfinished','Incompleto']].map(([v,label])=>'<option value="'+v+'" '+(grade===v?'selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
     '<label>Esfuerzo '+choices('exEff_'+i,q.exerciseEfforts?.[x.id])+'</label></div>';
   }
   fields+='</details>';
  }
  fields+='<p class="footnote">Escala de repeticiones: 1 → +5; 2 → +3; 3 → +1; 4–7 → 0; 8 → −1; 9 → −2; 10 → −3. La decisión final considera los límites de cada variante, el historial medido y las restricciones.</p></fieldset>';
  const target='<button type="submit" class="btn primary full"';
  return html.includes(target)?html.replace(target,fields+target):html.replace('</form>',fields+'</form>');
 }
 // El cuestionario V38.71 y sus guardados siguen siendo los oficiales. V39 sólo agrega
 // valoraciones realmente atribuibles y vuelve a invalidar las sesiones pendientes.
 if(typeof capacityForm13==='function'){
  const earlier=capacityForm13;
  capacityForm13=function(date){return questionnaire(date,earlier.apply(this,arguments));};
 }
 if(root.HunterDailyProgress3870?.submit){
  const earlier=root.HunterDailyProgress3870;
  root.HunterDailyProgress3870=Object.freeze({...earlier,
   questionnaire(date){return questionnaire(date,earlier.questionnaire(date));},
   submit(event,date){
    const form=event?.target;
    if(!form)return earlier.submit(event,date);
    const data=new FormData(form),log=typeof state!=='undefined'?state?.logs?.[date]:null;
    const cats=categoriesOf(log),ratings={},symptoms={};
    for(const cat of cats){const value=data.get('category39_'+cat);if(valid(value)&&value!==null&&value!=='')ratings[cat]=Number(value);
     if(data.get('symptom39_'+cat)==='1')symptoms[cat]=true;}
    const ok=earlier.submit(event,date);
    if(ok&&state?.logs?.[date]?.afterFeedback3870){
     const q=state.logs[date].afterFeedback3870;
     q.categoryEfforts39=ratings;q.categorySymptoms39=symptoms;
     earlier.invalidateFuture?.(date);
     if(typeof save==='function')save();
     const card=document.querySelector('#capacityFeedback13 .dp-result3870');
     if(card){const p=document.createElement('p');p.textContent='Hunter V39 utilizará las valoraciones por categoría en la próxima misión compatible, sin trasladar el esfuerzo entre grupos.';card.appendChild(p);}
    }
    return ok;
   }
  });
 }
 root.HunterUnifiedProgress39=Object.freeze({version:'39.0',SCALE,KEYS,normalizeCategory:normalized,category,categoriesOf,categoryScores,effectiveScore,exerciseDecision,applyItems,questionnaire});
 if(typeof module!=='undefined'&&module.exports)module.exports=root.HunterUnifiedProgress39;
})(typeof window!=='undefined'?window:globalThis);
