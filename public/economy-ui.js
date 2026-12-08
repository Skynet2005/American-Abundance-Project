"use strict";
const A=AAPStress,$=id=>document.getElementById(id);
const controls=[...document.querySelectorAll("[data-control]")];
const fmt=(n,d=1)=>Number(n).toLocaleString("en-US",{maximumFractionDigits:d});
const money=n=>(n<0?"−":"")+"$"+fmt(Math.abs(n),0);
const signed=n=>(n>0?"+":"")+money(n);
const billions=n=>(n<0?"−":"")+"$"+fmt(Math.abs(n),1)+"B";
const signedB=n=>(n>0?"+":"")+billions(n);
const readableB=n=>Math.abs(n)>=1000?(n<0?"−":"")+"$"+fmt(Math.abs(n)/1000,2)+" trillion":(n<0?"−":"")+"$"+fmt(Math.abs(n),1)+" billion";
const pct=n=>fmt(n)+"%";
function renderChart(r){
  const svg=$("stress-chart"),w=520,h=220,left=50,top=16,right=12,bottom=28;
  const min=Math.max(0,Math.floor(Math.min(...r.debt,...r.baseDebt,...r.shockDebt)/20)*20-20),max=Math.max(min+40,Math.ceil(Math.max(...r.debt,...r.baseDebt,...r.shockDebt)/20)*20+10);
  const x=i=>left+i*(w-left-right)/(r.debt.length-1),y=v=>top+(max-v)/(max-min)*(h-top-bottom);
  svg.replaceChildren();
  function elem(tag,attr,content){const el=document.createElementNS("http://www.w3.org/2000/svg",tag);Object.entries(attr).forEach(([k,v])=>el.setAttribute(k,v));if(content!==undefined)el.textContent=content;svg.append(el);return el;}
  for(let i=0;i<=4;i++){const v=min+(max-min)*i/4;elem("line",{x1:left,x2:w-right,y1:y(v),y2:y(v),stroke:"#d2d9d8"});elem("text",{x:left-6,y:y(v)+4,"text-anchor":"end",fill:"#44566a","font-size":11},fmt(v,0)+"%");}
  for(const [values,color,dash] of [[r.baseDebt,"#687789","2 6"],[r.shockDebt,"#934a24","7 4"],[r.debt,"#28756d",""]])elem("polyline",{points:values.map((v,i)=>x(i)+","+y(v)).join(" "),fill:"none",stroke:color,"stroke-width":3,"stroke-dasharray":dash});
  elem("text",{x:left,y:h-5,fill:"#44566a","font-size":12},"Today");
  elem("text",{x:w-right,y:h-5,"text-anchor":"end",fill:"#44566a","font-size":12},"Year "+(r.debt.length-1));
  svg.setAttribute("aria-label","Debt-to-GDP: reference "+pct(r.baseDebt.at(-1))+", same shock without new policy "+pct(r.shockDebt.at(-1))+", with new measures "+pct(r.debt.at(-1)));
}
function update(){
  const args={};
  for(const c of controls){
    args[c.dataset.control]=Number(c.value);
    const value=c.dataset.control==="eligible"?(c.value==="1"?"Yes":"No"):c.dataset.unit==="money"?money(+c.value):c.dataset.unit==="billion"?billions(+c.value):fmt(+c.value)+(c.dataset.unit||"");
    $(c.id+"-value").textContent=value;c.setAttribute("aria-valuetext",value);
  }
  const r=A.simulate(args);
  const outputs={shockResidual:signed(r.shockResidual),policyHouseholdGain:signed(r.policyHouseholdGain),shockIncome:money(r.shockIncome),policySavings:money(r.policySavings),shockImpact:signedB(r.shockImpact),policyImpact:signedB(r.policyImpact),requiredOffsets:billions(r.requiredOffsets),shockDebt:pct(r.shockDebt.at(-1)),policyDebtGap:(r.debt.at(-1)-r.shockDebt.at(-1)>0?"+":"")+fmt(r.debt.at(-1)-r.shockDebt.at(-1))+" pp",jobs:fmt(r.jobs)+"M",hours:pct(r.hoursIndex*100),capacity:pct(r.capacityIndex*100),wageBefore:billions(r.wageBefore),wageAfter:billions(r.wageAfter),wageReceipts:signedB(r.wageReceipts),profitReceipts:signedB(r.profitReceipts),transfers:billions(r.transfers),program:billions(args.program),offset:billions(args.offset),annualImpact:signedB(r.annualImpact),baseDebt:pct(r.baseDebt.at(-1)),debt:pct(r.debt.at(-1)),debtGap:(r.debt.at(-1)-r.baseDebt.at(-1)>0?"+":"")+fmt(r.debt.at(-1)-r.baseDebt.at(-1))+" pp",assetAfter:money(r.assetAfter),capitalBefore:money(r.capitalBefore),capitalAfter:money(r.capitalAfter),beforeIncome:money(r.beforeIncome),afterLabor:money(r.afterLabor),benefit:money(r.benefit),afterIncome:money(r.afterIncome),beforeExpenses:money(r.beforeExpenses),afterExpenses:money(r.afterExpenses),beforeResidual:signed(r.beforeResidual),afterResidual:signed(r.afterResidual),residualChange:signed(r.residualChange),runway:r.runway===null?"No modeled shortfall":fmt(r.runway)+" months",contractBurden:r.contractBurden===null?"No income":pct(r.contractBurden)};
  Object.entries(outputs).forEach(([k,v])=>{$("out-"+k).textContent=v});
  $("out-afterResidual").closest(".stress-tile").classList.toggle("negative",r.afterResidual<0);
  $("out-annualImpact").closest(".stress-tile").classList.toggle("negative",r.annualImpact<0);
  const capacityDelta=(r.capacityIndex-1)*100;
  const change=Math.abs(capacityDelta)<.05?"Potential output is roughly unchanged":`Potential output ${capacityDelta>0?"rises":"falls"} by ${pct(Math.abs(capacityDelta))}`;
  const household=r.afterResidual<0?`this example family is short ${money(-r.afterResidual)} each month`:`this example family has ${money(r.afterResidual)} left each month`;
  const budget=r.annualImpact<0?`the annual federal budget worsens by ${readableB(-r.annualImpact)}`:r.annualImpact>0?`the annual federal balance improves by ${readableB(r.annualImpact)}`:"the annual federal balance is unchanged";
  $("stress-summary").textContent=`${change}. In this scenario, ${household} after essentials (versus ${money(r.beforeResidual)} before), and ${budget} while the shock lasts.`;
  $("out-shockResidual").closest(".stress-tile").classList.toggle("negative",r.shockResidual<0);
  const rows=A.sensitivity(args);
  $("sensitivity-body").replaceChildren(...rows.map((row,i)=>{
    const tr=document.createElement("tr"),th=document.createElement("th");
    th.scope="row";th.textContent=["−10 pp","As entered","+10 pp"][i];tr.append(th);
    row.forEach((v,j)=>{const td=document.createElement("td");td.textContent=signedB(v);if(i===1&&j===1)td.classList.add("sensitivity-current");td.classList.toggle("negative-text",v<0);tr.append(td)});return tr;
  }));
  renderChart(r);
}
function loadPreset(name){
  const values={...A.defaults,...A.presets[name]};
  $("household-profile").value="custom";
  controls.forEach(c=>{c.value=values[c.dataset.control]});
  document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.preset===name)));
  $("preset-label").textContent=document.querySelector('[data-preset="'+name+'"]').textContent+" · hypothetical assumptions";
  const descriptions={
    augmentation:"AI mainly helps employees produce more. Businesses grow and create enough new positions to offset jobs lost.",
    localized:"Some industries or communities are hit harder than others, even as the national economy continues.",
    displacement:"A broad decline in paid work and wages leaves many households under pressure, even if productive capacity improves.",
    crash:"A slowdown in the economy combines with a market decline, lower profits and job losses.",
    supply:"Even if technology improves, rising costs for necessities such as power and housing squeeze family budgets.",
    acceleration:"Rapid productivity gains make some essentials cheaper, but major job and wage losses can still leave households and public finances worse off. Abundance does not guarantee that families can afford it.",
    autonomous:"A deliberately extreme case: little paid work, independent machine-driven output and major financing and household gaps. It tests the breakdown of labor-linked production, not when or whether this will occur."
  };
  $("scenario-description").textContent=descriptions[name]||"Explore the selected set of hypothetical assumptions.";
  update();
}
$("household-profile").addEventListener("change",e=>{
  const profile=A.households[e.target.value];if(profile){controls.forEach(c=>{if(Object.hasOwn(profile,c.dataset.control))c.value=profile[c.dataset.control]});update();}
});
controls.forEach(c=>c.addEventListener("input",()=>{if(Object.values(A.households).some(h=>Object.hasOwn(h,c.dataset.control)))$("household-profile").value="custom";document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed","false"));$("preset-label").textContent="Custom scenario · hypothetical assumptions";$("scenario-description").textContent="You have changed the selected scenario. The results now reflect your assumptions.";update()}));
document.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>loadPreset(b.dataset.preset)));
$("reset-stress").addEventListener("click",()=>loadPreset("displacement"));
const initialPreset=new URLSearchParams(location.search).get("scenario");
loadPreset(initialPreset&&Object.hasOwn(A.presets,initialPreset)?initialPreset:"displacement");
