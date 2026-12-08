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
