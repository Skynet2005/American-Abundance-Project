/* Illustrative stock/flow scenario model; no forecast, data collection or network calls. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;else root.AAPStress=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const BASE={jobs:160,annualWage:62500,hour:40,gdp:32000,debt:32000,profit:2500}; // millions of positions, USD, billions of USD. Rounded illustrative values.
  const defaults={productivity:30,autonomous:0,displaced:24,created:6,hours:-5,wage:-5,newWage:80,profitDelta:1000,wageTax:20,profitTax:20,recipients:20,monthly:600,program:20,offset:0,interest:4,growth:4,primary:2.6,duration:5,years:10,hhWage:5500,existingCash:0,policySavings:0,hhLoss:20,assets:100000,yield:3,marketShock:0,liquid:15000,contract:1800,housing:800,health:500,child:600,energy:400,food:650,other:400,housingChange:-5,healthChange:0,childChange:0,energyChange:5,foodChange:-5,otherChange:-5,eligible:1,extraHealth:0};
  const presets={
    augmentation:{productivity:25,displaced:5,created:12,hours:-2,wage:5,newWage:100,profitDelta:500,recipients:0,monthly:0,program:0,hhLoss:0,marketShock:0,housingChange:-5,healthChange:-5,childChange:-5,energyChange:-5,foodChange:-7,otherChange:-5,eligible:0},
    localized:{productivity:15,displaced:8,created:4,hours:0,wage:0,newWage:80,profitDelta:300,recipients:5,monthly:500,program:10,hhLoss:30,marketShock:5,eligible:1,extraHealth:250},
    displacement:{},
    crash:{productivity:10,displaced:35,created:3,hours:-10,wage:-10,newWage:70,profitDelta:-500,recipients:30,monthly:600,program:30,interest:5,growth:2,duration:3,hhLoss:50,marketShock:40,extraHealth:300,housingChange:-5,healthChange:5,childChange:0,energyChange:3,foodChange:0,otherChange:-5},
    supply:{productivity:10,displaced:10,created:3,hours:-4,wage:1,newWage:80,profitDelta:0,recipients:8,monthly:350,program:10,interest:6,growth:5,hhLoss:10,marketShock:15,housingChange:15,healthChange:10,childChange:12,energyChange:30,foodChange:15,otherChange:10},
    acceleration:{productivity:150,displaced:70,created:12,hours:-15,wage:-10,newWage:80,profitDelta:1800,recipients:50,monthly:600,program:30,interest:4,growth:7,hhLoss:45,marketShock:0,housingChange:-35,healthChange:-35,childChange:-25,energyChange:-30,foodChange:-30,otherChange:-35},
    autonomous:{productivity:150,autonomous:160,displaced:150,created:2,hours:-20,wage:-20,newWage:80,profitDelta:1800,recipients:80,monthly:600,program:30,interest:5,growth:5,hhLoss:90,marketShock:20,housingChange:-35,healthChange:-35,childChange:-25,energyChange:-30,foodChange:-30,otherChange:-35}
  };
  // Illustrative budgets, not population-representative or benefit eligibility rules.
  const households={working:{hhWage:5500,existingCash:0,assets:100000,liquid:15000,contract:1800,housing:800,health:500,child:600,energy:400,food:650,other:400},
    renter:{hhWage:3000,existingCash:0,assets:0,liquid:2000,contract:300,housing:1200,health:250,child:0,energy:250,food:550,other:300},
    caregiver:{hhWage:3500,existingCash:400,assets:10000,liquid:4000,contract:700,housing:1000,health:400,child:900,energy:300,food:600,other:300},
    retiree:{hhWage:500,existingCash:2600,assets:150000,liquid:15000,contract:600,housing:700,health:700,child:0,energy:250,food:500,other:300}};
  function simulate(input={}){
    const a={...defaults,...input};
    const retained=BASE.jobs-a.displaced,jobs=retained+a.created,hourFactor=1+a.hours/100,wageFactor=1+a.wage/100;
    const hoursIndex=jobs/BASE.jobs*hourFactor;
    const wageBefore=BASE.jobs*BASE.annualWage/1000;
    const wageAfter=(retained*wageFactor+a.created*a.newWage/100)*BASE.annualWage*hourFactor/1000;
    const wageReceipts=(wageAfter-wageBefore)*a.wageTax/100;
    const profitReceipts=a.profitDelta*a.profitTax/100;
    const transfers=a.recipients*a.monthly*12/1000;
    // positive fiscal impact means improved balance; offsets are distinct recurring receipts/savings.
    const shockImpact=wageReceipts+profitReceipts;
    const policyImpact=a.offset-transfers-a.program;
    const annualImpact=shockImpact+policyImpact;
    const requiredOffsets=transfers+a.program;
    const baseDebt=[BASE.debt/BASE.gdp*100],debt=[baseDebt[0]],shockDebt=[baseDebt[0]];let b=BASE.debt,d=BASE.debt,q=BASE.debt,g=BASE.gdp;
    for(let n=1;n<=a.years;n++){
      g*=1+a.growth/100;
      const primary=g*a.primary/100;
      b=Math.max(0,b*(1+a.interest/100)+primary);
      d=Math.max(0,d*(1+a.interest/100)+primary-(n<=a.duration?annualImpact:0));
      q=Math.max(0,q*(1+a.interest/100)+primary-(n<=a.duration?shockImpact:0));
      baseDebt.push(b/g*100);debt.push(d/g*100);shockDebt.push(q/g*100);
    }
    const assetAfter=a.assets*(1-a.marketShock/100),capitalBefore=a.assets*a.yield/1200,capitalAfter=assetAfter*a.yield/1200;
    const beforeIncome=a.hhWage+capitalBefore+a.existingCash;
    const afterLabor=a.hhWage*(1-a.hhLoss/100)*hourFactor*wageFactor;
    const benefit=a.eligible&&a.recipients>0?a.monthly:0,shockIncome=afterLabor+capitalAfter+a.existingCash,afterIncome=shockIncome+benefit;
    const items=['housing','health','child','energy','food','other'];
    const beforeExpenses=a.contract+items.reduce((sum,k)=>sum+a[k],0);
    const shockExpenses=a.contract+a.extraHealth+items.reduce((sum,k)=>sum+a[k]*(1+a[k+'Change']/100),0);
    const policySavings=Math.min(Math.max(0,a.policySavings),Math.max(0,shockExpenses-a.contract));
    const afterExpenses=shockExpenses-policySavings,shockResidual=shockIncome-shockExpenses;
    const beforeResidual=beforeIncome-beforeExpenses,afterResidual=afterIncome-afterExpenses;
    return {jobs,retained,hoursIndex,capacityIndex:hoursIndex*(1+a.productivity/100)+a.autonomous/100, laborCapacityIndex:hoursIndex*(1+a.productivity/100),wageBefore,wageAfter,wageReceipts,profitReceipts,transfers,annualImpact,shockImpact,policyImpact,requiredOffsets,baseDebt,debt,shockDebt,assetAfter,capitalBefore,capitalAfter,beforeIncome,afterLabor,benefit,afterIncome,beforeExpenses,afterExpenses,beforeResidual,afterResidual,shockResidual,shockIncome,shockExpenses,policySavings,policyHouseholdGain:afterResidual-shockResidual,residualChange:afterResidual-beforeResidual,runway:afterResidual<0?a.liquid/-afterResidual:null,contractBurden:afterIncome>0?a.contract/afterIncome*100:null};
  }
  // Sensitivity: vary modeled wage-bill change and taxable profit change, each independently.
  function sensitivity(input={}){
    const a={...defaults,...input},r=simulate(a);
    return [-10,0,10].map(wagePP=>[-500,0,500].map(profitB=>
      r.annualImpact+(Math.max(0,r.wageAfter+r.wageBefore*(wagePP/100))-r.wageAfter)*(a.wageTax/100)+profitB*(a.profitTax/100)));
  }
  return {BASE,defaults,presets,households,simulate,sensitivity};
});
