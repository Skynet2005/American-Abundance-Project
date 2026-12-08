"use strict";
const A=AAPStress,$=id=>document.getElementById(id);
const controls=[...document.querySelectorAll("[data-control]")];
const fmt=(n,d=1)=>Number(n).toLocaleString("en-US",{maximumFractionDigits:d});
const money=n=>(n<0?"−":"")+"$"+fmt(Math.abs(n),0);
const signed=n=>(n>0?"+":"")+money(n);
const billions=n=>(n<0?"−":"")+"$"+fmt(Math.abs(n),1)+"B";
const signedB=n=>(n>0?"+":"")+billions(n);
const pct=n=>fmt(n)+"%";
function renderChart(r){
  const svg=$("stress-chart"),w=520,h=220,left=50,top=16,right=12,bottom=28;
  const min=Math.max(0,Math.floor(Math.min(...r.debt,...r.baseDebt)/20)*20-20),max=Math.max(min+40,Math.ceil(Math.max(...r.debt,...r.baseDebt)/20)*20+10);
  const x=i=>left+i*(w-left-right)/(r.debt.length-1),y=v=>top+(max-v)/(max-min)*(h-top-bottom);
  svg.replaceChildren();
  function elem(tag,attr,content){const el=document.createElementNS("http://www.w3.org/2000/svg",tag);Object.entries(attr).forEach(([k,v])=>el.setAttribute(k,v));if(content!==undefined)el.textContent=content;svg.append(el);return el;}
  for(let i=0;i<=4;i++){const v=min+(max-min)*i/4;elem("line",{x1:left,x2:w-right,y1:y(v),y2:y(v),stroke:"#d2d9d8"});elem("text",{x:left-6,y:y(v)+4,"text-anchor":"end",fill:"#44566a","font-size":11},fmt(v,0)+"%");}
  for(const [values,color,dash] of [[r.baseDebt,"#687789","6 4"],[r.debt,"#28756d",""]])elem("polyline",{points:values.map((v,i)=>x(i)+","+y(v)).join(" "),fill:"none",stroke:color,"stroke-width":3,"stroke-dasharray":dash});
  elem("text",{x:left,y:h-5,fill:"#44566a","font-size":12},"Today");
  elem("text",{x:w-right,y:h-5,"text-anchor":"end",fill:"#44566a","font-size":12},"Year "+(r.debt.length-1));
  svg.setAttribute("aria-label","Debt-to-GDP: baseline "+pct(r.baseDebt.at(-1))+", transition "+pct(r.debt.at(-1)));
}
function update(){
  const args={};
  for(const c of controls){
    args[c.dataset.control]=Number(c.value);
    const value=c.dataset.control==="eligible"?(c.value==="1"?"Yes":"No"):c.dataset.unit==="money"?money(+c.value):c.dataset.unit==="billion"?billions(+c.value):fmt(+c.value)+(c.dataset.unit||"");
    $(c.id+"-value").textContent=value;c.setAttribute("aria-valuetext",value);
  }
  const r=A.simulate(args);
  const outputs={jobs:fmt(r.jobs)+"M",hours:pct(r.hoursIndex*100),capacity:pct(r.capacityIndex*100),wageBefore:billions(r.wageBefore),wageAfter:billions(r.wageAfter),wageReceipts:signedB(r.wageReceipts),profitReceipts:signedB(r.profitReceipts),transfers:billions(r.transfers),program:billions(args.program),offset:billions(args.offset),annualImpact:signedB(r.annualImpact),baseDebt:pct(r.baseDebt.at(-1)),debt:pct(r.debt.at(-1)),debtGap:(r.debt.at(-1)-r.baseDebt.at(-1)>0?"+":"")+fmt(r.debt.at(-1)-r.baseDebt.at(-1))+" pp",assetAfter:money(r.assetAfter),capitalBefore:money(r.capitalBefore),capitalAfter:money(r.capitalAfter),beforeIncome:money(r.beforeIncome),afterLabor:money(r.afterLabor),benefit:money(r.benefit),afterIncome:money(r.afterIncome),beforeExpenses:money(r.beforeExpenses),afterExpenses:money(r.afterExpenses),beforeResidual:signed(r.beforeResidual),afterResidual:signed(r.afterResidual),residualChange:signed(r.residualChange),runway:r.runway===null?"No modeled shortfall":fmt(r.runway)+" months",contractBurden:r.contractBurden===null?"No income":pct(r.contractBurden)};
  Object.entries(outputs).forEach(([k,v])=>{$("out-"+k).textContent=v});
  $("out-afterResidual").closest(".stress-tile").classList.toggle("negative",r.afterResidual<0);
  $("out-annualImpact").closest(".stress-tile").classList.toggle("negative",r.annualImpact<0);
  $("stress-summary").textContent=(r.capacityIndex>1?"Modeled output capacity rises":"Modeled output capacity does not rise")+"; "+(r.afterResidual<r.beforeResidual?"this family's surplus falls":"this family's surplus holds or improves")+"; "+(r.annualImpact<0?"the federal balance deteriorates.":"the federal balance holds or improves.");
  renderChart(r);
}
function loadPreset(name){
  const values={...A.defaults,...A.presets[name]};
  controls.forEach(c=>{c.value=values[c.dataset.control]});
  document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.preset===name)));
  $("preset-label").textContent=document.querySelector('[data-preset="'+name+'"]').textContent+" · hypothetical assumptions";
  update();
}
controls.forEach(c=>c.addEventListener("input",()=>{document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed","false"));$("preset-label").textContent="Custom scenario · hypothetical assumptions";update()}));
document.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>loadPreset(b.dataset.preset)));
$("reset-stress").addEventListener("click",()=>loadPreset("displacement"));
loadPreset("displacement");
