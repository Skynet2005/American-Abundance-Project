"use strict";
const $=id=>document.getElementById(id);
const M=AbundanceModels;
const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n);
const num=n=>Number(n).toLocaleString("en-US",{maximumFractionDigits:1});
const signed=n=>n<0?"−"+money(-n):n>0?"+"+money(n):money(0);
const pct=n=>num(n)+"%";
const signedPct=n=>(n>0?"+":n<0?"−":"")+pct(Math.abs(n));
const billion=n=>money(n)+"B"; // billion-dollar input
const compactB=n=>Math.abs(n)>=1000?(n<0?"−":"")+"$"+num(Math.abs(n)/1000)+"T":(n<0?"−":"")+"$"+num(Math.abs(n))+"B";
const text=(id,value)=>{$(id).textContent=value};
const val=id=>Number($(id).value);
const format={money, pct, signedpct:signedPct, billions:billion, millions:n=>num(n)+"M",years:n=>num(n)+" yrs"};
function rangeState(panel){
  panel.querySelectorAll('input[type="range"]').forEach(input=>{
    const formatted=(format[input.dataset.format]||num)(Number(input.value));
    text(input.id+"-value",formatted);
    input.setAttribute("aria-valuetext",formatted);
  });
}
function comparison(n){
  if(n===null)return "No flexible expenses";
  if(n<-100)return "More than 100% (infeasible)";
  return signedPct(n);
}
function plot(id,values,formatter){
  const host=$(id); host.replaceChildren();
  const w=420,h=138,pad=12,max=Math.max(1,...values);
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox",`0 0 ${w} ${h}`); svg.setAttribute("role","img");
  svg.setAttribute("aria-label",`Balance over ${values.length-1} years, from ${formatter(values[0])} to ${formatter(values.at(-1))}`);
  const points=values.map((v,i)=>[pad+(w-2*pad)*i/(values.length-1),h-pad-(h-2*pad)*v/max]);
  const line=document.createElementNS(svg.namespaceURI,"polyline");
  line.setAttribute("points",points.map(p=>p.join(",")).join(" "));line.setAttribute("fill","none");line.setAttribute("stroke","#28756d");line.setAttribute("stroke-width","3");
  const area=document.createElementNS(svg.namespaceURI,"polygon");
  area.setAttribute("points",`${pad},${h-pad} ${points.map(p=>p.join(",")).join(" ")} ${w-pad},${h-pad}`);area.setAttribute("fill","#28756d");area.setAttribute("fill-opacity",".12");
  svg.append(area,line);
  const caption=document.createElement("div");caption.className="chart-caption";caption.textContent=`Year 0: ${formatter(values[0])}  ·  Year ${values.length-1}: ${formatter(values.at(-1))}`;
  host.append(svg,caption);
}
function household(){
  const r=M.household({income:val("hh-income"),fixed:val("hh-debt"),flex:["hh-rent","hh-health","hh-child","hh-food","hh-other"].reduce((sum,id)=>sum+val(id),0),wageDrop:val("wage-drop"),costChange:val("cost-drop"),support:val("hh-support")});
  text("hh-before-income",money(val("hh-income")));text("hh-before-expense",money(r.beforeExpense));text("hh-before-surplus",signed(r.beforeSurplus));
  text("after-income",money(r.afterIncome));text("hh-fixed",money(val("hh-debt")));text("hh-flex",money(r.afterFlex));text("after-expenses",money(r.afterExpense));text("after-surplus",signed(r.surplus));
  text("surplus-message",r.surplus<0?"Monthly spending exceeds resources.":r.surplus===0?"Income just covers expenses.":"Monthly income exceeds expenses.");
  $("after-surplus").closest(".result-box").classList.toggle("negative",r.surplus<0);
  text("hh-break",comparison(r.breakEven));text("required-drop",comparison(r.preserve));
}
function fund(){
  const r=M.fund({start:val("fund-start"),contribution:val("fund-contribution"),years:val("fund-years"),nominal:val("fund-return"),inflation:val("fund-inflation"),payout:val("fund-draw"),wait:val("fund-payout-start"),shock:val("fund-shock")});
  text("fund-in",compactB(r.invested));text("fund-real-return",signedPct(r.rate*100));text("fund-size-value",compactB(r.balance));text("fund-paid",compactB(r.paid));text("fund-year",compactB(r.target));
  text("fund-needed",r.needed===null?"No finite fund at 0% draw":"$"+num(r.needed)+"T");
  text("fund-month",money(r.potential*1e9/260e6/12));
  text("fund-note",r.eligible?"Limited by smoothed draw and real-capital guardrail.":"Payouts have not begun under these settings.");
  plot("fund-chart",r.history,compactB);
}
function income(){
  const r=M.income({earned:val("earned"),nonlabor:val("floor-nonlabor"),max:val("floor-max"),taper:val("floor-taper"),tax:val("floor-tax"),other:val("floor-other"),otherTaper:val("floor-other-taper")});
  text("income-earned",money(val("earned")));text("income-nonlabor",money(val("floor-nonlabor")));text("floor-tax-due","−"+money(r.taxes));text("income-payment",money(r.payment));text("floor-other-left",money(r.remaining));text("income-total",money(r.total));
  text("floor-without",money(r.withoutFloor));text("floor-without-gain",signed(r.withoutFloorGain));text("floor-incentive",r.gain<=0?"Warning: extra earnings do not improve modeled resources.":r.emtr>60?"Warning: more than 60% of the next $1,000 is lost to modeled taxes and benefit reductions.": "The example meets the proposed combined-loss target of 60% or less for this increment.");text("floor-gain",signed(r.gain));text("floor-emtr",pct(r.emtr));text("floor-zero",r.zeroAt===null?"No phaseout":money(r.zeroAt));
}
function work(){
  const r=M.work({productivity:val("productivity"),demand:val("work-demand"),wage:val("work-wage"),profit:val("work-gain"),share:val("work-share")});
  text("workers",num(r.workers));text("hours",num(r.hours));$("worker-bar").style.width=Math.min(100,r.factor*50)+"%";$("hours-bar").style.width=Math.min(100,r.factor*50)+"%";
  text("work-original-pay",money(r.originalPay));text("work-new-pay",money(r.newPay));text("work-keep-rate",money(r.keepRate));text("work-profit",money(r.profitPerWorker));text("work-total",money(r.total));
}
function fiscal(){
  const r=M.fiscal({recipients:val("fiscal-recipients"),monthly:val("fiscal-month"),fund:val("fiscal-fund"),other:val("fiscal-other"),offset:val("fiscal-revenue"),primary:val("fiscal-primary"),interest:val("fiscal-interest"),growth:val("fiscal-growth"),years:val("fiscal-years")});
  text("fiscal-transfer",compactB(r.transfer));text("fiscal-cost",compactB(r.cost));text("fiscal-offset",compactB(val("fiscal-revenue")));text("fiscal-net",compactB(r.net));text("fiscal-new-deficit",compactB(r.deficit));
  text("fiscal-debt-ratio",pct(r.ratio));text("fiscal-base-ratio",pct(r.baseRatio));text("fiscal-end-debt",compactB(r.endDebt));
  text("fiscal-warning",r.net>0?"New commitments exceed entered recurring funding.":r.net<0?"Entered recurring offsets exceed new costs.":"Entered recurring funding matches new costs.");
}
function youth(){
  const r=M.youth({seed:val("youth-seed"),monthly:val("youth-month"),years:val("youth-years"),nominal:val("youth-return"),inflation:val("youth-inflation"),fees:val("youth-fees"),shock:val("youth-shock")});
  text("youth-in",money(r.invested));text("youth-real",signedPct(r.rate*100));text("youth-balance",money(r.balance));text("youth-gain",signed(r.gain));plot("youth-chart",r.history,money);
}
function employment(){
  const r=M.employment({displaced:val("jobs-displaced"),created:val("jobs-created"),wage:val("jobs-start-wage"),retainedChange:val("jobs-retained-wage"),newRelative:val("jobs-new-wage")});
  text("jobs-before",num(r.base)+"M");text("jobs-retained",num(r.retained)+"M");text("jobs-after",num(r.after)+"M");text("jobs-net",(r.net>0?"+":"")+num(r.net)+"M");
  text("jobs-income-change",signedPct(r.incomeChange));text("jobs-message",r.net<0?"Fewer positions than at baseline.":r.net===0?"Same total positions, potentially different wages.":"More positions than at baseline.");
  text("jobs-before-income",compactB(r.beforeIncome/1e9));text("jobs-after-income",compactB(r.afterIncome/1e9));
}
const models={household,fund,income,work,fiscal,youth,employment};
Object.entries(models).forEach(([key,fn])=>{
  const panel=$(key), inputs=[...panel.querySelectorAll('input[type="range"]')];
  const update=()=>{rangeState(panel);fn()};
  inputs.forEach(input=>input.addEventListener("input",update));
  panel.querySelector("[data-reset]").addEventListener("click",()=>{inputs.forEach(input=>input.value=input.defaultValue);update()});
  update();
});
const tabs=[...document.querySelectorAll("[role=tab]")];
function showTab(id,focus=false){
  tabs.forEach(tab=>{const active=tab.dataset.tab===id;tab.setAttribute("aria-selected",String(active));tab.tabIndex=active?0:-1;$(tab.dataset.tab).hidden=!active;if(active&&focus){tab.focus();tab.scrollIntoView({block:"nearest",inline:"nearest"})}});
}
tabs.forEach((tab,index)=>{tab.addEventListener("click",()=>showTab(tab.dataset.tab));tab.addEventListener("keydown",e=>{const key=e.key;if(!["ArrowRight","ArrowLeft","Home","End"].includes(key))return;e.preventDefault();const next=key==="Home"?0:key==="End"?tabs.length-1:(index+(key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;showTab(tabs[next].dataset.tab,true)})});
function revealTarget(id){
  const target=$(id);
  if(!target)return false;
  let revealed=false;
  if(tabs.some(t=>t.dataset.tab===id)){showTab(id);revealed=true}
  const group=target.closest(".source-group");
  if(group&&!group.open){group.open=true;revealed=true}
  return revealed;
}
function revealHash(){const id=location.hash.slice(1);if(revealTarget(id)){requestAnimationFrame(()=>$(id).scrollIntoView({block:"start",behavior:"auto"}))}}
window.addEventListener("hashchange",revealHash);revealHash();
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener("click",()=>{const id=a.getAttribute("href").slice(1);revealTarget(id);$("navlinks").classList.remove("open");$("menu-button").setAttribute("aria-expanded","false")}));
$("menu-button").addEventListener("click",()=>{const open=$("navlinks").classList.toggle("open");$("menu-button").setAttribute("aria-expanded",String(open))});
const canonical=document.querySelector('meta[property="og:url"]').content;const shareTitle="The American Abundance Project";const shareText="What kind of world will our children inherit as AI changes work? A practical American framework for prosperity, ownership and freedom.";
async function copyLink(){try{await navigator.clipboard.writeText(canonical);text("share-feedback","Link copied.");return true}catch{const field=document.createElement("textarea");field.value=canonical;field.setAttribute("readonly","");field.style.position="fixed";field.style.opacity="0";document.body.append(field);field.select();let ok=false;try{ok=document.execCommand("copy")}catch{}field.remove();if(ok){text("share-feedback","Link copied.");return true}text("share-feedback","Copy this address: "+canonical);return false}}
async function share(){if(navigator.share){try{await navigator.share({title:shareTitle,text:shareText,url:canonical});return}catch(error){if(error.name==="AbortError")return}}const ok=await copyLink();if(ok){document.querySelectorAll(".share-button").forEach(b=>{const previous=b.innerHTML;b.textContent="Link copied";setTimeout(()=>b.innerHTML=previous,1800)})}}
document.querySelectorAll(".share-button").forEach(b=>b.addEventListener("click",share));document.querySelectorAll(".copy-button").forEach(b=>b.addEventListener("click",async()=>{if(await copyLink()){b.textContent="Link copied";setTimeout(()=>b.textContent="Copy link",1800)}}));
let pending=false;function updateScroll(){const max=document.documentElement.scrollHeight-window.innerHeight;$("progress").style.width=(max>0?Math.max(0,Math.min(100,window.scrollY/max*100)):0)+"%";const links=[...document.querySelectorAll('nav a[href^="#"]')];let current=null;for(const a of links){const target=document.querySelector(a.getAttribute("href"));if(target&&target.getBoundingClientRect().top<=130)current=a}links.forEach(a=>a.classList.toggle("active",a===current));pending=false}
window.addEventListener("scroll",()=>{if(!pending){pending=true;requestAnimationFrame(updateScroll)}},{passive:true});updateScroll();
