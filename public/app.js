"use strict";
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n);
const signed=n=>n<0?"−"+money(-n):"+"+money(n);
const pct=n=>Number(n).toLocaleString("en-US",{maximumFractionDigits:1})+"%";
const text=(id,value)=>{$(id).textContent=value};
function household(){
  const w=Number($("wage-drop").value),c=Number($("cost-drop").value);
  const income=6500*(1-w/100),expense=5500*(1-c/100),surplus=Math.round(income-expense);
  text("wage-value",pct(w));text("cost-value",pct(c));text("after-income",money(income));text("after-expenses",money(expense));text("after-surplus",signed(surplus));text("required-drop",pct(w*6500/5500));
  $("surplus-box").classList.toggle("positive",surplus>=0);
  text("surplus-message",surplus<0?"From a $1,000 surplus to a shortfall.":surplus===1000?"The original surplus is preserved.":surplus>1000?"Higher surplus than the original $1,000.":"Lower surplus than the original $1,000.");
}
function fund(){
  const size=Number($("fund-size").value),rate=Number($("fund-draw").value),annual=size*1e12*rate/100;
  text("fund-size-value","$"+size+"T");text("fund-draw-value",pct(rate));text("fund-month",money(annual/260e6/12));text("fund-year","$"+(annual/1e9).toLocaleString("en-US",{maximumFractionDigits:1})+" billion total annually");text("fund-needed","$"+(3.12/(rate/100)).toLocaleString("en-US",{maximumFractionDigits:1})+"T");
}
function income(){
  const earned=Number($("earned").value),payment=Math.max(0,12000-.5*earned);
  text("earned-value",money(earned));text("income-earned",money(earned));text("income-payment",money(payment));text("income-total",money(earned+payment));
}
function work(){
  const p=Number($("productivity").value),fraction=1/(1+p/100);
  text("prod-value",pct(p));text("workers",(100*fraction).toLocaleString("en-US",{maximumFractionDigits:1}));text("hours",(40*fraction).toLocaleString("en-US",{maximumFractionDigits:1}));$("worker-bar").style.width=fraction*100+"%";$("hours-bar").style.width=fraction*100+"%";
}
[["wage-drop",household],["cost-drop",household],["fund-size",fund],["fund-draw",fund],["earned",income],["productivity",work]].forEach(([id,fn])=>$(id).addEventListener("input",fn));
function reset(id,values,fn){$(id).addEventListener("click",()=>{Object.entries(values).forEach(([key,val])=>$(key).value=val);fn()})}
reset("reset-household",{"wage-drop":30,"cost-drop":15},household);reset("reset-fund",{"fund-size":10,"fund-draw":4},fund);reset("reset-earned",{"earned":16000},income);reset("reset-work",{"productivity":25},work);household();fund();income();work();
const tabs=[...document.querySelectorAll("[role=tab]")];
function showTab(id,focus=false){tabs.forEach(tab=>{const active=tab.dataset.tab===id;tab.setAttribute("aria-selected",active);tab.tabIndex=active?0:-1;$(tab.dataset.tab).hidden=!active;if(active&&focus)tab.focus()})}
tabs.forEach((tab,index)=>{tab.addEventListener("click",()=>showTab(tab.dataset.tab));tab.addEventListener("keydown",e=>{const key=e.key;if(!["ArrowRight","ArrowLeft","Home","End"].includes(key))return;e.preventDefault();const next=key==="Home"?0:key==="End"?tabs.length-1:(index+(key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;showTab(tabs[next].dataset.tab,true)})});
function revealHash(){const id=location.hash.slice(1);if(tabs.some(t=>t.dataset.tab===id)){showTab(id);requestAnimationFrame(()=>$(id).scrollIntoView({block:"start",behavior:"auto"}))}}
window.addEventListener("hashchange",revealHash);revealHash();
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener("click",()=>{const id=a.getAttribute("href").slice(1);if(tabs.some(t=>t.dataset.tab===id))showTab(id);$("navlinks").classList.remove("open");$("menu-button").setAttribute("aria-expanded","false")}));
$("menu-button").addEventListener("click",()=>{const open=$("navlinks").classList.toggle("open");$("menu-button").setAttribute("aria-expanded",String(open))});
const canonical=document.querySelector('meta[property="og:url"]').content;const shareTitle="The American Abundance Project";const shareText="When machines can do the work, how do we ensure Americans share in the wealth? A practical American framework for the AI age.";
async function copyLink(){try{await navigator.clipboard.writeText(canonical);text("share-feedback","Link copied.");return true}catch{const field=document.createElement("textarea");field.value=canonical;field.setAttribute("readonly","");field.style.position="fixed";field.style.opacity="0";document.body.append(field);field.select();let ok=false;try{ok=document.execCommand("copy")}catch{}field.remove();if(ok){text("share-feedback","Link copied.");return true}text("share-feedback","Copy this address: "+canonical);return false}}
async function share(){if(navigator.share){try{await navigator.share({title:shareTitle,text:shareText,url:canonical});return}catch(error){if(error.name==="AbortError")return}}const ok=await copyLink();if(ok){const buttons=document.querySelectorAll(".share-button");buttons.forEach(b=>{const previous=b.innerHTML;b.textContent="Link copied";setTimeout(()=>b.innerHTML=previous,1800)})}}
document.querySelectorAll(".share-button").forEach(b=>b.addEventListener("click",share));document.querySelectorAll(".copy-button").forEach(b=>b.addEventListener("click",async()=>{if(await copyLink()){b.textContent="Link copied";setTimeout(()=>b.textContent="Copy link",1800)}}));
let pending=false;function updateScroll(){const max=document.documentElement.scrollHeight-window.innerHeight;$("progress").style.width=(max>0?Math.max(0,Math.min(100,window.scrollY/max*100)):0)+"%";const links=[...document.querySelectorAll("nav a")];let current=null;for(const a of links){const target=document.querySelector(a.getAttribute("href"));if(target&&target.getBoundingClientRect().top<=130)current=a}links.forEach(a=>a.classList.toggle("active",a===current));pending=false}
window.addEventListener("scroll",()=>{if(!pending){pending=true;requestAnimationFrame(updateScroll)}},{passive:true});updateScroll();
