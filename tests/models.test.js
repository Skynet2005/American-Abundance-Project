const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../public/models.js');
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`Expected ${a} ≈ ${b}`);
test('family budget distinguishes fixed and flexible costs',()=>{
 const r=M.household({income:6500,fixed:3000,flex:2500,wageDrop:30,costChange:-15,support:0});
 close(r.afterIncome,4550);close(r.afterExpense,5125);close(r.surplus,-575);close(r.breakEven,-38);close(r.preserve,-78);
 const z=M.household({income:2000,fixed:3000,flex:0,wageDrop:0,costChange:0,support:0});
 assert.equal(z.breakEven,null);assert.equal(z.surplus,-1000);
});
test('fund accumulation real contribution example',()=>{
 const r=M.fund({start:0,contribution:50,years:20,nominal:3,inflation:0,payout:3,wait:20,shock:0});
 close(r.balance,50*((1.03**20-1)/.03));assert.equal(r.paid,0);assert.ok(r.potential>0);assert.ok(r.potential<=r.target);
});
test('fund avoids withdrawals below nominal real contribution floor after shock',()=>{
 const r=M.fund({start:1000,contribution:0,years:5,nominal:0,inflation:0,payout:5,wait:0,shock:60});
 assert.equal(r.balance,400);assert.equal(r.paid,0);assert.equal(r.potential,0);
});
test('zero draw does not divide by zero',()=>assert.equal(M.fund({start:0,contribution:0,years:5,nominal:0,inflation:0,payout:0,wait:0,shock:0}).needed,null));
test('benefit interactions and marginal rate',()=>{
 const r=M.income({earned:16000,max:12000,taper:50,tax:15,other:8000,otherTaper:20});
 assert.equal(r.payment,4000);assert.equal(r.remaining,4800);assert.equal(r.taxes,2400);assert.equal(r.total,22400);close(r.gain,150);close(r.emtr,85);assert.equal(r.zeroAt,24000);
});
test('work sharing, demand and profit gain',()=>{
 const r=M.work({productivity:25,demand:0,wage:30,profit:500000,share:20});
 close(r.workers,80);close(r.hours,32);close(r.newPay,960);close(r.keepRate,37.5);close(r.profitPerWorker,1000);
 const s=M.work({productivity:0,demand:100,wage:30,profit:0,share:0});close(s.workers,200);close(s.hours,80);
});
test('gross funding and debt arithmetic',()=>{
 const r=M.fiscal({recipients:260,monthly:1000,fund:0,other:0,offset:0,primary:6.25,interest:0,growth:0,years:1});
 assert.equal(r.transfer,3120);assert.equal(r.deficit,5120);assert.equal(r.endDebt,37120);close(r.ratio,116);
 const z=M.fiscal({recipients:20,monthly:500,fund:50,other:30,offset:200,primary:2.6,interest:4,growth:4,years:10});
 assert.equal(z.cost,200);assert.equal(z.net,0);close(z.ratio,z.baseRatio);
});
test('youth savings with zero real rate',()=>{
 const r=M.youth({seed:1000,monthly:100,years:18,nominal:2,inflation:2});
 close(r.balance,22600);close(r.gain,0);assert.equal(r.history.length,19);
});
test('employment arithmetic distinguishes net jobs and earnings',()=>{
 const r=M.employment({displaced:20,created:10,wage:60000,retainedChange:0,newRelative:80});
 assert.equal(r.after,150);assert.equal(r.net,-10);close(r.incomeChange,-7.5);
});
test('all model outputs stay finite for extremes',()=>{
 const r=M.fund({start:5000,contribution:250,years:40,nominal:12,inflation:0,payout:5,wait:0,shock:60});
 for(const n of [r.balance,r.invested,r.paid,r.potential,...r.history]) assert.ok(Number.isFinite(n)&&n>=0);
 const y=M.youth({seed:0,monthly:500,years:30,nominal:0,inflation:8});
 assert.ok(y.balance<y.invested&&y.balance>0);
});

test('primary deficit and interest/growth dynamics',()=>{const r=M.fiscal({recipients:0,monthly:0,fund:0,other:0,offset:0,primary:2.6,interest:5,growth:2,years:10});close(r.ratio,163.3515606725994);close(r.ratio,r.baseRatio);});
test('realized nonlabor income is counted for taxes and phaseouts',()=>{const r=M.income({earned:16000,nonlabor:8000,max:12000,taper:50,tax:15,other:8000,otherTaper:20});assert.equal(r.payment,0);assert.equal(r.taxes,3600);assert.equal(r.remaining,3200);});
test('youth asset stress and fees lower the ending balance',()=>{const args={seed:1000,monthly:100,years:18,nominal:7,inflation:2};assert.ok(M.youth({...args,fees:1,shock:30}).balance<M.youth(args).balance);});
test('income floor comparator uses same tax and benefit rules without new supplement',()=>{
 const r=M.income({earned:16000,nonlabor:0,max:12000,taper:50,tax:15,other:8000,otherTaper:20});
 assert.equal(r.payment,4000);assert.equal(r.withoutFloor,18400);assert.equal(r.gain,150);assert.equal(r.withoutFloorGain,650);
});
