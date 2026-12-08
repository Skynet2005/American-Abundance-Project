/* Pure, testable arithmetic. All monetary assumptions and outputs described in the UI. */
(function(root, factory) {
  const models = factory();
  if (typeof module === "object" && module.exports) module.exports = models;
  else root.AbundanceModels = models;
})(typeof globalThis !== "undefined" ? globalThis : this, function() {
  "use strict";
  const realRate = (nominal, inflation) => (1+nominal/100)/(1+inflation/100)-1;
  const clamp = (n,lo,hi) => Math.min(hi,Math.max(lo,n));
  function household({income,fixed,flex,wageDrop,costChange,support}) {
    const beforeExpense=fixed+flex, beforeSurplus=income-beforeExpense;
    const afterIncome=income*(1-wageDrop/100)+support, afterFlex=flex*(1+costChange/100);
    const afterExpense=fixed+afterFlex, surplus=afterIncome-afterExpense;
    const targetChange=target => flex>0 ? ((afterIncome-fixed-target)/flex-1)*100 : null;
    return {beforeExpense,beforeSurplus,afterIncome,afterFlex,afterExpense,surplus,breakEven:targetChange(0),preserve:targetChange(beforeSurplus)};
  }
  function fund({start,contribution,years,nominal,inflation,payout,wait,shock}) {
    const rate=realRate(nominal,inflation), shockYear=Math.ceil(years/2);
    let balance=start, invested=start, paid=0, history=[start], opening=[];
    for(let year=1;year<=years;year++){
      opening.push(balance);
      balance=Math.max(0,balance*(1+rate)*(year===shockYear?1-shock/100:1));
      // Preserve cumulative real contributed capital when feasible; not a capital guarantee.
      const avg=opening.slice(-5).reduce((a,b)=>a+b,0)/Math.min(opening.length,5);
      const draw=year>wait ? Math.min(avg*payout/100,Math.max(0,balance-invested)):0;
      balance-=draw;paid+=draw;balance+=contribution;invested+=contribution;history.push(balance);
    }
    const nextOpening=[...opening,balance].slice(-5);
    const avg=nextOpening.reduce((a,b)=>a+b,0)/nextOpening.length;
    const eligible=years+1>wait;
    const potential=eligible?Math.min(avg*payout/100,Math.max(0,balance-invested)):0;
    const target=balance*payout/100;
    return {balance,invested,paid,rate,potential,target,eligible,history,needed:payout>0?3.12/(payout/100):null};
  }
  function income({earned,nonlabor=0,max,taper,tax,other,otherTaper}){
    function resources(e){
      const assess=e+nonlabor, taxes=assess*tax/100, payment=Math.max(0,max-assess*taper/100), remaining=Math.max(0,other-assess*otherTaper/100);
      return {taxes,payment,remaining,total:assess-taxes+payment+remaining};
    }
    const now=resources(earned), next=resources(earned+1000), gain=next.total-now.total;
    return {...now,gain,emtr:(1-gain/1000)*100,withoutFloor:now.total-now.payment,withoutFloorGain:gain+now.payment-next.payment,zeroAt:taper>0?max/(taper/100):null};
  }
  function work({productivity,demand,wage,profit,share}) {
    const factor=(1+demand/100)/(1+productivity/100), workers=100*factor,hours=40*factor, originalPay=40*wage,newPay=hours*wage;
    const profitPerWorker=profit*share/100/100;
    return {factor,workers,hours,originalPay,newPay,keepRate:originalPay/hours,profitPerWorker,total:newPay+profitPerWorker/52};
  }
  function fiscal({recipients,monthly,fund,other,offset,primary,interest,growth,years}){
    // Billions USD; starting GDP/public debt = 32,000. Primary deficit excludes interest.
    const transfer=recipients*monthly*12/1000, cost=transfer+fund+other, net=cost-offset;
    let gdp=32000,baseDebt=32000,endDebt=32000,deficit=0;
    for(let year=1;year<=years;year++){
      gdp*=1+growth/100;
      const prim=gdp*primary/100;
      if(year===1)deficit=endDebt*interest/100+prim+net;
      baseDebt=Math.max(0,baseDebt*(1+interest/100)+prim);
      endDebt=Math.max(0,endDebt*(1+interest/100)+prim+net);
    }
    return {transfer,cost,net,deficit,endDebt,ratio:endDebt/gdp*100,baseRatio:baseDebt/gdp*100};
  }
  function youth({seed,monthly,years,nominal,inflation,fees=0,shock=0}){
    const rate=(1+realRate(nominal,inflation))*(1-fees/100)-1, monthlyRate=(1+rate)**(1/12)-1;
    let balance=seed; const history=[seed];
    for(let i=1;i<=years*12;i++){balance=balance*(1+monthlyRate)+monthly;if(i===Math.ceil(years*12/2))balance*=1-shock/100;if(i%12===0)history.push(balance);}
    const invested=seed+monthly*12*years;
    return {balance,history,invested,gain:balance-invested,rate};
  }
  function employment({displaced,created,wage,retainedChange,newRelative}){
    const base=160,retained=base-displaced,after=retained+created,beforeIncome=base*1e6*wage,afterIncome=(retained*(1+retainedChange/100)+created*newRelative/100)*1e6*wage;
    return {base,retained,after,net:after-base,beforeIncome,afterIncome,incomeChange:(afterIncome/beforeIncome-1)*100};
  }
  return {realRate,household,fund,income,work,fiscal,youth,employment,clamp};
});
