const {test}=require('node:test');
const assert=require('node:assert/strict');
const A=require('../public/economy-model.js');
const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,`Expected ${a} ≈ ${b}`);
test('neutral labor shock preserves 10T baseline, no budget effect',()=>{
 const r=A.simulate({productivity:0,displaced:0,created:0,hours:0,wage:0,profitDelta:0,recipients:0,program:0,offset:0});
 close(r.wageBefore,10000);close(r.wageAfter,10000);close(r.capacityIndex,1);close(r.annualImpact,0);close(r.debt.at(-1),r.baseDebt.at(-1));close(r.baseDebt.at(-1),126);
});
test('illustrative displacement reproduces $244B budget deterioration',()=>{
 const r=A.simulate({displaced:24,created:0,hours:0,wage:0,profitDelta:1000,recipients:20,monthly:600,program:0,offset:0,wageTax:20,profitTax:20});
 close(r.wageReceipts,-300);close(r.profitReceipts,200);close(r.transfers,144);close(r.annualImpact,-244);assert.ok(r.debt.at(-1)>r.baseDebt.at(-1));
});
test('shock is not extrapolated as perpetual revenue or spending',()=>{
 const a={displaced:24,created:0,hours:0,wage:0,profitDelta:1000,recipients:20,monthly:600,program:0,offset:0,wageTax:20,profitTax:20,years:30};
 assert.ok(A.simulate({...a,duration:1}).debt.at(-1)<A.simulate({...a,duration:30}).debt.at(-1));
});
test('asset value is not monthly income; no relief if excluded or zero recipients',()=>{
 const r=A.simulate({hhWage:6000,hhLoss:20,hours:0,wage:0,assets:100000,yield:3,marketShock:40,eligible:1,recipients:0,contract:2400});
 close(r.assetAfter,60000);close(r.capitalAfter,150);close(r.afterLabor,4800);close(r.benefit,0);close(r.afterIncome,4950);
});
test('separate costs, liquidity and spending shortfall',()=>{
 const r=A.simulate({hhWage:2000,hhLoss:50,assets:0,hours:0,wage:0,eligible:0,contract:1200,housing:600,health:200,child:0,energy:100,food:300,other:0,housingChange:10,healthChange:0,energyChange:20,foodChange:-10,extraHealth:100,liquid:1600});
 close(r.beforeExpenses,2400);close(r.afterExpenses,2550);close(r.afterResidual,-1550);close(r.runway,1600/1550);
});
test('all six presets and no income extremes yield finite outputs, no fake payouts',()=>{
 for(const preset of Object.values(A.presets)){
  const r=A.simulate(preset);for(const value of Object.values(r)){if(typeof value==='number')assert.ok(Number.isFinite(value));if(Array.isArray(value))assert.ok(value.every(Number.isFinite));}
 }
 const r=A.simulate({displaced:160,created:0,hhLoss:100,assets:0,eligible:0,recipients:0});
 assert.equal(r.jobs,0);assert.equal(r.contractBurden,null);assert.equal(r.afterIncome,0);assert.equal(r.capacityIndex,0);
});
test('same shock comparator isolates new spending and offsets',()=>{
 const r=A.simulate({recipients:20,monthly:600,program:20,offset:164});
 close(r.policyImpact,0);close(r.requiredOffsets,164);close(r.annualImpact,r.shockImpact);close(r.shockDebt.at(-1),r.debt.at(-1));
 const unfunded=A.simulate({recipients:20,monthly:600,program:20,offset:0});
 close(unfunded.policyImpact,-164);assert.ok(unfunded.debt.at(-1)>unfunded.shockDebt.at(-1));
});
test('independent autonomous output can remain with no paid work',()=>{
 const r=A.simulate({displaced:160,created:0,autonomous:160});
 close(r.hoursIndex,0);close(r.laborCapacityIndex,0);close(r.capacityIndex,1.6);close(r.wageAfter,0);
});
test('existing cash and new support are separate; savings capped at flexible expenses',()=>{
 const a={existingCash:2000,hhWage:1000,hhLoss:100,hours:0,wage:0,assets:0,contract:1000,housing:500,health:0,child:0,energy:0,food:0,other:0,housingChange:0,extraHealth:0,eligible:1,recipients:1,monthly:300,policySavings:2000};
 const r=A.simulate(a);
 close(r.shockIncome,2000);close(r.shockResidual,500);close(r.policySavings,500);close(r.afterExpenses,1000);close(r.afterResidual,1300);close(r.policyHouseholdGain,800);
});
test('sensitivity grid center matches modeled balance and varies independent receipts',()=>{
 const a={wageTax:20,profitTax:20},r=A.simulate(a),grid=A.sensitivity(a);
 close(grid[1][1],r.annualImpact);close(grid[0][0],r.annualImpact-300);close(grid[2][2],r.annualImpact+300);
});
test('original accelerating abundance example unchanged',()=>{
 const r=A.simulate(A.presets.acceleration);
 close(r.capacityIndex,1.3546875);close(r.wageAfter,4813.125);close(r.annualImpact,-1067.375);close(r.afterResidual,-925.875);
});
test('household profiles keep national accounting unchanged',()=>{
 for(const profile of Object.values(A.households)){
  const r=A.simulate(profile),d=A.simulate();close(r.annualImpact,d.annualImpact);assert.ok(Number.isFinite(r.afterResidual));assert.ok(r.beforeIncome>=profile.existingCash);
 }
});
