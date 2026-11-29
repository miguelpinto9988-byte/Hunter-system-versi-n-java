/* Hunter System V40 — inventario de cargas y progresión por ejercicio.
 * Requiere HunterUnifiedProgress39; no altera series históricas ni aumenta kilos
 * automáticamente por una puntuación de esfuerzo aislada.
 * Las cargas se confirman una vez y se reutilizan sin introducirlas en cada serie.
 */
(function(root,doc){
'use strict';
if(root.HunterLoadProgress40)return;
const H=root.HunterUnifiedProgress39;
if(!H){root.console?.warn?.('Hunter V40: requiere el árbitro V39');return;}
const num=(x)=>{if(x===null||x===undefined||x==='')return null;const n=Number(x);return Number.isFinite(n)&&n>0&&n<=1000?n:null;};
const two=n=>Math.round(n*100)/100;
const distinct=a=>[...new Set((Array.isArray(a)?a:[]).map(num).filter(x=>x!==null).map(two))].sort((a,b)=>a-b);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
const dateOk=s=>/^\d{4}-\d{2}-\d{2}$/.test(s);
const modes=p=>Array.isArray(p?.equipmentModes3880)?p.equipmentModes3880:[p?.equipment==='db'?'db':p?.equipment==='gym'?'gym':'body'];
function inventory(profile={}){
 profile=profile??{};
 const raw=profile.loadInventory40||{};
 const legacy=num(profile.load);
 const dumbbells=distinct(raw.dumbbells?.length?raw.dumbbells:legacy?[legacy]:[]);
 const gymByExercise={};
 for(const [id,values] of Object.entries(raw.gymByExercise||{})){
  if(/^[\w.-]{1,100}$/.test(id))gymByExercise[id]=distinct(values);
 }
 return {dumbbells,hasPair:raw.hasPair!==false,gymByExercise};
}
function classify(ex){
 if(!ex)return null;
 if(ex.equipment==='db'||ex.requirements?.includes('db'))return 'db';
 if(ex.gymOnly23||ex.equipment==='gym')return 'gym';
 return null;
}
function details(ex){const kind=classify(ex);return {kind,unit:kind==='db'?'kg_por_mancuerna':kind==='gym'?'kg_equipo':null};}
function available(profile,ex){const inv=inventory(profile),d=details(ex);
 if(d.kind==='db'&&!modes(profile).includes('db'))return [];
 if(d.kind==='db')return inv.dumbbells;
 if(d.kind==='gym'&&!modes(profile).includes('gym'))return [];
 if(d.kind==='gym')return inv.gymByExercise[ex.id]||[];
 return [];
}
function completed(log,id){return (log?.items||[]).filter(x=>x?.id===id&&!x.archivedProfile3829).flatMap(x=>(x.actual||[]).filter(a=>a?.done===true&&num(a.value)!==null).map(a=>({value:num(a.value),kg:num(a.kg)})));}
function confirmed(log,id,ex){
 const kind=details(ex);
 if(!kind.kind)return null;
 const rows=completed(log,id);
 if(!rows.length)return null;
 const evidence=log?.afterFeedback3870?.loadEvidence40?.[id];
 if(evidence?.unit===kind.unit&&num(evidence.kg)!==null){
  const chosen=num(evidence.kg);return rows.every(a=>a.kg===null||Math.abs(a.kg-chosen)<0.001)?chosen:null;
 }
 // Legacy actual[].kg did not distinguish per-dumbbell and total load;
 // do not silently infer an exercise-specific unit from those old records.
 return null;
}
function history(logs,exercise,date){
 return Object.entries(logs||{}).filter(([d,l])=>dateOk(d)&&d<date&&l?.complete===true&&!l?.manual&&!l?.pain)
  .sort(([a],[b])=>b.localeCompare(a))
  .map(([date,log])=>({date,log,kg:confirmed(log,exercise.id,exercise),records:completed(log,exercise.id)}))
  .filter(x=>x.kg!==null&&x.records.length);
}
function lastLoad(logs,ex,date){return history(logs,ex,date)[0]||null;}
function topReps(ex){const max=[ex?.repRange19?.[1],ex?.doseCap46?.target].map(num).filter(x=>x!==null);return max.length?Math.min(...max):null;}
function readyForNext(hist,ex){
 const limit=topReps(ex);if(limit===null||hist.length<2)return false;
 const [latest,previous]=hist;
 if(latest.kg!==previous.kg)return false;
 const ageDays=Math.abs((Date.parse(latest.date+'T12:00:00Z')-Date.parse(previous.date+'T12:00:00Z'))/86400000);
 if(ageDays<1)return false;
 return [latest,previous].every(x=>{
  const q=x.log?.afterFeedback3870||{};
  const grade=H.effectiveScore(x.log,ex.id)?.value;
  const discomfort=x.log.fatigue||x.log.pain||['pain','discomfort','tired'].includes(q.symptom)||q.readiness==='tired';
  const matching=x.log.items?.filter(item=>item.id===ex.id&&!item.archivedProfile3829)||[];
  const fullyCompleted=matching.length>0&&matching.every(item=>
   Number.isInteger(Number(item.sets))&&Number(item.sets)>=1&&
   Array.isArray(item.actual)&&item.actual.length>=Number(item.sets)&&
   item.actual.slice(0,Number(item.sets)).every(a=>a.done===true&&num(a.value)!==null&&Number(a.value)>=limit));
  return !discomfort&&grade!==null&&grade<=3&&fullyCompleted&&
   x.records.every(a=>a.value>=limit);
 });
}
function progressItem(item,{profile={},logs={},date}={}){
 const ex=root.Engine?.byId?.(item?.id),d=details(ex);
 if(!d.kind)return {...item};
 const prev=lastLoad(logs,ex,date),existing=prev?.kg??null;
 const out={...item};
 const info={equipment:d.kind,unit:d.unit,status:'sin_datos',currentKg:existing,nextKg:null,reason:''};
 if(!prev){info.reason='El perfil declara equipos disponibles, pero este ejercicio aún no tiene una carga utilizada y confirmada.';}
 else{
  out.plannedKg40=existing;info.status='recordada';
  info.reason='Se recuerda el último peso confirmado específicamente para este ejercicio.';
  const recent=history(logs,ex,date);
  const next=available(profile,ex).find(n=>n>existing);
  const eligible=readyForNext(recent,ex);
  const restricted=!!(item.noAutoLoad||profile?.limits||profile?.health?.acute||profile?.health?.special||profile?.health?.pain&&profile.health.pain!=='none');
  if(eligible&&!restricted&&next!==undefined){
   info.status='escalon_disponible';info.nextKg=next;
   info.reason='Se alcanzó el rango superior del ejercicio en dos sesiones confirmadas y cómodas. El siguiente escalón existe en el inventario: verificar antes de utilizar.';
   // No sumar el avance de repeticiones al salto de carga: la decisión V39
   // queda explícita para consulta, pero la nueva carga NO se aplica sin confirmar.
   info.repDecision39=out.progression39?.action;
  }else if(eligible&&next===undefined){info.status='sin_siguiente_escalon';info.reason='No existe otro peso confirmado en el inventario de este ejercicio. Continúa la progresión con la carga disponible o variantes compatibles.';}
  else if(restricted){info.status='adaptado';info.reason='La adaptación del perfil tiene prioridad para este ejercicio.';}
 }
 out.loadProgress40=info;return out;
}
function applyItems(items,ctx={}){
 const base=H.applyItems(items,ctx);
 const output=(base.items||[]).map(item=>progressItem(item,ctx));
 return {items:output,progress:{...(base.progress||{}),version:'40',load:{known:output.filter(x=>x.loadProgress40?.currentKg!==null&&x.loadProgress40).length,
  next:output.filter(x=>x.loadProgress40?.status==='escalon_disponible').length}}};
}
function readWeights(s){return distinct(String(s??'').split(/[;,\s]+/).filter(Boolean).map(v=>v.replace(',','.')));}
function fromProfileForm(form,profile={}){
 const inv=inventory(profile);
 if(!form?.querySelector('.hunter-load40'))return inv;
 const weights=form.querySelector('[name="load40_dumbbells"]')?.value||'';
 const active=form.querySelector('input[name="equipmentModes3880"][value="db"]')?.checked;
 if(active&&weights.trim()==='')return {error:'Introduce al menos un peso disponible de mancuerna en kg.'};
 const parsed=readWeights(weights);
 if(active&&!parsed.length)return {error:'Introduce pesos válidos mayores que cero.'};
 if(parsed.length>24)return {error:'Se admiten hasta 24 pesos de mancuerna distintos.'};
 return {...inv,dumbbells:active?parsed:inv.dumbbells,hasPair:!!form.querySelector('[name="load40_pair"]')?.checked};
}
function profilePanel(html){
 if(typeof html!=='string'||html.includes('class="hunter-load40"'))return html;
 const wrap=doc.createElement('div');wrap.innerHTML=html;
 const form=wrap.querySelector('#profileForm');if(!form)return html;
 const profile=root.state?.profile??(typeof state!=='undefined'?state?.profile:null)??{},inv=inventory(profile);
 const block=doc.createElement('fieldset');block.className='hunter-load40';
 block.innerHTML='<legend>Pesos disponibles · Hunter V40</legend>'+
  '<p class="footnote">Registra una sola vez los kilos <b>por mancuerna</b>. No es tu fuerza máxima; son los pesos que realmente tienes disponibles.</p>'+
  '<label>Pesos de mancuernas (kg, separados por comas)<input type="text" name="load40_dumbbells" inputmode="decimal" maxlength="110" placeholder="Ej.: 2, 4, 6" value="'+escape(inv.dumbbells.join(', '))+'"></label>'+
  '<label class="load40-pair"><input type="checkbox" name="load40_pair" '+(inv.hasPair?'checked':'')+'> Tengo un par de mancuernas de cada peso indicado</label>'+
  '<p class="footnote">Las máquinas se recuerdan de forma individual tras una primera confirmación. No se supone que dos máquinas de gimnasio tengan la misma carga.</p>';
 const previous=form.querySelector('.equipment-modes3880')||form.querySelector('.legacy-equipment3880');
 if(previous)previous.insertAdjacentElement('afterend',block);else form.appendChild(block);
 const selected=form.querySelector('input[name="equipmentModes3880"][value="db"]');
 block.hidden=selected?!selected.checked:!modes(profile).includes('db');
 for(const box of form.querySelectorAll('input[name="equipmentModes3880"]')){
  const before=box.getAttribute('onchange')||'';
  box.setAttribute('onchange',before+';HunterLoadProgress40.change(this.form)');
 }
 return wrap.innerHTML;
}
function captureForm(form,profileBefore){
 const inv=fromProfileForm(form,profileBefore);
 if(inv.error)return inv;
 const old=inventory(profileBefore);
 return {value:inv,changed:JSON.stringify(inv)!==JSON.stringify(old)};
}
function attachProfile(){
 if(typeof profileForm!=='function'||typeof submitProfile!=='function')return;
 const priorProfile=profileForm;
 profileForm=function(){return profilePanel(priorProfile.apply(this,arguments));};
 const priorSubmit=submitProfile;
 submitProfile=function(ev){
  const f=ev?.target;
  if(f?.id!=='profileForm'||!f.querySelector('.hunter-load40'))return priorSubmit.apply(this,arguments);
  const oldProfile=state?.profile?JSON.parse(JSON.stringify(state.profile)):null;
  const parsed=captureForm(f,oldProfile||{});
  if(parsed.error){ev.preventDefault();if(typeof toast==='function')toast(parsed.error);return false;}
  const d=root.Engine?.dateKey?.(),oldLog=d&&state?.logs?.[d]?JSON.parse(JSON.stringify(state.logs[d])):null;
  const oldDay=d&&state?.cycles?.flatMap(c=>c.days||[]).find(x=>x.date===d);
  const oldDayCopy=oldDay?JSON.parse(JSON.stringify(oldDay)):null;
  const result=priorSubmit.apply(this,arguments);
  if(state?.profile&&parsed.changed&&state.profile!==oldProfile){
   state.profile.loadInventory40=parsed.value;
   if(typeof save==='function')save();
   // La V38.29 conserva entrenamiento ya iniciado o completado. Aplicar
   // la misma política cuando cambió sólo el inventario V40.
   if(root.HunterProfile3829?.regenerate&&oldProfile){
    root.HunterProfile3829.regenerate(oldProfile,oldLog,oldDayCopy);
   }
   if(typeof render==='function')render();
  }
  return result;
 };
}
function loadForm(date,html){
 if(typeof html!=='string'||!html.includes('dp-form3870')||html.includes('data-hunter-load40'))return html;
 const log=state?.logs?.[date];if(!log?.complete)return html;
 const p=state.profile||{},inv=inventory(p),seen=new Set(),parts=[];
 for(const item of log.items||[]){
  if(seen.has(item.id))continue;seen.add(item.id);
  const ex=root.Engine?.byId?.(item.id),d=details(ex);if(!d.kind||!completed(log,item.id).length)continue;
  const previous=lastLoad(state.logs||{},ex,date),preplanned=num(item.plannedKg40)||previous?.kg||null;
  const label=ex.name||item.id;
  const chosen=log.afterFeedback3870?.loadEvidence40?.[item.id]?.kg||'';
  const unit=d.kind==='db'?'kg por mancuerna':'kg del equipo';
  parts.push('<label>'+escape(label)+' <small>('+unit+')</small><input type="number" name="load40_'+encodeURIComponent(item.id)+'" min="0" step="0.25" max="1000" value="'+escape(chosen)+'" placeholder="'+(preplanned===null?'Primera carga utilizada':'Dejar vacío si se confirmó la prevista')+'"></label>'+
   '<small class="load40-last">'+(preplanned!==null?'Referencia recordada: '+preplanned+' kg':'Aún no hay peso confirmado para este ejercicio')+'</small>'+
   (d.kind==='gym'?'<label>Otro escalón disponible en esta máquina (solo si lo conoces) <input type="number" name="load40_next_'+encodeURIComponent(item.id)+'" min="0" step="0.25" max="1000" placeholder="Opcional: kg que muestra la máquina"></label>':''));
 }
 if(!parts.length)return html;
 const field='<fieldset class="hunter-load40-feedback" data-hunter-load40="true"><legend>Cargas realmente utilizadas · V40</legend>'+
  '<p>Hunter recuerda tus cargas. Si utilizaste las previstas, marca la confirmación general; si cambiaste algún peso, escribe solo la excepción. Las cargas no confirmadas no se inventan.</p>'+
  '<label class="load40-pair"><input type="checkbox" name="load40_confirm_all" value="1"> Utilicé las cargas previstas en todos los ejercicios con peso</label>'+
  '<details><summary>Registrar primera carga o corregir una excepción</summary>'+parts.join('')+'</details></fieldset>';
 const button='<button type="submit" class="btn primary full"';
 return html.includes(button)?html.replace(button,field+button):html.replace('</form>',field+'</form>');
}
function attachQuestionnaire(){
 if(typeof capacityForm13==='function'){
  const old=capacityForm13;
  capacityForm13=function(date){return loadForm(date,old.apply(this,arguments));};
 }
 if(!root.HunterDailyProgress3870?.submit)return;
 const prior=root.HunterDailyProgress3870;
 root.HunterDailyProgress3870=Object.freeze({...prior,
  questionnaire(date){return loadForm(date,prior.questionnaire(date));},
  submit(event,date){
   const f=event?.target,log=state?.logs?.[date];if(!f||!log)return prior.submit(event,date);
   const input=new FormData(f),confirmAll=input.get('load40_confirm_all')==='1',evidence={},gymUpdates={},errors=[];
   const seen=new Set();
   for(const item of log.items||[]){
    if(seen.has(item.id))continue;seen.add(item.id);
    const ex=root.Engine?.byId?.(item.id),d=details(ex);if(!d.kind||!completed(log,item.id).length)continue;
    const typed=input.get('load40_'+encodeURIComponent(item.id));
    const isTyped=typed!==null&&String(typed).trim()!=='';
    const previous=lastLoad(state.logs||{},ex,date),remembered=num(item.plannedKg40)||previous?.kg||null;
    let kg=isTyped?num(typed):confirmAll?remembered:null;
    if(isTyped&&kg===null)errors.push(ex.name||item.id);
    if(kg!==null){evidence[item.id]={kg,unit:d.unit,source:isTyped?'corregida':'confirmada'};}
    if(d.kind==='gym'){
     const nextRaw=input.get('load40_next_'+encodeURIComponent(item.id));
     if(nextRaw!==null&&String(nextRaw).trim()!==''){
      const next=num(nextRaw);if(next===null)errors.push('el siguiente escalón de '+(ex.name||item.id));
      else gymUpdates[item.id]=distinct([...(inventory(state?.profile).gymByExercise[item.id]||[]),next,...(kg!==null?[kg]:[])]);
     }else if(kg!==null){gymUpdates[item.id]=distinct([...(inventory(state?.profile).gymByExercise[item.id]||[]),kg]);}
    }
   }
   if(errors.length){event.preventDefault();if(typeof toast==='function')toast('Revisa el peso indicado en '+errors.join(', '));return false;}
   const result=prior.submit(event,date);
   if(result&&state?.logs?.[date]?.afterFeedback3870){
    const actualLog=state.logs[date];
    const q=actualLog.afterFeedback3870;
    q.loadEvidence40={...(q.loadEvidence40||{}),...evidence};
    if(Object.keys(gymUpdates).length){
     const old=inventory(state.profile);
     state.profile.loadInventory40={...old,gymByExercise:{...old.gymByExercise,...gymUpdates}};
    }
    for(const item of actualLog.items||[]){
     const v=evidence[item.id];if(!v)continue;
     for(const a of item.actual||[]){if(a.done===true&&num(a.value)!==null&&num(a.kg)===null)a.kg=v.kg;}
    }
    prior.invalidateFuture?.(date);
    if(typeof save==='function')save();
   }
   return result;
  }
 });
}
const previousApply=H.applyItems;
root.HunterUnifiedProgress39=Object.freeze({...H,applyItems});
attachProfile();attachQuestionnaire();
root.HunterLoadProgress40=Object.freeze({version:'40.0',inventory,available,classify,details,confirmed,history,lastLoad,readyForNext,progressItem,applyItems,readWeights,fromProfileForm,loadForm,
 change(form){const selected=form?.querySelector('input[name="equipmentModes3880"][value="db"]');const panel=form?.querySelector('.hunter-load40');if(panel)panel.hidden=selected?!selected.checked:true;}});
})(window,document);
