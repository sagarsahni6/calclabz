/* ═══════════════════════════════════════════════════
   Calc Labz — calculators-finance.js
   LAZY FILE: calc() functions for category "finance"
   Loaded on-demand when user opens a finance calculator.
   ═══════════════════════════════════════════════════ */
(function(){
  if(typeof DB==='undefined'){console.warn('[calclabz] DB not ready');return;}

  if(DB['emi'] && DB['emi'].calc===null) DB['emi'].calc=function(v){
            const P=v.principal,r=v.rate/12/100,n=v.tenure;
            const emi=r===0?P/n:P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
            const total=emi*n, interest=total-P;
            return {
                main:{label:"Monthly EMI",value:"₹"+Math.round(emi).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Interest",value:"₹"+Math.round(interest).toLocaleString('en-IN')},
                    {label:"Total Payment",value:"₹"+Math.round(total).toLocaleString('en-IN')},
                    {label:"Interest %",value:(P?((interest/P)*100):0).toFixed(1)+"%"}
                ],
                chart:{a:Math.round(P),b:Math.round(interest),lA:"Principal",lB:"Interest",
                    timeline:(function(){
                        var labels=[],invested=[],intPaid=[],bal=[];
                        var years=Math.ceil(n/12);
                        var balance=P,totPrin=0,totInt=0;
                        for(var yr=1;yr<=years;yr++){
                            var monthsThisYear=Math.min(12,n-(yr-1)*12);
                            for(var mo=0;mo<monthsThisYear;mo++){
                                var intMo=balance*r;
                                var prinMo=emi-intMo;
                                balance-=prinMo; totPrin+=prinMo; totInt+=intMo;
                            }
                            labels.push('Yr '+yr);
                            invested.push(Math.round(totPrin));
                            intPaid.push(Math.round(totInt));
                            bal.push(Math.max(0,Math.round(balance)));
                        }
                        return {labels:labels,datasets:[
                            {label:'Principal Paid',data:invested,fill:false},
                            {label:'Interest Paid',data:intPaid,fill:false},
                            {label:'Balance',data:bal,fill:true}
                        ]};
                    })()
                }
            };
        };

  if(DB['sip'] && DB['sip'].calc===null) DB['sip'].calc=function(v){
            const P=v.monthly,r=v.return/12/100,n=v.years*12;
            const FV=r===0?P*n:P*((Math.pow(1+r,n)-1)/r)*(1+r);
            const invested=P*n, returns=FV-invested;
            return {
                main:{label:"Future Value",value:"₹"+Math.round(FV).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Invested",value:"₹"+invested.toLocaleString('en-IN')},
                    {label:"Expected Returns",value:"₹"+Math.round(returns).toLocaleString('en-IN'),pos:true},
                    {label:"Return %",value:(invested?(returns/invested)*100:0).toFixed(1)+"%",pos:true}
                ],
                chart:{a:Math.round(invested),b:Math.round(returns),lA:"Invested",lB:"Returns",
                    timeline:(function(){
                        var labels=[],invArr=[],corpusArr=[];
                        for(var yr=1;yr<=v.years;yr++){
                            var months=yr*12;
                            var fv=r===0?P*months:P*((Math.pow(1+r,months)-1)/r)*(1+r);
                            labels.push('Yr '+yr);
                            invArr.push(Math.round(P*months));
                            corpusArr.push(Math.round(fv));
                        }
                        return {labels:labels,datasets:[
                            {label:'Amount Invested',data:invArr,fill:false},
                            {label:'Corpus Value',data:corpusArr,fill:true}
                        ]};
                    })()
                }
            };
        };

  if(DB['gst'] && DB['gst'].calc===null) DB['gst'].calc=function(v){
            const rate=parseFloat(v.rate), gst=v.net*rate/100, gross=v.net+gst;
            return {
                main:{label:"Gross Amount (with GST)",value:"₹"+gross.toFixed(2)},
                secondary:[
                    {label:"Net Amount (Pre-GST)",value:"₹"+v.net.toFixed(2)},
                    {label:"Total GST",value:"₹"+gst.toFixed(2)},
                    ...(v.supply==="Inter-state (IGST)"
                      ? [{label:"IGST ("+rate+"%) — inter-state",value:"₹"+gst.toFixed(2)}]
                      : [{label:"CGST ("+rate/2+"%) — intra-state",value:"₹"+(gst/2).toFixed(2)},{label:"SGST ("+rate/2+"%) — intra-state",value:"₹"+(gst/2).toFixed(2)}])
                ],
                chart:{labels:['Net Amount','GST'],data:[v.net,gst]}
            };
        };

  if(DB['pregst'] && DB['pregst'].calc===null) DB['pregst'].calc=function(v){
            const rate=parseFloat(v.rate);
            const net=v.gross*100/(100+rate);
            const gst=v.gross-net;
            return {
                main:{label:"Pre-GST / Net Price",value:"₹"+net.toFixed(2)},
                secondary:[
                    {label:"GST-Inclusive Price (given)",value:"₹"+v.gross.toFixed(2)},
                    {label:"GST Amount Included",value:"₹"+gst.toFixed(2)},
                    ...(v.supply==="Inter-state (IGST)"
                      ? [{label:"IGST ("+rate+"%) — inter-state",value:"₹"+gst.toFixed(2)}]
                      : [{label:"CGST ("+rate/2+"%) — intra-state",value:"₹"+(gst/2).toFixed(2)},{label:"SGST ("+rate/2+"%) — intra-state",value:"₹"+(gst/2).toFixed(2)}])
                ]
            };
        };

  if(DB['compoundinterest'] && DB['compoundinterest'].calc===null) DB['compoundinterest'].calc=function(v){
            const nMap={Annually:1,"Semi-annually":2,Quarterly:4,Monthly:12,Daily:365};
            const n=nMap[v.compound]||1, P=v.principal, r=v.rate/100, t=v.time;
            const amount=P*Math.pow(1+r/n,n*t), ci=amount-P;
            return {
                main:{label:"Compound Interest",value:"₹"+ci.toFixed(2)},
                secondary:[
                    {label:"Total Amount",value:"₹"+amount.toFixed(2)},
                    {label:"Doubling Time",value:r>0?(Math.log(2)/Math.log(1+r/n)/n).toFixed(2)+" years":"Never at 0%"},
                    {label:"Growth",value:(P?((amount/P-1)*100):0).toFixed(2)+"%",pos:true}
                ]
            };
        };

  if(DB['simpleinterest'] && DB['simpleinterest'].calc===null) DB['simpleinterest'].calc=function(v){
            const si=(v.principal*v.rate*v.time)/100, total=v.principal+si;
            return {
                main:{label:"Simple Interest",value:"₹"+si.toFixed(2)},
                secondary:[
                    {label:"Total Amount",value:"₹"+total.toFixed(2)},
                    {label:"Effective Rate",value:v.rate+"%"},
                    {label:"Monthly Interest",value:"₹"+(v.time?(si/(v.time*12)):0).toFixed(2)}
                ]
            };
        };

  if(DB['incometax'] && DB['incometax'].calc===null) DB['incometax'].calc=function(v){
            // FY 2025-26 (AY 2026-27), resident individual, salary income assumed.
            // New regime: Rs75,000 standard deduction, s.87A rebate up to Rs60,000 to Rs12L taxable + marginal relief above.
            // Old regime: Rs50,000 standard deduction, s.87A rebate up to Rs12,500 to Rs5L taxable (no marginal relief).
            // Excludes surcharge, special-rate income, HRA/80C etc. Estimate only.
            const income=Math.max(0,v.income||0);
            let tax=0, taxable=0, note="";
            const slabTax=(amt,slabs)=>{let t=0,rem=amt;for(const [lim,rate] of slabs){if(rem<=0)break;const c=Math.min(rem,lim);t+=c*rate;rem-=c;}return t;};
            if(v.regime==="New Regime"){
                taxable=Math.max(0,income-75000);
                tax=slabTax(taxable,[[400000,0],[400000,0.05],[400000,0.10],[400000,0.15],[400000,0.20],[400000,0.25],[Infinity,0.30]]);
                if(taxable<=1200000){ tax=Math.max(0,tax-Math.min(tax,60000)); note="87A rebate applied (taxable ≤ ₹12L)"; }
                else { const capped=Math.min(tax,taxable-1200000); if(capped<tax) note="Marginal relief applied above ₹12L"; tax=capped; }
            } else {
                taxable=Math.max(0,income-50000);
                const slabs=v.age==="Above 80"?[[500000,0],[500000,0.20],[Infinity,0.30]]
                  :v.age==="60-80 years"?[[300000,0],[200000,0.05],[500000,0.20],[Infinity,0.30]]
                  :[[250000,0],[250000,0.05],[500000,0.20],[Infinity,0.30]];
                tax=slabTax(taxable,slabs);
                if(taxable<=500000){ tax=Math.max(0,tax-Math.min(tax,12500)); note="87A rebate applied (taxable ≤ ₹5L)"; }
            }
            const cess=Math.round(tax*0.04);
            const total=Math.round(tax)+cess;
            return {
                main:{label:"Total Tax Payable",value:"₹"+total.toLocaleString('en-IN')},
                secondary:[
                    {label:"Taxable Income",value:"₹"+Math.round(taxable).toLocaleString('en-IN')},
                    {label:"Base Tax (after rebate/relief)",value:"₹"+Math.round(tax).toLocaleString('en-IN')},
                    {label:"Health & Education Cess (4%)",value:"₹"+cess.toLocaleString('en-IN')},
                    {label:"Effective Rate",value:(income?(total/income*100):0).toFixed(2)+"%"},
                    {label:"Monthly Tax",value:"₹"+Math.round(total/12).toLocaleString('en-IN')},
                    {label:"Assumption",value:(v.regime==="New Regime"?"FY 2025-26 new regime, salary, ₹75K std deduction":"FY 2025-26 old regime, salary, ₹50K std deduction, no HRA/80C")+(note?"; "+note:"")}
                ]
            };
        };

  if(DB['roi'] && DB['roi'].calc===null) DB['roi'].calc=function(v){
            const gain=v.final-v.initial;
            const roi=(gain/v.initial)*100;
            const cagr=(Math.pow(v.final/v.initial,1/v.years)-1)*100;
            return {
                main:{label:"Net Gain",value:"₹"+gain.toFixed(2)},
                secondary:[
                    {label:"ROI",value:roi.toFixed(2)+"%",pos:gain>0},
                    {label:"CAGR",value:cagr.toFixed(2)+"%",pos:gain>0},
                    {label:"Multiplier",value:(v.final/v.initial).toFixed(2)+"×"}
                ]
            };
        };

  if(DB['ppf'] && DB['ppf'].calc===null) DB['ppf'].calc=function(v){
            // PPF: annual contributions, annual compounding (EEE category)
            const annualContrib = v.contribution * 12;
            const r = v.rate / 100;
            const n = v.years;
            // Future value of annuity-due (PPF is beginning-of-year: invest on 1st April)
            const total = r===0 ? annualContrib*n : annualContrib * ((Math.pow(1+r, n) - 1) / r) * (1+r);
            const invested = annualContrib * n;
            const interest = total - invested;
            return {
                main:{label:"Maturity Amount",value:"₹"+Math.round(total).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Invested",value:"₹"+Math.round(invested).toLocaleString('en-IN')},
                    {label:"Interest Earned",value:"₹"+Math.round(interest).toLocaleString('en-IN'),pos:true},
                    {label:"Effective Yield",value:(interest/invested*100).toFixed(2)+"%"},
                    {label:"Annual Contribution",value:"₹"+annualContrib.toLocaleString('en-IN')}
                ]
            };
        };

  if(DB['fd'] && DB['fd'].calc===null) DB['fd'].calc=function(v){
            const P=v.principal,r=v.rate/100/4,n=v.years*4;
            const amount=P*Math.pow(1+r,n), interest=amount-P;
            return {
                main:{label:"Maturity Amount",value:"₹"+Math.round(amount).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Interest",value:"₹"+Math.round(interest).toLocaleString('en-IN')},
                    {label:"Principal",value:"₹"+P.toLocaleString('en-IN')},
                    {label:"Monthly Income",value:"₹"+Math.round(interest/(v.years*12)).toLocaleString('en-IN')}
                ]
            };
        };

  if(DB['mortgage'] && DB['mortgage'].calc===null) DB['mortgage'].calc=function(v){
            const P=v.amount,r=v.rate/12/100,n=v.term*12;
            const pmt=r===0?P/n:P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
            const total=pmt*n, interest=total-P;
            return {
                main:{label:"Monthly Payment",value:"₹"+Math.round(pmt).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Interest",value:"₹"+Math.round(interest).toLocaleString('en-IN')},
                    {label:"Total Payment",value:"₹"+Math.round(total).toLocaleString('en-IN')},
                    {label:"Interest Ratio",value:((interest/total)*100).toFixed(1)+"%"}
                ]
            };
        };

  if(DB['carloan'] && DB['carloan'].calc===null) DB['carloan'].calc=function(v){
            const P=v.amount,r=v.rate/12/100,n=v.tenure*12;
            const emi=r===0?P/n:P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
            const total=emi*n, interest=total-P;
            return {
                main:{label:"Monthly EMI",value:"₹"+Math.round(emi).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Interest",value:"₹"+Math.round(interest).toLocaleString('en-IN')},
                    {label:"Total Payment",value:"₹"+Math.round(total).toLocaleString('en-IN')}
                ]
            };
        };

  if(DB['breakeven'] && DB['breakeven'].calc===null) DB['breakeven'].calc=function(v){
            const contrib=v.price-v.variable;
            if(contrib<=0) return {main:{label:"Error",value:"Price must exceed variable cost"}};
            const units=v.fixed/contrib;
            const revenue=units*v.price;
            return {
                main:{label:"Break-Even Units",value:Math.ceil(units).toLocaleString('en-IN')},
                secondary:[
                    {label:"Break-Even Revenue",value:"₹"+Math.round(revenue).toLocaleString('en-IN')},
                    {label:"Contribution Margin",value:"₹"+contrib.toFixed(2)},
                    {label:"Margin Ratio",value:((contrib/v.price)*100).toFixed(1)+"%"}
                ]
            };
        };

  if(DB['inflation'] && DB['inflation'].calc===null) DB['inflation'].calc=function(v){
            // Future cost: how much ₹X costs in 'years' years due to inflation
            const future = v.amount * Math.pow(1 + v.rate/100, v.years);
            // Real value lost: what ₹X today is worth in today's money after inflation erodes it
            const realValue = v.amount / Math.pow(1 + v.rate/100, v.years);
            const eroded = v.amount - realValue;
            return {
                main:{label:"Future Cost (same goods)",value:"₹"+Math.round(future).toLocaleString('en-IN')},
                secondary:[
                    {label:"Real Purchasing Power (in today's ₹)",value:"₹"+Math.round(realValue).toLocaleString('en-IN')},
                    {label:"Amount Required Extra",value:"₹"+Math.round(future - v.amount).toLocaleString('en-IN')},
                    {label:"Purchasing Power Erosion",value:((1 - realValue/v.amount)*100).toFixed(1)+"%"},
                    {label:"Effective Annual Erosion",value:v.rate+"% p.a."}
                ]
            };
        };

  if(DB['swp'] && DB['swp'].calc===null) DB['swp'].calc=function(v){
            const r=v.return/12/100, P=v.corpus, W=v.withdrawal;
            const months=r>0?Math.log(W/(W-P*r))/Math.log(1+r):P/W;
            const years=Math.floor(months/12), remMonths=Math.floor(months%12);
            const totalWithdrawn=W*months;
            return {
                main:{label:"Corpus Lasts",value:`${years}y ${remMonths}m`},
                secondary:[
                    {label:"Total Withdrawn",value:"₹"+Math.round(totalWithdrawn).toLocaleString('en-IN')},
                    {label:"Monthly Income",value:"₹"+W.toLocaleString('en-IN')},
                    {label:"Months",value:Math.floor(months)+" months"}
                ]
            };
        };

  if(DB['lumpsum'] && DB['lumpsum'].calc===null) DB['lumpsum'].calc=function(v){
            const fv=v.amount*Math.pow(1+v.return/100,v.years);
            const gain=fv-v.amount;
            return {
                main:{label:"Future Value",value:"₹"+Math.round(fv).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Gain",value:"₹"+Math.round(gain).toLocaleString('en-IN'),pos:true},
                    {label:"Return %",value:((gain/v.amount)*100).toFixed(1)+"%",pos:true},
                    {label:"Doubling Time (72 rule)",value:(72/v.return).toFixed(1)+" years"}
                ],
                chart:{a:Math.round(v.amount),b:Math.round(gain),lA:"Principal",lB:"Returns"}
            };
        };

  if(DB['nps'] && DB['nps'].calc===null) DB['nps'].calc=function(v){
            const years=v.retireAge-v.currentAge;
            if(years<=0) return {main:{label:"Error",value:"Retirement age must exceed current age"}};
            const r=v.return/12/100, n=years*12;
            const corpus=v.monthly*((Math.pow(1+r,n)-1)/r)*(1+r);
            const annuityCorpus=corpus*0.4, monthlyPension=annuityCorpus*0.06/12;
            return {
                main:{label:"Estimated Corpus",value:"₹"+Math.round(corpus).toLocaleString('en-IN')},
                secondary:[
                    {label:"Lumpsum (60%)",value:"₹"+Math.round(corpus*0.6).toLocaleString('en-IN')},
                    {label:"Annuity (40%)",value:"₹"+Math.round(annuityCorpus).toLocaleString('en-IN')},
                    {label:"Est. Monthly Pension",value:"₹"+Math.round(monthlyPension).toLocaleString('en-IN')},
                    {label:"Total Invested",value:"₹"+(v.monthly*n).toLocaleString('en-IN')}
                ]
            };
        };

  if(DB['gratuity'] && DB['gratuity'].calc===null) DB['gratuity'].calc=function(v){
            if(v.years<5) return {main:{label:"Not Eligible",value:"Minimum 5 years required"},secondary:[{label:"Years Needed",value:(5-v.years)+" more years"},{label:"Tip",value:"Complete 4 years 240 days to qualify"}]};
            const gratuity=(v.salary*15*v.years)/26;
            const taxFree=Math.min(gratuity,2000000);
            const taxable=Math.max(0,gratuity-2000000);
            // Leave encashment estimate
            var leaveBalance=v.leaveBalance||30;
            var leaveEncash=(v.salary/30)*Math.min(leaveBalance,300);
            var leTaxFree=Math.min(leaveEncash,2500000);
            var leTaxable=Math.max(0,leaveEncash-2500000);
            var totalPayout=gratuity+leaveEncash;
            return {
                main:{label:"Gratuity Amount",value:"₹"+Math.round(gratuity).toLocaleString('en-IN')},
                secondary:[
                    {label:"Tax-Free Limit",value:"₹20,00,000"},
                    {label:"Taxable Gratuity",value:"₹"+Math.round(taxable).toLocaleString('en-IN')},
                    {label:"Formula",value:"(Basic×15×Years)/26"},
                    {label:"Leave Encashment ("+leaveBalance+" days)",value:"₹"+Math.round(leaveEncash).toLocaleString('en-IN')},
                    {label:"Leave Tax-Free Limit",value:"₹25,00,000"},
                    {label:"Taxable Leave Encash",value:"₹"+Math.round(leTaxable).toLocaleString('en-IN')},
                    {label:"Total Retirement Payout",value:"₹"+Math.round(totalPayout).toLocaleString('en-IN'),pos:true},
                    {label:"Total Taxable",value:"₹"+Math.round(taxable+leTaxable).toLocaleString('en-IN')}
                ]
            };
        };

  if(DB['hra'] && DB['hra'].calc===null) DB['hra'].calc=function(v){
            const isMetro = v.metro.startsWith("Yes");
            const annBasic = v.basic*12, annHra = v.hra*12, annRent = v.rent*12;
            const rule1 = annHra;
            const rule2 = annRent - 0.1*annBasic;
            const rule3 = isMetro ? 0.5*annBasic : 0.4*annBasic;
            const exempt = Math.max(0, Math.min(rule1, rule2, rule3));
            const taxable = annHra - exempt;
            return {
                main:{label:"HRA Exemption (Annual)",value:"₹"+Math.round(exempt).toLocaleString('en-IN')},
                secondary:[
                    {label:"Taxable HRA",value:"₹"+Math.round(taxable).toLocaleString('en-IN')},
                    {label:"Rule 1 — Actual HRA",value:"₹"+Math.round(rule1).toLocaleString('en-IN')},
                    {label:"Rule 2 — Rent minus 10% Basic",value:"₹"+Math.max(0,Math.round(rule2)).toLocaleString('en-IN')},
                    {label:"Rule 3 — "+(isMetro?"50":"40")+"% of Basic",value:"₹"+Math.round(rule3).toLocaleString('en-IN')},
                    {label:"Exemption = Minimum of 3 rules",value:"₹"+Math.round(exempt).toLocaleString('en-IN')}
                ],
                tips:["Exemption is the MINIMUM of all 3 rules","Keep rent receipts for amounts above ₹1L/year","Metro cities: Mumbai, Delhi, Kolkata, Chennai"]
            };
        };

  if(DB['cagr'] && DB['cagr'].calc===null) DB['cagr'].calc=function(v){
            const cagr = (Math.pow(v.end/v.begin, 1/v.yrs)-1)*100;
            const absGain = v.end - v.begin;
            const totalRet = ((v.end/v.begin)-1)*100;
            return {
                main:{label:"CAGR",value:cagr.toFixed(2)+"%"},
                secondary:[
                    {label:"Absolute Gain",value:"₹"+absGain.toLocaleString('en-IN'),pos:true},
                    {label:"Total Return",value:totalRet.toFixed(2)+"%",pos:true},
                    {label:"Initial Value",value:"₹"+v.begin.toLocaleString('en-IN')},
                    {label:"Final Value",value:"₹"+v.end.toLocaleString('en-IN')},
                    {label:"Growth Multiplier",value:(v.end/v.begin).toFixed(2)+"×"}
                ]
            };
        };

  if(DB['creditcard'] && DB['creditcard'].calc===null) DB['creditcard'].calc=function(v){
            const monthlyRate = v.apr/12/100;
            const minPayment = v.balance*v.minPct/100 + v.extra;
            let bal = v.balance, months = 0, totalInt = 0;
            while(bal > 0 && months < 600){
                const int = bal*monthlyRate;
                totalInt += int;
                const pay = Math.min(bal+int, minPayment);
                bal = bal + int - pay;
                months++;
                if(bal < 0) bal = 0;
            }
            return {
                main:{label:"Total Interest Paid",value:"₹"+Math.round(totalInt).toLocaleString('en-IN')},
                secondary:[
                    {label:"Months to Pay Off",value:months+(months<600?" months":"+ (very long)")},
                    {label:"Total Amount Paid",value:"₹"+Math.round(v.balance+totalInt).toLocaleString('en-IN')},
                    {label:"Monthly Payment",value:"₹"+Math.round(minPayment).toLocaleString('en-IN')},
                    {label:"Interest Rate (monthly)",value:(v.apr/12).toFixed(2)+"%"}
                ]
            };
        };

  if(DB['networth'] && DB['networth'].calc===null) DB['networth'].calc=function(v){
            const assets=v.cash+v.investments+v.property+v.other;
            const netWorth=assets-v.loans;
            return {
                main:{label:"Net Worth",value:"₹"+netWorth.toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Assets",value:"₹"+assets.toLocaleString('en-IN')},
                    {label:"Total Liabilities",value:"₹"+v.loans.toLocaleString('en-IN')},
                    {label:"Debt-to-Asset Ratio",value:((v.loans/assets)*100).toFixed(1)+"%"},
                    {label:"Status",value:netWorth>=0?"✓ Positive":"⚠ Negative"}
                ]
            };
        };

  if(DB['tds'] && DB['tds'].calc===null) DB['tds'].calc=function(v){
            const rates={"Salary":10,"Interest (194A)":10,"Commission (194H)":5,"Rent (194I)":10,"Professional (194J)":10,"Contractor (194C)":1};
            const rate=rates[v.type]||10;
            const tds=v.amount*rate/100;
            const net=v.amount-tds;
            return {
                main:{label:"TDS Amount",value:"₹"+tds.toFixed(2)},
                secondary:[
                    {label:"Net Amount (after TDS)",value:"₹"+net.toFixed(2)},
                    {label:"TDS Rate",value:rate+"%"},
                    {label:"Gross Amount",value:"₹"+v.amount.toFixed(2)},
                    {label:"Section",value:v.type.includes("(")?v.type.match(/\(([^)]+)\)/)[1]:"192B"}
                ]
            };
        };

  if(DB['epf'] && DB['epf'].calc===null) DB['epf'].calc=function(v){
            const empContrib=v.basic*0.12, empRContrib=v.basic*0.0367;
            const monthlyTotal=empContrib+empRContrib;
            // EPF credits interest annually; use annual compounding for monthly contributions
            // Annual contribution = monthlyTotal × 12
            const annualContrib = monthlyTotal * 12;
            const r = v.rate / 100;      // annual rate
            const n = v.years;
            // Annuity-due (contributions at start of year)
            const corpus = annualContrib * ((Math.pow(1+r, n) - 1) / r) * (1+r);
            const invested = monthlyTotal * n * 12;
            return {
                main:{label:"EPF Corpus",value:"₹"+Math.round(corpus).toLocaleString('en-IN')},
                secondary:[
                    {label:"Employee (12%)",value:"₹"+empContrib.toFixed(0)+"/mo"},
                    {label:"Employer (3.67%)",value:"₹"+empRContrib.toFixed(0)+"/mo"},
                    {label:"Total Monthly",value:"₹"+monthlyTotal.toFixed(0)},
                    {label:"Total Invested",value:"₹"+Math.round(invested).toLocaleString('en-IN')},
                    {label:"Interest Earned",value:"₹"+Math.round(corpus-invested).toLocaleString('en-IN')}
                ]
            };
        };

  if(DB['profitloss'] && DB['profitloss'].calc===null) DB['profitloss'].calc=function(v){
            const pl=v.sell-v.cost;
            const plPct=(pl/v.cost)*100;
            const margin=(pl/v.sell)*100;
            const markup=(pl/v.cost)*100;
            return {
                main:{label:pl>=0?"Profit":"Loss",value:"₹"+Math.abs(pl).toFixed(2)},
                secondary:[
                    {label:pl>=0?"Profit %":"Loss %",value:Math.abs(plPct).toFixed(2)+"%",pos:pl>=0,neg:pl<0},
                    {label:"Profit Margin",value:margin.toFixed(2)+"%"},
                    {label:"Markup %",value:markup.toFixed(2)+"%"},
                    {label:"To break even",value:"₹"+v.cost.toFixed(2)}
                ]
            };
        };

  if(DB['stockreturn'] && DB['stockreturn'].calc===null) DB['stockreturn'].calc=function(v){
            const invested=v.buyPrice*v.qty+v.brokerage;
            const proceeds=v.sellPrice*v.qty-v.brokerage;
            const pl=proceeds-invested;
            const stts=(v.buyPrice+v.sellPrice)*v.qty*0.001;
            const netPl=pl-stts;
            const roi=(netPl/invested)*100;
            return {
                main:{label:netPl>=0?"Net Profit":"Net Loss",value:"₹"+Math.abs(netPl).toFixed(2)},
                secondary:[
                    {label:"Invested",value:"₹"+invested.toFixed(2)},
                    {label:"Gross Profit",value:"₹"+pl.toFixed(2),pos:pl>=0,neg:pl<0},
                    {label:"STTS (0.1%)",value:"₹"+stts.toFixed(2)},
                    {label:"ROI",value:roi.toFixed(2)+"%",pos:roi>=0}
                ]
            };
        };

  if(DB['mutualfundreturns'] && DB['mutualfundreturns'].calc===null) DB['mutualfundreturns'].calc=function(v){
            const invested=v.buyNav*v.units;
            const current=v.sellNav*v.units;
            const gain=current-invested;
            const absReturn=(gain/invested)*100;
            const cagr=(Math.pow(v.sellNav/v.buyNav,1/v.years)-1)*100;
            return {
                main:{label:"Current Value",value:"₹"+Math.round(current).toLocaleString('en-IN')},
                secondary:[
                    {label:"Invested Amount",value:"₹"+Math.round(invested).toLocaleString('en-IN')},
                    {label:"Gain",value:"₹"+Math.round(gain).toLocaleString('en-IN'),pos:gain>=0},
                    {label:"Absolute Return",value:absReturn.toFixed(2)+"%",pos:gain>=0},
                    {label:"CAGR",value:cagr.toFixed(2)+"%",pos:gain>=0}
                ]
            };
        };

  if(DB['taxregime'] && DB['taxregime'].calc===null) DB['taxregime'].calc=function(v){
            const std = 50000;
            // Old regime
            const oldDeductions = Math.min(v.sec80c,150000)+Math.min(v.nps,50000)+v.med+Math.min(v.hloan,200000)+v.hra_ex+std;
            const oldTaxable = Math.max(0, v.income - oldDeductions);
            function oldTax(ti){
                if(ti<=250000) return 0;
                if(ti<=500000) return (ti-250000)*0.05;
                if(ti<=1000000) return 12500+(ti-500000)*0.20;
                return 112500+(ti-1000000)*0.30;
            }
            const oldT = oldTax(oldTaxable)*1.04; // 4% cess
            // New regime FY25-26 (Budget 2026)
            const newTaxable = Math.max(0, v.income - 75000); // std deduction 75K
            function newTax(ti){
                if(ti<=400000) return 0;
                if(ti<=800000) return (ti-400000)*0.05;
                if(ti<=1200000) return 20000+(ti-800000)*0.10;
                if(ti<=1600000) return 60000+(ti-1200000)*0.15;
                if(ti<=2000000) return 120000+(ti-1600000)*0.20;
                if(ti<=2400000) return 200000+(ti-2000000)*0.25;
                return 300000+(ti-2400000)*0.30;
            }
            let newT = newTax(newTaxable); if(newTaxable<=1200000) newT=0; newT=newT*1.04;
            const saving = oldT - newT;
            // Break-even: find income where old regime becomes better
            var breakEven=0;
            for(var inc=500000;inc<=5000000;inc+=25000){
              var oT2=oldTax(Math.max(0,inc-oldDeductions))*1.04;
              var nT2=newTax(Math.max(0,inc-75000)); if(Math.max(0,inc-75000)<=1200000) nT2=0; nT2=nT2*1.04;
              if(oT2<=nT2&&breakEven===0){breakEven=inc;break;}
            }
            var oldEffRate=v.income>0?(oldT/v.income*100):0;
            var newEffRate=v.income>0?(newT/v.income*100):0;
            var oldMarginal=oldTaxable>1000000?'30%':oldTaxable>500000?'20%':oldTaxable>250000?'5%':'0%';
            var newMarginal=newTaxable>2400000?'30%':newTaxable>2000000?'25%':newTaxable>1600000?'20%':newTaxable>1200000?'15%':newTaxable>800000?'10%':newTaxable>400000?'5%':'0%';
            return {
                main:{label:"Better Regime",value:saving>0?"New Regime saves ₹"+Math.round(saving).toLocaleString('en-IN'):saving<0?"Old Regime saves ₹"+Math.round(-saving).toLocaleString('en-IN'):"Both equal"},
                secondary:[
                    {label:"Old Regime Tax",value:"₹"+Math.round(oldT).toLocaleString('en-IN')},
                    {label:"Old Taxable Income",value:"₹"+Math.round(oldTaxable).toLocaleString('en-IN')},
                    {label:"Old Deductions Used",value:"₹"+Math.round(oldDeductions).toLocaleString('en-IN')},
                    {label:"Old Effective Rate",value:oldEffRate.toFixed(2)+"%"},
                    {label:"Old Marginal Rate",value:oldMarginal},
                    {label:"New Regime Tax",value:"₹"+Math.round(newT).toLocaleString('en-IN')},
                    {label:"New Taxable Income",value:"₹"+Math.round(newTaxable).toLocaleString('en-IN')},
                    {label:"New Effective Rate",value:newEffRate.toFixed(2)+"%"},
                    {label:"New Marginal Rate",value:newMarginal},
                    {label:"Tax Saving",value:"₹"+Math.round(Math.abs(saving)).toLocaleString('en-IN')+" with "+(saving>0?"New":"Old")+" Regime",pos:true},
                    {label:"Monthly Tax (Old)",value:"₹"+Math.round(oldT/12).toLocaleString('en-IN')},
                    {label:"Monthly Tax (New)",value:"₹"+Math.round(newT/12).toLocaleString('en-IN')},
                    {label:"Break-even Income",value:breakEven>0?"₹"+breakEven.toLocaleString('en-IN')+" — Old better above this":"Old not better up to ₹50L"}
                ],
                chart:{a:Math.round(oldT),b:Math.round(newT),lA:"Old Regime Tax",lB:"New Regime Tax"}
            };
        };

  if(DB['capitalgains'] && DB['capitalgains'].calc===null) DB['capitalgains'].calc=function(v){
            const gain = v.sellPrice - v.buyPrice;
            const isEquity = v.assetType.startsWith("Equity");
            const isLT = isEquity ? v.holdMonths >= 12 : v.holdMonths >= 24;
            let taxRate, taxLabel, tax;
            if(isEquity){
                if(isLT){ taxRate=12.5; taxLabel="LTCG (Equity >12 mo)"; tax=Math.max(0,gain-125000)*0.125; }
                else { taxRate=20; taxLabel="STCG (Equity <12 mo)"; tax=Math.max(0,gain)*0.20; }
            } else {
                if(isLT){ taxRate=12.5; taxLabel="LTCG (no indexation)"; tax=Math.max(0,gain)*0.125; }
                else { taxLabel="STCG (added to income)"; taxRate=30; tax=Math.max(0,gain)*0.30; }
            }
            return {
                main:{label:taxLabel+" Tax",value:"₹"+Math.round(tax).toLocaleString('en-IN')},
                secondary:[
                    {label:"Capital Gain",value:"₹"+gain.toLocaleString('en-IN'),pos:gain>0,neg:gain<0},
                    {label:"Tax Rate",value:taxRate+"%"},
                    {label:"Post-Tax Profit",value:"₹"+Math.round(gain-tax).toLocaleString('en-IN'),pos:true},
                    {label:"Effective Return",value:((v.sellPrice-v.buyPrice-tax)/v.buyPrice*100).toFixed(2)+"%"}
                ]
            };
        };

  if(DB['prepayment'] && DB['prepayment'].calc===null) DB['prepayment'].calc=function(v){
            const r=v.rate/12/100;
            function totalInterest(P,n){ const emi=P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1); return emi*n-P; }
            const intBefore = totalInterest(v.outstanding, v.rem);
            const newP = Math.max(0, v.outstanding - v.lump);
            const intAfter = totalInterest(newP, v.rem);
            const saved = intBefore - intAfter;
            // New tenure calculation
            const emi = v.outstanding*r*Math.pow(1+r,v.rem)/(Math.pow(1+r,v.rem)-1);
            const newN = Math.log(emi/(emi-newP*r))/Math.log(1+r);
            const monthsSaved = v.rem - Math.ceil(newN);
            return {
                main:{label:"Interest Saved",value:"₹"+Math.round(saved).toLocaleString('en-IN'),pos:true},
                secondary:[
                    {label:"Months Saved",value:monthsSaved+" months ("+Math.floor(monthsSaved/12)+"y "+monthsSaved%12+"m)"},
                    {label:"New Outstanding",value:"₹"+Math.round(newP).toLocaleString('en-IN')},
                    {label:"Interest Without Prepayment",value:"₹"+Math.round(intBefore).toLocaleString('en-IN')},
                    {label:"Interest After Prepayment",value:"₹"+Math.round(intAfter).toLocaleString('en-IN')}
                ]
            };
        };

  if(DB['stepupsip'] && DB['stepupsip'].calc===null) DB['stepupsip'].calc=function(v){
            let totalInvested=0, fv=0;
            const monthlyRate = v.ret/12/100;
            let monthlySIP = v.monthly;
            for(let y=0; y<v.years; y++){
                for(let m=0; m<12; m++){
                    fv = (fv + monthlySIP) * (1+monthlyRate);
                    totalInvested += monthlySIP;
                }
                monthlySIP *= (1 + v.stepup/100);
            }
            const gains = fv - totalInvested;
            return {
                main:{label:"Future Value",value:"₹"+Math.round(fv).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Invested",value:"₹"+Math.round(totalInvested).toLocaleString('en-IN')},
                    {label:"Wealth Gained",value:"₹"+Math.round(gains).toLocaleString('en-IN'),pos:true},
                    {label:"Final Monthly SIP",value:"₹"+Math.round(monthlySIP).toLocaleString('en-IN')},
                    {label:"Return Multiple",value:(fv/totalInvested).toFixed(2)+"×"}
                ],
                chart:{a:Math.round(totalInvested),b:Math.round(gains),lA:"Invested",lB:"Gains"}
            };
        };

  if(DB['savingsgoal'] && DB['savingsgoal'].calc===null) DB['savingsgoal'].calc=function(v){
            const r = v.ret/12/100, n = v.years*12;
            const futureCurrentSavings = v.current * Math.pow(1+r, n);
            const remaining = Math.max(0, v.goal - futureCurrentSavings);
            const monthly = remaining > 0 ? remaining*r/((Math.pow(1+r,n)-1)*(1+r)) : 0;
            return {
                main:{label:"Monthly Savings Needed",value:"₹"+Math.round(monthly).toLocaleString('en-IN')},
                secondary:[
                    {label:"Target Amount",value:"₹"+v.goal.toLocaleString('en-IN')},
                    {label:"Future Value of Current Savings",value:"₹"+Math.round(futureCurrentSavings).toLocaleString('en-IN')},
                    {label:"Gap to Fill via SIP",value:"₹"+Math.round(remaining).toLocaleString('en-IN')},
                    {label:"Total New Investment",value:"₹"+Math.round(monthly*n).toLocaleString('en-IN')},
                    {label:"Years to Goal",value:v.years+" years"}
                ]
            };
        };

  if(DB['dividendyield'] && DB['dividendyield'].calc===null) DB['dividendyield'].calc=function(v){
            const yield_ = (v.dividend/v.price)*100;
            const annualIncome = v.dividend * v.shares;
            const payout = (v.dividend/v.eps)*100;
            return {
                main:{label:"Dividend Yield",value:yield_.toFixed(2)+"%"},
                secondary:[
                    {label:"Annual Dividend Income",value:"₹"+annualIncome.toLocaleString('en-IN')},
                    {label:"Monthly Income",value:"₹"+(annualIncome/12).toFixed(0)},
                    {label:"Payout Ratio",value:payout.toFixed(1)+"%"},
                    {label:"Shares Held",value:v.shares.toLocaleString('en-IN')},
                    {label:"Investment Value",value:"₹"+(v.price*v.shares).toLocaleString('en-IN')}
                ]
            };
        };

  if(DB['goldinvestment'] && DB['goldinvestment'].calc===null) DB['goldinvestment'].calc=function(v){
            const buyTotal = (v.buyRate/10)*v.grams*(1+v.making/100);
            const currentVal = (v.currentRate/10)*v.grams;
            const profit = currentVal - buyTotal;
            const returns = (profit/buyTotal)*100;
            return {
                main:{label:"Current Gold Value",value:"₹"+Math.round(currentVal).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Buy Cost (incl. making)",value:"₹"+Math.round(buyTotal).toLocaleString('en-IN')},
                    {label:"Profit / Loss",value:"₹"+Math.round(profit).toLocaleString('en-IN'),pos:profit>0,neg:profit<0},
                    {label:"Return",value:returns.toFixed(2)+"%",pos:returns>0},
                    {label:"Gold Rate (per gram)",value:"₹"+(v.currentRate/10).toFixed(0)}
                ]
            };
        };

  if(DB['rd'] && DB['rd'].calc===null) DB['rd'].calc=function(v){
            // Indian RD: monthly deposits, quarterly compounding
            // Standard RD formula: M = P × [(1+i)^n - 1] / (1 - (1+i)^(-1/3))
            // where i = quarterly rate, n = total quarters
            const i = v.rate_rd / 4 / 100;
            const n = v.tenure_rd / 3;
            const M = i===0 ? v.monthly_rd*v.tenure_rd : v.monthly_rd * (Math.pow(1+i, n) - 1) / (1 - Math.pow(1+i, -1/3));
            const invested = v.monthly_rd * v.tenure_rd;
            const interest = M - invested;
            return {
                main:{label:"Maturity Amount",value:"₹"+Math.round(M).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Deposited",value:"₹"+invested.toLocaleString('en-IN')},
                    {label:"Interest Earned",value:"₹"+Math.round(interest).toLocaleString('en-IN'),pos:true},
                    {label:"Effective Return",value:((interest/invested)*100).toFixed(2)+"%",pos:true}
                ],
                chart:{a:Math.round(invested),b:Math.round(interest),lA:"Deposited",lB:"Interest"}
            };
        };

  if(DB['xirr'] && DB['xirr'].calc===null) DB['xirr'].calc=function(v){
            const years = v.months_x/12;
            const xirr = (Math.pow(v.currentVal/v.invested, 1/years)-1)*100;
            const absgain = v.currentVal - v.invested;
            const doubleYrs = (72/xirr).toFixed(1);
            return {
                main:{label:"XIRR (Annualised Return)",value:xirr.toFixed(2)+"%"},
                secondary:[
                    {label:"Absolute Gain",value:"₹"+Math.round(absgain).toLocaleString('en-IN'),pos:absgain>0,neg:absgain<0},
                    {label:"Total Return",value:((absgain/v.invested)*100).toFixed(2)+"%",pos:absgain>0},
                    {label:"Rule of 72 — Doubles in",value:xirr>0?doubleYrs+" years":"N/A"},
                    {label:"Duration",value:v.months_x+" months ("+years.toFixed(1)+" years)"}
                ]
            };
        };

  if(DB['loaneligibility'] && DB['loaneligibility'].calc===null) DB['loaneligibility'].calc=function(v){
            const maxEMI = (v.income_le - v.existing_emi) * 0.5;
            const r = v.rate_le/12/100, n = v.tenure_le;
            const maxLoan = maxEMI * (Math.pow(1+r,n)-1) / (r*Math.pow(1+r,n));
            const foir = ((v.existing_emi+maxEMI)/v.income_le*100).toFixed(1);
            return {
                main:{label:"Maximum Loan Eligibility",value:"₹"+Math.round(maxLoan).toLocaleString('en-IN')},
                secondary:[
                    {label:"Max Affordable EMI",value:"₹"+Math.round(maxEMI).toLocaleString('en-IN')},
                    {label:"FOIR (Fixed Obligation Ratio)",value:foir+"%"},
                    {label:"Banks prefer FOIR below",value:"50%"},
                    {label:"Tenure",value:v.tenure_le+" months"}
                ]
            };
        };

  if(DB['balancetransfer'] && DB['balancetransfer'].calc===null) DB['balancetransfer'].calc=function(v){
            const P = v.outstanding_bt, n = v.remaining_bt;
            function totalInt(rate){ const r=rate/12/100; const emi=P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1); return emi*n-P; }
            const intOld = totalInt(v.currentRate);
            const intNew = totalInt(v.newRate);
            const saved = intOld - intNew - v.processingFee;
            const breakEven = saved > 0 ? Math.ceil(v.processingFee / ((intOld-intNew)/n)) : 0;
            return {
                main:{label:"Net Interest Saved",value:"₹"+Math.round(saved).toLocaleString('en-IN'),pos:saved>0},
                secondary:[
                    {label:"Interest at Current Rate",value:"₹"+Math.round(intOld).toLocaleString('en-IN')},
                    {label:"Interest at New Rate",value:"₹"+Math.round(intNew).toLocaleString('en-IN')},
                    {label:"Processing Fee",value:"₹"+v.processingFee.toLocaleString('en-IN')},
                    {label:"Break-Even in",value:saved>0?breakEven+" months":"Not beneficial"},
                    {label:"Verdict",value:saved>0?"✅ Transfer beneficial":"❌ Not worth transferring"}
                ]
            };
        };

  if(DB['ssy'] && DB['ssy'].calc===null) DB['ssy'].calc=function(v){
            const depositYears = 15, maturityAge = 21;
            const totalYears = maturityAge - v.girlAge;
            const r = v.rate_ssy/100;
            let balance = 0;
            for(let y=1; y<=depositYears; y++) balance = (balance + v.annual_ssy) * (1+r);
            for(let y=depositYears+1; y<=totalYears; y++) balance = balance * (1+r);
            const invested = v.annual_ssy * depositYears;
            return {
                main:{label:"Maturity Amount (at age 21)",value:"₹"+Math.round(balance).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Invested (15 years)",value:"₹"+invested.toLocaleString('en-IN')},
                    {label:"Interest Earned",value:"₹"+Math.round(balance-invested).toLocaleString('en-IN'),pos:true},
                    {label:"Years to Maturity",value:totalYears+" years"},
                    {label:"Tax Benefit",value:"80C deduction + tax-free maturity (EEE)"}
                ]
            };
        };

  if(DB['scss'] && DB['scss'].calc===null) DB['scss'].calc=function(v){
            const P = Math.min(v.principal_scss, 3000000);
            const quarterly = P * v.rate_scss/4/100;
            const annual = P * v.rate_scss/100;
            const maturity5yr = P; // principal returned at maturity
            const totalInterest = annual * 5;
            return {
                main:{label:"Quarterly Interest",value:"₹"+Math.round(quarterly).toLocaleString('en-IN')},
                secondary:[
                    {label:"Annual Interest",value:"₹"+Math.round(annual).toLocaleString('en-IN')},
                    {label:"Total Interest (5 years)",value:"₹"+Math.round(totalInterest).toLocaleString('en-IN'),pos:true},
                    {label:"Principal at Maturity",value:"₹"+P.toLocaleString('en-IN')},
                    {label:"Effective Yield",value:v.rate_scss+"% p.a."},
                    {label:"TDS applicable above",value:"₹50,000 interest/year"}
                ]
            };
        };

  if(DB['advancetax'] && DB['advancetax'].calc===null) DB['advancetax'].calc=function(v){
            let taxable = v.income;
            let tax = 0;
            if(v.regime==="New Regime"){
                taxable = Math.max(0, v.income - 75000);
                const slabs=[[400000,0],[400000,0.05],[400000,0.10],[400000,0.15],[400000,0.20],[400000,0.25],[Infinity,0.30]];
                let rem=taxable;
                for(const [lim,rate] of slabs){ if(rem<=0)break; const ch=Math.min(rem,lim); tax+=ch*rate; rem-=ch; }
                if(taxable<=1200000) tax=0;
            } else {
                // Old regime: basic exemption ₹2.5L is built into slabs (first slab = 0%)
                // Do NOT subtract ₹2.5L again; the slabs below cover ₹0-2.5L@0%, ₹2.5L-5L@5%, etc.
                taxable = Math.max(0, v.income - 50000 - Math.min(v.sec80c,150000));
                const slabs=[[250000,0],[250000,0.05],[500000,0.20],[Infinity,0.30]];
                let rem=taxable;
                for(const [lim,rate] of slabs){ if(rem<=0)break; const ch=Math.min(rem,lim); tax+=ch*rate; rem-=ch; }
            }
            const cess = tax * 0.04;
            const totalTax = Math.round(tax + cess);
            const net = Math.max(0, totalTax - v.tds);
            const q1 = Math.round(net * 0.15);
            const q2 = Math.round(net * 0.45) - q1;
            const q3 = Math.round(net * 0.75) - q1 - q2;
            const q4 = net - q1 - q2 - q3;
            return {
                main:{label:"Net Advance Tax Payable",value:"₹"+net.toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Tax (incl. cess)",value:"₹"+totalTax.toLocaleString('en-IN')},
                    {label:"Less: TDS",value:"₹"+v.tds.toLocaleString('en-IN')},
                    {label:"Q1 (Jun 15) — 15%",value:"₹"+q1.toLocaleString('en-IN')},
                    {label:"Q2 (Sep 15) — 45%",value:"₹"+(q1+q2).toLocaleString('en-IN')+" (pay ₹"+q2.toLocaleString('en-IN')+")"},
                    {label:"Q3 (Dec 15) — 75%",value:"₹"+(q1+q2+q3).toLocaleString('en-IN')+" (pay ₹"+q3.toLocaleString('en-IN')+")"},
                    {label:"Q4 (Mar 15) — 100%",value:"₹"+net.toLocaleString('en-IN')+" (pay ₹"+q4.toLocaleString('en-IN')+")"}
                ],
                chart:{labels:["Q1 (Jun)","Q2 (Sep)","Q3 (Dec)","Q4 (Mar)"],data:[q1,q2,q3,q4]}
            };
        };

  if(DB['inhandsalary'] && DB['inhandsalary'].calc===null) DB['inhandsalary'].calc=function(v){
            const basic = v.ctc * v.basic_pct / 100;
            const hra = basic * v.hra_pct / 100;
            const pf_emp = basic * v.pf_pct / 100;           // employee PF deduction from salary
            const pf_er = basic * Math.min(v.pf_pct, 12) / 100; // employer PF (additional cost, not deducted from gross)
            // Special allowance = CTC - basic - HRA - employer PF - other common components
            const special = Math.max(0, v.ctc - basic - hra - pf_er);
            // In-hand = gross (CTC) minus employee-side deductions only
            const inhand = v.ctc - pf_emp - v.ptax - v.other_ded;
            return {
                main:{label:"Monthly In-Hand Salary",value:"₹"+Math.round(inhand).toLocaleString('en-IN')},
                secondary:[
                    {label:"Basic Salary",value:"₹"+Math.round(basic).toLocaleString('en-IN')},
                    {label:"HRA",value:"₹"+Math.round(hra).toLocaleString('en-IN')},
                    {label:"PF (Employee)",value:"₹"+Math.round(pf_emp).toLocaleString('en-IN')},
                    {label:"PF (Employer)",value:"₹"+Math.round(pf_er).toLocaleString('en-IN')},
                    {label:"Professional Tax",value:"₹"+v.ptax.toLocaleString('en-IN')},
                    {label:"Special Allowance",value:"₹"+Math.round(Math.max(0,special)).toLocaleString('en-IN')},
                    {label:"Annual In-Hand",value:"₹"+Math.round(inhand*12).toLocaleString('en-IN'),pos:true}
                ],
                chart:{labels:["In-Hand","PF (Emp)","PF (Er)","PT","Other Ded"],data:[Math.round(inhand),Math.round(pf_emp),Math.round(pf_er),v.ptax,v.other_ded]}
            };
        };

  if(DB['ctcbreakup'] && DB['ctcbreakup'].calc===null) DB['ctcbreakup'].calc=function(v){
            const ctc = v.annual_ctc;
            const basic = ctc * v.basic_pct / 100;
            const hra = basic * v.hra_pct / 100;
            const bonus = ctc * v.bonus_pct / 100;
            const gratAmt = v.gratuity_inc==="Yes" ? Math.round(basic * 15 / 26 / 12) * 12 : 0;
            const pfEr = Math.min(basic, 15000*12) * 0.12;
            const pfEmp = pfEr;
            const ins = v.insurance;
            const grossMonthly = (ctc - bonus - gratAmt - pfEr - ins) / 12;
            const monthlyPF = pfEmp / 12;
            const ptax = 200;
            const inhand = grossMonthly - monthlyPF - ptax;
            return {
                main:{label:"Monthly In-Hand (est.)",value:"₹"+Math.round(inhand).toLocaleString('en-IN')},
                secondary:[
                    {label:"Annual CTC",value:"₹"+Math.round(ctc).toLocaleString('en-IN')},
                    {label:"Monthly Basic",value:"₹"+Math.round(basic/12).toLocaleString('en-IN')},
                    {label:"Monthly HRA",value:"₹"+Math.round(hra/12).toLocaleString('en-IN')},
                    {label:"Annual Bonus/Variable",value:"₹"+Math.round(bonus).toLocaleString('en-IN')},
                    {label:"Employer PF (annual)",value:"₹"+Math.round(pfEr).toLocaleString('en-IN')},
                    {label:"Gratuity (annual)",value:"₹"+Math.round(gratAmt).toLocaleString('en-IN')},
                    {label:"Medical Insurance",value:"₹"+ins.toLocaleString('en-IN')},
                    {label:"Annual In-Hand (approx.)",value:"₹"+Math.round(inhand*12).toLocaleString('en-IN'),pos:true}
                ],
                chart:{labels:["In-Hand","PF (Emp+Er)","Bonus","Gratuity","Insurance","Tax/PT"],
                    data:[Math.round(inhand*12),Math.round(pfEr+pfEmp),Math.round(bonus),Math.round(gratAmt),ins,ptax*12]}
            };
        };

  if(DB['salarycomparison'] && DB['salarycomparison'].calc===null) DB['salarycomparison'].calc=function(v){
            const oldFixed = v.old_ctc * (1 - v.old_bonus/100) - v.old_pf;
            const newFixed = v.new_ctc * (1 - v.new_bonus/100) - v.new_pf;
            const oldMonthly = Math.round(oldFixed / 12);
            const newMonthly = Math.round(newFixed / 12);
            const hike = ((v.new_ctc - v.old_ctc) / v.old_ctc * 100);
            const fixedHike = ((newFixed - oldFixed) / oldFixed * 100);
            return {
                main:{label:"CTC Hike",value:hike.toFixed(1)+"%"},
                secondary:[
                    {label:"Old CTC",value:"₹"+v.old_ctc.toLocaleString('en-IN')},
                    {label:"New CTC",value:"₹"+v.new_ctc.toLocaleString('en-IN')},
                    {label:"Old Monthly (fixed)",value:"₹"+oldMonthly.toLocaleString('en-IN')},
                    {label:"New Monthly (fixed)",value:"₹"+newMonthly.toLocaleString('en-IN')},
                    {label:"Fixed Pay Hike",value:fixedHike.toFixed(1)+"%",pos:fixedHike>0},
                    {label:"Monthly Increase",value:"₹"+(newMonthly-oldMonthly).toLocaleString('en-IN'),pos:newMonthly>oldMonthly},
                    {label:"Relocation/Joining Bonus",value:"₹"+v.relocation.toLocaleString('en-IN')}
                ],
                chart:{labels:["Old Fixed","Old Bonus","Old PF","New Fixed","New Bonus","New PF"],
                    data:[Math.round(oldFixed),Math.round(v.old_ctc*v.old_bonus/100),v.old_pf,Math.round(newFixed),Math.round(v.new_ctc*v.new_bonus/100),v.new_pf]}
            };
        };

  if(DB['goalsip'] && DB['goalsip'].calc===null) DB['goalsip'].calc=function(v){
            const r = v.rate / 12 / 100;
            const n = v.years * 12;
            const existingFV = v.existing * Math.pow(1+r, n);
            const remaining = Math.max(0, v.goal - existingFV);
            const sip = remaining > 0 ? remaining * r / ((Math.pow(1+r,n)-1)*(1+r)) : 0;
            const totalInvested = Math.round(sip) * n + v.existing;
            const returns = v.goal - totalInvested;
            return {
                main:{label:"Monthly SIP Required",value:"₹"+Math.round(sip).toLocaleString('en-IN')},
                secondary:[
                    {label:"Target Goal",value:"₹"+v.goal.toLocaleString('en-IN')},
                    {label:"Existing Corpus FV",value:"₹"+Math.round(existingFV).toLocaleString('en-IN')},
                    {label:"Remaining to Fund",value:"₹"+Math.round(remaining).toLocaleString('en-IN')},
                    {label:"Total Investment",value:"₹"+Math.round(totalInvested).toLocaleString('en-IN')},
                    {label:"Expected Returns",value:"₹"+Math.round(returns).toLocaleString('en-IN'),pos:true},
                    {label:"Daily SIP Equivalent",value:"₹"+Math.round(sip/30).toLocaleString('en-IN')+"/day"}
                ],
                chart:{a:Math.round(totalInvested),b:Math.round(Math.max(0,returns)),lA:"Invested",lB:"Returns",
                    timeline:(function(){
                        var labels=[],invArr=[],corpusArr=[];
                        for(var yr=1;yr<=v.years;yr++){
                            var months=yr*12;
                            var fv=Math.round(sip)*((Math.pow(1+r,months)-1)/r)*(1+r)+v.existing*Math.pow(1+r,months);
                            labels.push('Yr '+yr);
                            invArr.push(Math.round(Math.round(sip)*months+v.existing));
                            corpusArr.push(Math.round(fv));
                        }
                        return {labels:labels,datasets:[
                            {label:'Amount Invested',data:invArr,fill:false},
                            {label:'Corpus Value',data:corpusArr,fill:true}
                        ]};
                    })()
                }
            };
        };

  if(DB['elssreturns'] && DB['elssreturns'].calc===null) DB['elssreturns'].calc=function(v){
            const r = v.rate / 12 / 100;
            const n = v.years * 12;
            const fv = v.monthly * ((Math.pow(1+r,n)-1)/r) * (1+r);
            const invested = v.monthly * n;
            const returns = fv - invested;
            const annualInvest = Math.min(v.monthly * 12, 150000);
            const slabRate = parseFloat(v.taxslab) / 100;
            const annualTaxSaved = Math.round(annualInvest * slabRate);
            const totalTaxSaved = annualTaxSaved * v.years;
            const ltcg = Math.max(0, returns - 125000);
            const ltcgTax = Math.round(ltcg * 0.125);
            return {
                main:{label:"Maturity Value",value:"₹"+Math.round(fv).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Invested",value:"₹"+invested.toLocaleString('en-IN')},
                    {label:"Expected Returns",value:"₹"+Math.round(returns).toLocaleString('en-IN'),pos:true},
                    {label:"Annual Tax Saved (80C)",value:"₹"+annualTaxSaved.toLocaleString('en-IN'),pos:true},
                    {label:"Total Tax Saved",value:"₹"+totalTaxSaved.toLocaleString('en-IN'),pos:true},
                    {label:"LTCG Tax (12.5% above ₹1.25L)",value:"₹"+ltcgTax.toLocaleString('en-IN')},
                    {label:"Effective Return (with tax benefit)",value:((fv+totalTaxSaved-invested)/invested*100).toFixed(1)+"%",pos:true},
                    {label:"Lock-in Period",value:"3 years (shortest in 80C)"}
                ],
                chart:{labels:["Invested","Returns","Tax Saved"],data:[invested,Math.round(returns),totalTaxSaved]}
            };
        };

  if(DB['nsc'] && DB['nsc'].calc===null) DB['nsc'].calc=function(v){
            const maturity = v.amount * Math.pow(1 + v.rate/100, v.tenure);
            const interest = maturity - v.amount;
            const taxBenefit80C = Math.min(v.amount, 150000) * parseFloat(v.taxslab)/100;
            // NSC interest is re-invested and qualifies for 80C (years 1 to n-1)
            let reinvestedInterest = 0;
            for(let i=1;i<v.tenure;i++){
                reinvestedInterest += v.amount * Math.pow(1+v.rate/100,i) - v.amount * Math.pow(1+v.rate/100,i-1);
            }
            const reinvestTaxBenefit = Math.round(reinvestedInterest * parseFloat(v.taxslab)/100);
            return {
                main:{label:"Maturity Amount",value:"₹"+Math.round(maturity).toLocaleString('en-IN')},
                secondary:[
                    {label:"Total Interest",value:"₹"+Math.round(interest).toLocaleString('en-IN'),pos:true},
                    {label:"Investment",value:"₹"+v.amount.toLocaleString('en-IN')},
                    {label:"Tax Saved (80C on principal)",value:"₹"+Math.round(taxBenefit80C).toLocaleString('en-IN'),pos:true},
                    {label:"Tax Saved (reinvested interest)",value:"₹"+reinvestTaxBenefit.toLocaleString('en-IN'),pos:true},
                    {label:"Effective Return (post-tax benefit)",value:((interest+taxBenefit80C)/v.amount*100).toFixed(1)+"%",pos:true},
                    {label:"Tenure",value:v.tenure+" years (fixed)"}
                ],
                chart:{a:v.amount,b:Math.round(interest),lA:"Principal",lB:"Interest"}
            };
        };

  if(DB['apy'] && DB['apy'].calc===null) DB['apy'].calc=function(v){
            const pensionAmt = parseInt(v.pension.replace(/[₹,]/g,''));
            const yearsToContribute = 60 - v.age;
            // Approximate APY contribution table
            const table = {
                1000:{18:42,20:50,25:76,30:116,35:181,40:291},
                2000:{18:84,20:100,25:151,30:231,35:362,40:582},
                3000:{18:126,20:150,25:226,30:347,35:543,40:873},
                4000:{18:168,20:198,25:301,30:462,35:722,40:1164},
                5000:{18:210,20:248,25:376,30:577,35:902,40:1454}
            };
            const ages = [18,20,25,30,35,40];
            let contribution = 0;
            const t = table[pensionAmt];
            if(t){
                // Find closest age bracket
                let closest = 18;
                for(const a of ages){ if(v.age >= a) closest = a; }
                contribution = t[closest] || t[40] || 0;
            }
            const totalContrib = contribution * 12 * yearsToContribute;
            const corpusMultiplier = {1000:1.7,2000:3.4,3000:5.1,4000:6.8,5000:8.5};
            const corpus = (corpusMultiplier[pensionAmt]||1.7) * 100000;
            return {
                main:{label:"Monthly Contribution",value:"₹"+contribution.toLocaleString('en-IN')},
                secondary:[
                    {label:"Desired Pension",value:"₹"+pensionAmt.toLocaleString('en-IN')+"/month"},
                    {label:"Years of Contribution",value:yearsToContribute+" years"},
                    {label:"Total Contribution",value:"₹"+totalContrib.toLocaleString('en-IN')},
                    {label:"Corpus at 60",value:"₹"+corpus.toLocaleString('en-IN')},
                    {label:"Pension Starts at",value:"Age 60"},
                    {label:"Spouse gets pension",value:"Yes, after subscriber"},
                    {label:"Nominee gets corpus",value:"₹"+corpus.toLocaleString('en-IN')}
                ]
            };
        };

  if(DB['brokerage'] && DB['brokerage'].calc===null) DB['brokerage'].calc=function(v){
            const buyVal = v.buy_price * v.qty;
            const sellVal = v.sell_price * v.qty;
            const turnover = buyVal + sellVal;
            let brokerage = 0;
            if(v.broker_type==="Discount (₹20 flat)") brokerage = Math.min(20, buyVal*0.0003) + Math.min(20, sellVal*0.0003);
            else if(v.broker_type==="Traditional (0.5%)") brokerage = turnover * 0.005;
            else brokerage = v.trade_type==="Delivery (CNC)" ? 0 : Math.min(20, buyVal*0.0003)+Math.min(20, sellVal*0.0003);

            let stt = 0;
            if(v.trade_type==="Delivery (CNC)") stt = buyVal * 0.001 + sellVal * 0.001;
            else if(v.trade_type==="Intraday (MIS)") stt = sellVal * 0.00025;
            else if(v.trade_type==="F&O (Futures)") stt = sellVal * 0.0002;
            else stt = sellVal * 0.001;

            const exchangeTxn = turnover * 0.0000345;
            const gst = (brokerage + exchangeTxn) * 0.18;
            const sebi = turnover * 0.000001;
            const stamp = buyVal * 0.00015;
            const totalCharges = brokerage + stt + exchangeTxn + gst + sebi + stamp;
            const profit = sellVal - buyVal;
            const netProfit = profit - totalCharges;
            return {
                main:{label:"Net Profit/Loss",value:"₹"+netProfit.toFixed(2)},
                secondary:[
                    {label:"Gross Profit",value:"₹"+profit.toFixed(2),pos:profit>0},
                    {label:"Total Charges",value:"₹"+totalCharges.toFixed(2)},
                    {label:"Brokerage",value:"₹"+brokerage.toFixed(2)},
                    {label:"STT",value:"₹"+stt.toFixed(2)},
                    {label:"Exchange Txn Charges",value:"₹"+exchangeTxn.toFixed(2)},
                    {label:"GST (18%)",value:"₹"+gst.toFixed(2)},
                    {label:"SEBI Charges",value:"₹"+sebi.toFixed(2)},
                    {label:"Stamp Duty",value:"₹"+stamp.toFixed(2)},
                    {label:"Break-Even Sell Price",value:"₹"+((buyVal+totalCharges)/v.qty).toFixed(2)}
                ],
                chart:{labels:["Brokerage","STT","Exchange","GST","SEBI","Stamp"],data:[brokerage,stt,exchangeTxn,gst,sebi,stamp]}
            };
        };

  if(DB['taxsaving'] && DB['taxsaving'].calc===null) DB['taxsaving'].calc=function(v){
            const sec80c = Math.min(150000, v.epf + v.ppf + v.elss + v.lic);
            const sec80ccd = Math.min(50000, v.nps80ccd);
            const sec80d = Math.min(75000, v.med80d);
            const sec24b = Math.min(200000, v.hloan);
            const totalDeductions = sec80c + sec80ccd + sec80d + sec24b;
            const slabRate = parseFloat(v.taxslab) / 100;
            const taxSaved = Math.round(totalDeductions * slabRate);
            const remaining80c = Math.max(0, 150000 - v.epf - v.ppf - v.elss - v.lic);
            const remaining80ccd = Math.max(0, 50000 - v.nps80ccd);
            return {
                main:{label:"Total Tax Saved",value:"₹"+taxSaved.toLocaleString('en-IN')},
                secondary:[
                    {label:"80C Used / Limit",value:"₹"+sec80c.toLocaleString('en-IN')+" / ₹1,50,000"},
                    {label:"80CCD(1B) — NPS",value:"₹"+sec80ccd.toLocaleString('en-IN')+" / ₹50,000"},
                    {label:"80D — Medical",value:"₹"+sec80d.toLocaleString('en-IN')+" / ₹75,000"},
                    {label:"24B — Home Loan Interest",value:"₹"+sec24b.toLocaleString('en-IN')+" / ₹2,00,000"},
                    {label:"Total Deductions",value:"₹"+totalDeductions.toLocaleString('en-IN')},
                    {label:"Remaining 80C room",value:"₹"+remaining80c.toLocaleString('en-IN')},
                    {label:"Remaining NPS room",value:"₹"+remaining80ccd.toLocaleString('en-IN')},
                    {label:"Effective Tax Rate Reduction",value:(totalDeductions/v.income*100).toFixed(1)+"%"}
                ],
                chart:{labels:["80C","80CCD(1B)","80D","24B"],data:[sec80c,sec80ccd,sec80d,sec24b]}
            };
        };

  if(DB['retirementcorpus'] && DB['retirementcorpus'].calc===null) DB['retirementcorpus'].calc=function(v){
            const yearsToRetire = v.retire_age - v.age;
            const yearsInRetirement = v.life_exp - v.retire_age;
            const futureMonthly = v.monthly_exp * Math.pow(1 + v.inflation/100, yearsToRetire);
            const futureAnnual = futureMonthly * 12;
            // Corpus needed at retirement (present value of annuity)
            const realReturn = ((1 + v.return_post/100) / (1 + v.inflation/100)) - 1;
            let corpus;
            if(realReturn <= 0){
                corpus = futureAnnual * yearsInRetirement;
            } else {
                corpus = futureAnnual * (1 - Math.pow(1+realReturn, -yearsInRetirement)) / realReturn;
            }
            // Existing savings future value
            const existingFV = v.existing * Math.pow(1 + v.return_pre/100, yearsToRetire);
            const remaining = Math.max(0, corpus - existingFV);
            // Monthly SIP needed
            const r = v.return_pre / 12 / 100;
            const n = yearsToRetire * 12;
            const sip = remaining > 0 && r > 0 ? remaining * r / ((Math.pow(1+r,n)-1)*(1+r)) : 0;
            return {
                main:{label:"Retirement Corpus Needed",value:"₹"+Math.round(corpus).toLocaleString('en-IN')},
                secondary:[
                    {label:"Monthly Expenses at Retirement",value:"₹"+Math.round(futureMonthly).toLocaleString('en-IN')},
                    {label:"Years to Retirement",value:yearsToRetire+" years"},
                    {label:"Retirement Duration",value:yearsInRetirement+" years"},
                    {label:"Existing Savings FV",value:"₹"+Math.round(existingFV).toLocaleString('en-IN')},
                    {label:"Gap to Fill",value:"₹"+Math.round(remaining).toLocaleString('en-IN')},
                    {label:"Monthly SIP Required",value:"₹"+Math.round(sip).toLocaleString('en-IN')},
                    {label:"Daily SIP Equivalent",value:"₹"+Math.round(sip/30).toLocaleString('en-IN')+"/day"}
                ],
                chart:{labels:["Existing FV","SIP Corpus","Gap(if any)"],
                    data:[Math.round(existingFV),Math.round(Math.max(0,remaining)),0],
                    timeline:(function(){
                        var labels=[],savArr=[],targetArr=[];
                        for(var yr=1;yr<=yearsToRetire;yr++){
                            var months=yr*12;
                            var sipFV=Math.round(sip)*((Math.pow(1+r,months)-1)/r)*(1+r);
                            var existFV=v.existing*Math.pow(1+v.return_pre/100,yr);
                            labels.push('Age '+(v.age+yr));
                            savArr.push(Math.round(sipFV+existFV));
                            targetArr.push(Math.round(corpus));
                        }
                        return {labels:labels,datasets:[
                            {label:'Your Savings',data:savArr,fill:true},
                            {label:'Target Corpus',data:targetArr,fill:false}
                        ]};
                    })()
                }
            };
        };

  if(DB['salaryhike'] && DB['salaryhike'].calc===null) DB['salaryhike'].calc=function(v){
            const newMonthly = Math.round(v.currentSalary * (1 + v.hikePercent/100));
            const monthlyIncrease = newMonthly - v.currentSalary;
            const newAnnualCTC = Math.round(v.currentCTC * (1 + v.hikePercent/100));
            const annualIncrease = newAnnualCTC - v.currentCTC;
            const realHike = v.hikePercent - v.inflation;
            const purchasingPowerGain = realHike > 0
                ? "+" + realHike.toFixed(1) + "% real gain (beats inflation ✅)"
                : realHike.toFixed(1) + "% real loss (below inflation ⚠️)";
            const yearsToDouble = (72 / v.hikePercent).toFixed(1);
            return {
                main:{label:"New Monthly Salary",value:"₹"+newMonthly.toLocaleString('en-IN')},
                secondary:[
                    {label:"Monthly Increase",value:"₹"+monthlyIncrease.toLocaleString('en-IN'),pos:true},
                    {label:"New Annual CTC",value:"₹"+newAnnualCTC.toLocaleString('en-IN')},
                    {label:"Annual Increment",value:"₹"+annualIncrease.toLocaleString('en-IN'),pos:true},
                    {label:"Hike %",value:v.hikePercent.toFixed(1)+"%"},
                    {label:"Real Purchasing Power",value:purchasingPowerGain},
                    {label:"Salary Doubles in",value:yearsToDouble+" years (at "+v.hikePercent+"% annually)"}
                ],
                chart:{a:v.currentCTC,b:annualIncrease,lA:"Old CTC",lB:"Increment"}
            };
        };

  // ══════════════════════════════════════════════════════
  // NEW FINANCE CALCULATORS
  // ══════════════════════════════════════════════════════

  if(DB['fire'] && DB['fire'].calc===null) DB['fire'].calc=function(v){
    var fireNumber = v.annualExpense / (v.withdrawalRate/100);
    var portfolio = v.currentSavings;
    var r = v.returnRate/100;
    var years = 0;
    while(portfolio < fireNumber && years < 100){
      portfolio = (portfolio + v.annualSaving) * (1 + r);
      years++;
    }
    var coastFire = fireNumber / Math.pow(1+r, 30-years > 0 ? 30-years : 10);
    return {
      main:{label:"Years to FIRE",value:years < 100 ? years+" years" : "100+ years"},
      secondary:[
        {label:"FIRE Number",value:"₹"+Math.round(fireNumber).toLocaleString('en-IN')},
        {label:"Monthly Expense Budget",value:"₹"+Math.round(v.annualExpense/12).toLocaleString('en-IN')},
        {label:"Portfolio at FIRE",value:"₹"+Math.round(portfolio).toLocaleString('en-IN')},
        {label:"Total Invested",value:"₹"+Math.round(v.currentSavings+v.annualSaving*years).toLocaleString('en-IN')},
        {label:"Coast FIRE Number (today)",value:"₹"+Math.round(coastFire).toLocaleString('en-IN')},
        {label:"Savings Rate",value:(v.annualSaving/(v.annualExpense+v.annualSaving)*100).toFixed(1)+"%"}
      ],
      chart:{a:Math.round(v.currentSavings+v.annualSaving*years),b:Math.round(portfolio-(v.currentSavings+v.annualSaving*years)),lA:"Invested",lB:"Returns",
        timeline:(function(){
          var labels=[],invested=[],corpus=[];
          var p=v.currentSavings;
          for(var y=1;y<=Math.min(years,40);y++){
            p=(p+v.annualSaving)*(1+r);
            labels.push('Yr '+y);
            invested.push(Math.round(v.currentSavings+v.annualSaving*y));
            corpus.push(Math.round(p));
          }
          return {labels:labels,datasets:[{label:'Invested',data:invested,fill:false},{label:'Portfolio',data:corpus,fill:true}]};
        })()
      }
    };
  };

  if(DB['debtavalanche'] && DB['debtavalanche'].calc===null) DB['debtavalanche'].calc=function(v){
    var debts=[];
    if(v.debt1bal>0) debts.push({bal:v.debt1bal,rate:v.debt1rate/100/12,min:v.debt1min});
    if(v.debt2bal>0) debts.push({bal:v.debt2bal,rate:v.debt2rate/100/12,min:v.debt2min});
    if(v.debt3bal>0) debts.push({bal:v.debt3bal,rate:v.debt3rate/100/12,min:v.debt3min});
    if(debts.length===0) return {main:{label:"Error",value:"Enter at least one debt"}};
    function simulate(order){
      var ds=debts.map(function(d){return{bal:d.bal,rate:d.rate,min:d.min};});
      if(order==='avalanche') ds.sort(function(a,b){return b.rate-a.rate;});
      else ds.sort(function(a,b){return a.bal-b.bal;});
      var months=0,totalInt=0,extra=v.extraPay;
      while(ds.some(function(d){return d.bal>0;})&&months<600){
        var ex=extra;
        for(var i=0;i<ds.length;i++){
          if(ds[i].bal<=0) continue;
          var int=ds[i].bal*ds[i].rate; totalInt+=int;
          var pay=ds[i].min+ex; ex=0;
          ds[i].bal=Math.max(0,ds[i].bal+int-pay);
          if(ds[i].bal===0 && pay>ds[i].min+int) ex+=pay-ds[i].min-int;
        }
        months++;
      }
      return {months:months,totalInt:totalInt};
    }
    var av=simulate('avalanche'),sn=simulate('snowball');
    var totalDebt=debts.reduce(function(s,d){return s+d.bal;},0);
    var saved=sn.totalInt-av.totalInt;
    return {
      main:{label:"Avalanche Payoff Time",value:av.months+" months"},
      secondary:[
        {label:"Avalanche Total Interest",value:"₹"+Math.round(av.totalInt).toLocaleString('en-IN')},
        {label:"Snowball Payoff Time",value:sn.months+" months"},
        {label:"Snowball Total Interest",value:"₹"+Math.round(sn.totalInt).toLocaleString('en-IN')},
        {label:"Interest Saved (Avalanche)",value:"₹"+Math.round(Math.max(0,saved)).toLocaleString('en-IN'),pos:saved>0},
        {label:"Total Debt",value:"₹"+Math.round(totalDebt).toLocaleString('en-IN')},
        {label:"Recommendation",value:saved>1000?"Avalanche (saves ₹"+Math.round(saved).toLocaleString('en-IN')+")":"Either works — pick snowball for motivation"}
      ]
    };
  };

  if(DB['emergencyfund'] && DB['emergencyfund'].calc===null) DB['emergencyfund'].calc=function(v){
    var target=v.monthlyExpense*v.monthsCover;
    var adjustedTarget=target*(1+v.dependents*0.1);
    var gap=Math.max(0,adjustedTarget-v.currentFund);
    var monthsNeeded=v.monthlySave>0?Math.ceil(gap/v.monthlySave):Infinity;
    return {
      main:{label:"Emergency Fund Target",value:"₹"+Math.round(adjustedTarget).toLocaleString('en-IN')},
      secondary:[
        {label:"Base Target ("+v.monthsCover+" months)",value:"₹"+Math.round(target).toLocaleString('en-IN')},
        {label:"Dependent Adjustment (+"+v.dependents*10+"%)",value:"₹"+Math.round(adjustedTarget-target).toLocaleString('en-IN')},
        {label:"Current Fund",value:"₹"+Math.round(v.currentFund).toLocaleString('en-IN')},
        {label:"Gap to Fill",value:"₹"+Math.round(gap).toLocaleString('en-IN')},
        {label:"Months to Full Fund",value:monthsNeeded<Infinity?monthsNeeded+" months":"∞ (increase savings)"},
        {label:"Fund Status",value:v.currentFund>=adjustedTarget?"✅ Fully funded!":v.currentFund>=target/2?"⚠ Partially funded":"❌ Underfunded"}
      ],
      chart:{a:Math.round(v.currentFund),b:Math.round(gap),lA:"Current Fund",lB:"Gap"}
    };
  };

  if(DB['rentvsbuy'] && DB['rentvsbuy'].calc===null) DB['rentvsbuy'].calc=function(v){
    var loan=v.homePrice-v.downPayment;
    var r=v.loanRate/12/100,n=v.loanTenure*12;
    var emi=loan*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
    var totalEmi=emi*n+v.downPayment;
    var totalMaint=0,totalRent=0,rent=v.monthlyRent;
    for(var y=0;y<v.loanTenure;y++){
      totalRent+=rent*12; totalMaint+=v.maintenance;
      rent*=(1+v.rentIncrease/100);
    }
    var propertyValue=v.homePrice*Math.pow(1+v.propertyAppreciation/100,v.loanTenure);
    var buyCost=totalEmi+totalMaint-propertyValue;
    var rentCost=totalRent;
    var investReturn=v.downPayment*Math.pow(1.08,v.loanTenure);
    return {
      main:{label:"Better Option",value:buyCost<rentCost?"Buy (saves ₹"+Math.round(rentCost-buyCost).toLocaleString('en-IN')+")":"Rent (saves ₹"+Math.round(buyCost-rentCost).toLocaleString('en-IN')+")"},
      secondary:[
        {label:"Total Cost of Buying",value:"₹"+Math.round(totalEmi+totalMaint).toLocaleString('en-IN')},
        {label:"Property Value ("+v.loanTenure+"yr)",value:"₹"+Math.round(propertyValue).toLocaleString('en-IN'),pos:true},
        {label:"Net Buy Cost",value:"₹"+Math.round(buyCost).toLocaleString('en-IN')},
        {label:"Monthly EMI",value:"₹"+Math.round(emi).toLocaleString('en-IN')},
        {label:"Total Rent ("+v.loanTenure+"yr)",value:"₹"+Math.round(totalRent).toLocaleString('en-IN')},
        {label:"Down Payment if Invested @8%",value:"₹"+Math.round(investReturn).toLocaleString('en-IN')}
      ]
    };
  };

  if(DB['carleasevsbuy'] && DB['carleasevsbuy'].calc===null) DB['carleasevsbuy'].calc=function(v){
    var loan=v.carPrice-v.downPay;
    var r=v.loanRateCar/12/100,n=v.loanYears*12;
    var emi=loan*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
    var totalBuy=emi*n+v.downPay+v.annualInsurance*v.loanYears;
    var resale=v.carPrice*v.resalePercent/100;
    var netBuy=totalBuy-resale;
    var totalLease=v.monthlyLease*v.leaseYears*12;
    return {
      main:{label:"Better Option",value:netBuy<totalLease?"Buy (saves ₹"+Math.round(totalLease-netBuy).toLocaleString('en-IN')+")":"Lease (saves ₹"+Math.round(netBuy-totalLease).toLocaleString('en-IN')+")"},
      secondary:[
        {label:"Total Buy Cost",value:"₹"+Math.round(totalBuy).toLocaleString('en-IN')},
        {label:"Resale Value",value:"₹"+Math.round(resale).toLocaleString('en-IN'),pos:true},
        {label:"Net Buy Cost (after resale)",value:"₹"+Math.round(netBuy).toLocaleString('en-IN')},
        {label:"Monthly EMI",value:"₹"+Math.round(emi).toLocaleString('en-IN')},
        {label:"Total Lease Cost ("+v.leaseYears+"yr)",value:"₹"+Math.round(totalLease).toLocaleString('en-IN')},
        {label:"Monthly Cost: Buy",value:"₹"+Math.round(netBuy/(v.loanYears*12)).toLocaleString('en-IN')}
      ]
    };
  };

  if(DB['homedownpayment'] && DB['homedownpayment'].calc===null) DB['homedownpayment'].calc=function(v){
    var target=v.targetHome*v.downPct/100;
    var r=v.savingsReturn/12/100,n=v.timelineYears*12;
    var futureCurrentSaved=v.currentSaved*Math.pow(1+r,n);
    var remaining=Math.max(0,target-futureCurrentSaved);
    var monthly=remaining>0?remaining*r/((Math.pow(1+r,n)-1)*(1+r)):0;
    return {
      main:{label:"Monthly Savings Needed",value:"₹"+Math.round(monthly).toLocaleString('en-IN')},
      secondary:[
        {label:"Down Payment Target",value:"₹"+Math.round(target).toLocaleString('en-IN')},
        {label:"Current Savings Growth",value:"₹"+Math.round(futureCurrentSaved).toLocaleString('en-IN')},
        {label:"Gap to Fill via SIP",value:"₹"+Math.round(remaining).toLocaleString('en-IN')},
        {label:"Total New Savings",value:"₹"+Math.round(monthly*n).toLocaleString('en-IN')},
        {label:"Timeline",value:v.timelineYears+" years ("+n+" months)"}
      ]
    };
  };

  if(DB['loancompare'] && DB['loancompare'].calc===null) DB['loancompare'].calc=function(v){
    function calc(P,rate,tenure,fee){
      var r=rate/12/100,n=tenure;
      var emi=P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
      return {emi:emi,total:emi*n+fee,interest:emi*n-P+fee};
    }
    var b1=calc(v.amount_lc,v.rate1,v.tenure1,v.fee1);
    var b2=calc(v.amount_lc,v.rate2,v.tenure2,v.fee2);
    var b3=calc(v.amount_lc,v.rate3,v.tenure3,v.fee3);
    var best=b1.total<=b2.total&&b1.total<=b3.total?"Bank 1":b2.total<=b3.total?"Bank 2":"Bank 3";
    return {
      main:{label:"Best Option",value:best+" (lowest total cost)"},
      secondary:[
        {label:"Bank 1 EMI",value:"₹"+Math.round(b1.emi).toLocaleString('en-IN')},
        {label:"Bank 1 Total Cost",value:"₹"+Math.round(b1.total).toLocaleString('en-IN')},
        {label:"Bank 2 EMI",value:"₹"+Math.round(b2.emi).toLocaleString('en-IN')},
        {label:"Bank 2 Total Cost",value:"₹"+Math.round(b2.total).toLocaleString('en-IN')},
        {label:"Bank 3 EMI",value:"₹"+Math.round(b3.emi).toLocaleString('en-IN')},
        {label:"Bank 3 Total Cost",value:"₹"+Math.round(b3.total).toLocaleString('en-IN')}
      ]
    };
  };

  if(DB['refinance'] && DB['refinance'].calc===null) DB['refinance'].calc=function(v){
    function totalInt(P,rate,n){var r=rate/12/100;var emi=P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);return emi*n-P;}
    var intOld=totalInt(v.outstandingBal,v.currentRate_r,v.remainingMonths);
    var intNew=totalInt(v.outstandingBal,v.newRate_r,v.newTenure_r);
    var netSaved=intOld-intNew-v.closingCost;
    var breakEven=netSaved>0?Math.ceil(v.closingCost/((intOld-intNew)/v.remainingMonths)):0;
    return {
      main:{label:"Net Interest Saved",value:"₹"+Math.round(netSaved).toLocaleString('en-IN'),pos:netSaved>0},
      secondary:[
        {label:"Interest at Current Rate",value:"₹"+Math.round(intOld).toLocaleString('en-IN')},
        {label:"Interest at New Rate",value:"₹"+Math.round(intNew).toLocaleString('en-IN')},
        {label:"Refinance Costs",value:"₹"+v.closingCost.toLocaleString('en-IN')},
        {label:"Break-even In",value:netSaved>0?breakEven+" months":"Not beneficial"},
        {label:"Verdict",value:netSaved>0?"✅ Refinance saves money":"❌ Not worth refinancing"}
      ]
    };
  };

  if(DB['creditutil'] && DB['creditutil'].calc===null) DB['creditutil'].calc=function(v){
    var cards=[];
    if(v.card1Limit>0) cards.push({limit:v.card1Limit,used:v.card1Used});
    if(v.card2Limit>0) cards.push({limit:v.card2Limit,used:v.card2Used});
    if(v.card3Limit>0) cards.push({limit:v.card3Limit,used:v.card3Used});
    var totalLimit=cards.reduce(function(s,c){return s+c.limit;},0);
    var totalUsed=cards.reduce(function(s,c){return s+c.used;},0);
    var util=totalLimit>0?(totalUsed/totalLimit)*100:0;
    var rating=util<10?"Excellent":util<30?"Good":util<50?"Fair":util<75?"Poor":"Very Poor";
    var idealMax=totalLimit*0.3;
    return {
      main:{label:"Overall Utilization",value:util.toFixed(1)+"%"},
      secondary:[
        {label:"Credit Score Impact",value:rating},
        {label:"Total Credit Limit",value:"₹"+totalLimit.toLocaleString('en-IN')},
        {label:"Total Balance Used",value:"₹"+totalUsed.toLocaleString('en-IN')},
        {label:"Available Credit",value:"₹"+(totalLimit-totalUsed).toLocaleString('en-IN')},
        {label:"Ideal Max Balance (30%)",value:"₹"+Math.round(idealMax).toLocaleString('en-IN')},
        {label:"Reduce By",value:totalUsed>idealMax?"₹"+Math.round(totalUsed-idealMax).toLocaleString('en-IN'):"✅ Within ideal range"}
      ],
      chart:{a:Math.round(totalUsed),b:Math.round(totalLimit-totalUsed),lA:"Used",lB:"Available"}
    };
  };

  if(DB['insuranceneed'] && DB['insuranceneed'].calc===null) DB['insuranceneed'].calc=function(v){
    var inflatedIncome=v.annualIncome_i*((Math.pow(1+v.inflationAdj/100,v.yearsToReplace)-1)/(v.inflationAdj/100));
    var totalNeed=inflatedIncome+v.outstandingLoans+v.childrenExpense;
    var gap=Math.max(0,totalNeed-v.existingCover-v.existingSavings_i);
    var thumbRule=v.annualIncome_i*12;
    return {
      main:{label:"Recommended Cover",value:"₹"+Math.round(gap).toLocaleString('en-IN')},
      secondary:[
        {label:"Income Replacement ("+v.yearsToReplace+"yr, inflation adj.)",value:"₹"+Math.round(inflatedIncome).toLocaleString('en-IN')},
        {label:"Outstanding Loans",value:"₹"+v.outstandingLoans.toLocaleString('en-IN')},
        {label:"Children Education",value:"₹"+v.childrenExpense.toLocaleString('en-IN')},
        {label:"Total Need",value:"₹"+Math.round(totalNeed).toLocaleString('en-IN')},
        {label:"Existing Cover + Savings",value:"₹"+(v.existingCover+v.existingSavings_i).toLocaleString('en-IN')},
        {label:"Thumb Rule (12× income)",value:"₹"+thumbRule.toLocaleString('en-IN')},
        {label:"Gap",value:gap>0?"₹"+Math.round(gap).toLocaleString('en-IN')+" short":"✅ Adequately covered"}
      ],
      chart:{a:Math.round(v.existingCover+v.existingSavings_i),b:Math.round(gap),lA:"Existing Cover",lB:"Gap"}
    };
  };

  if(DB['npvirr'] && DB['npvirr'].calc===null) DB['npvirr'].calc=function(v){
    var cfs=[-v.initialInvest,v.cf1,v.cf2,v.cf3,v.cf4,v.cf5];
    var r=v.discountRate/100;
    var npv=0;
    for(var i=0;i<cfs.length;i++) npv+=cfs[i]/Math.pow(1+r,i);
    // IRR: Newton-Raphson
    var irr=0.1;
    for(var iter=0;iter<100;iter++){
      var f=0,fp=0;
      for(var j=0;j<cfs.length;j++){f+=cfs[j]/Math.pow(1+irr,j);fp-=j*cfs[j]/Math.pow(1+irr,j+1);}
      if(Math.abs(fp)<1e-10) break;
      irr=irr-f/fp;
      if(Math.abs(f)<0.01) break;
    }
    var pi=(npv+v.initialInvest)/v.initialInvest;
    var payback=0,cumCf=0;
    for(var k=1;k<cfs.length;k++){cumCf+=cfs[k];if(cumCf>=v.initialInvest){payback=k;break;}}
    return {
      main:{label:"NPV",value:"₹"+Math.round(npv).toLocaleString('en-IN'),pos:npv>0},
      secondary:[
        {label:"IRR",value:(irr*100).toFixed(2)+"%",pos:irr>r},
        {label:"Profitability Index",value:pi.toFixed(2)+"×"},
        {label:"Payback Period",value:payback>0?payback+" years":"Beyond 5 years"},
        {label:"Total Cash Inflows",value:"₹"+Math.round(cfs.slice(1).reduce(function(a,b){return a+b;},0)).toLocaleString('en-IN')},
        {label:"Initial Investment",value:"₹"+v.initialInvest.toLocaleString('en-IN')},
        {label:"Decision",value:npv>0?"✅ Accept project":"❌ Reject project"}
      ]
    };
  };

  if(DB['bondyield'] && DB['bondyield'].calc===null) DB['bondyield'].calc=function(v){
    var freq={Annual:1,"Semi-Annual":2,Quarterly:4};
    var m=freq[v.frequency]||1;
    var coupon=v.faceValue*v.couponRate/100;
    var currentYield=(coupon/v.marketPrice)*100;
    // YTM approximation: (C + (F-P)/n) / ((F+P)/2)
    var ytmApprox=((coupon/m)+(v.faceValue-v.marketPrice)/(v.yearsToMaturity*m))/((v.faceValue+v.marketPrice)/2)*m*100;
    var totalReturn=coupon*v.yearsToMaturity+(v.faceValue-v.marketPrice);
    return {
      main:{label:"Yield to Maturity (approx.)",value:ytmApprox.toFixed(2)+"%"},
      secondary:[
        {label:"Current Yield",value:currentYield.toFixed(2)+"%"},
        {label:"Annual Coupon",value:"₹"+coupon.toFixed(2)},
        {label:"Total Return (if held)",value:"₹"+Math.round(totalReturn).toLocaleString('en-IN'),pos:totalReturn>0},
        {label:"Bond Status",value:v.marketPrice<v.faceValue?"Trading at Discount":v.marketPrice>v.faceValue?"Trading at Premium":"At Par"},
        {label:"Price vs Par",value:(((v.marketPrice/v.faceValue)-1)*100).toFixed(2)+"%"}
      ]
    };
  };

  if(DB['optionprofit'] && DB['optionprofit'].calc===null) DB['optionprofit'].calc=function(v){
    var isBuy=v.optType.startsWith("Buy");
    var isCall=v.optType.includes("Call");
    var intrinsic=0,pl=0;
    if(isCall) intrinsic=Math.max(0,v.exitPrice-v.strikePrice);
    else intrinsic=Math.max(0,v.strikePrice-v.exitPrice);
    if(isBuy) pl=(intrinsic-v.premium)*v.lotSize;
    else pl=(v.premium-intrinsic)*v.lotSize;
    var breakeven=isCall?v.strikePrice+v.premium:v.strikePrice-v.premium;
    var maxLoss=isBuy?v.premium*v.lotSize:"Unlimited";
    var maxProfit=isBuy?(isCall?"Unlimited":"₹"+(v.strikePrice-v.premium)*v.lotSize):"₹"+v.premium*v.lotSize;
    return {
      main:{label:"Net P&L",value:"₹"+Math.round(pl).toLocaleString('en-IN'),pos:pl>0},
      secondary:[
        {label:"Intrinsic Value",value:"₹"+intrinsic.toFixed(2)},
        {label:"Break-even",value:"₹"+breakeven.toFixed(2)},
        {label:"Max Loss",value:typeof maxLoss==='string'?maxLoss:"₹"+maxLoss.toLocaleString('en-IN')},
        {label:"Max Profit",value:typeof maxProfit==='string'?maxProfit:maxProfit},
        {label:"ROI",value:isBuy?((pl/(v.premium*v.lotSize))*100).toFixed(1)+"%":"N/A"},
        {label:"P&L per Share",value:"₹"+(pl/v.lotSize).toFixed(2)}
      ]
    };
  };

  if(DB['forexpip'] && DB['forexpip'].calc===null) DB['forexpip'].calc=function(v){
    var pipValues={"USD/INR":0.01,"EUR/USD":0.0001,"GBP/USD":0.0001,"USD/JPY":0.01,"EUR/INR":0.01};
    var pipSize=pipValues[v.pair]||0.0001;
    var pipVal=v.pipValue_override>0?v.pipValue_override:(v.pair.endsWith("INR")?1:83);
    var riskAmount=v.accountBal*v.riskPct/100;
    var positionSize=v.stopLossPips>0?Math.floor(riskAmount/(v.stopLossPips*pipVal)):0;
    var standardLots=(positionSize/100000).toFixed(2);
    var miniLots=(positionSize/10000).toFixed(2);
    return {
      main:{label:"Position Size",value:positionSize.toLocaleString('en-IN')+" units"},
      secondary:[
        {label:"Standard Lots",value:standardLots},
        {label:"Mini Lots",value:miniLots},
        {label:"Risk Amount",value:"₹"+Math.round(riskAmount).toLocaleString('en-IN')},
        {label:"Pip Value",value:"₹"+pipVal.toFixed(2)+" per pip"},
        {label:"SL Distance",value:v.stopLossPips+" pips"},
        {label:"Pair",value:v.pair}
      ]
    };
  };

  if(DB['portfoliorebalance'] && DB['portfoliorebalance'].calc===null) DB['portfoliorebalance'].calc=function(v){
    var P=v.totalPortfolio;
    var eqCur=P*v.equityCurrent/100,dtCur=P*v.debtCurrent/100,glCur=P*v.goldCurrent/100;
    var eqTgt=P*v.equityTarget/100,dtTgt=P*v.debtTarget/100,glTgt=P*v.goldTarget/100;
    var eqDiff=eqTgt-eqCur,dtDiff=dtTgt-dtCur,glDiff=glTgt-glCur;
    function action(diff){return diff>0?"Buy ₹"+Math.round(diff).toLocaleString('en-IN'):diff<0?"Sell ₹"+Math.round(-diff).toLocaleString('en-IN'):"No change";}
    return {
      main:{label:"Rebalancing Actions",value:(v.equityTarget+v.debtTarget+v.goldTarget)===100?"Ready":"⚠ Targets must sum to 100%"},
      secondary:[
        {label:"Equity: "+action(eqDiff),value:v.equityCurrent+"% → "+v.equityTarget+"%"},
        {label:"Debt: "+action(dtDiff),value:v.debtCurrent+"% → "+v.debtTarget+"%"},
        {label:"Gold: "+action(glDiff),value:v.goldCurrent+"% → "+v.goldTarget+"%"},
        {label:"Max Drift",value:Math.max(Math.abs(v.equityCurrent-v.equityTarget),Math.abs(v.debtCurrent-v.debtTarget),Math.abs(v.goldCurrent-v.goldTarget)).toFixed(1)+"%"},
        {label:"Portfolio Value",value:"₹"+P.toLocaleString('en-IN')}
      ],
      chart:{labels:["Equity","Debt","Gold"],data:[Math.round(eqTgt),Math.round(dtTgt),Math.round(glTgt)]}
    };
  };

  if(DB['assetallocation'] && DB['assetallocation'].calc===null) DB['assetallocation'].calc=function(v){
    var riskMap={Conservative:{eq:30,dt:55,gl:15},Moderate:{eq:50,dt:35,gl:15},Aggressive:{eq:70,dt:20,gl:10},"Very Aggressive":{eq:85,dt:10,gl:5}};
    var alloc=riskMap[v.riskProfile]||riskMap.Moderate;
    var ageAdj=Math.max(0,Math.min(20,(v.ageAlloc-25)*0.5));
    alloc={eq:Math.round(alloc.eq-ageAdj),dt:Math.round(alloc.dt+ageAdj*0.7),gl:Math.round(alloc.gl+ageAdj*0.3)};
    var r=((alloc.eq*0.12+alloc.dt*0.07+alloc.gl*0.08)/100);
    var monthlyR=r/12,months=v.horizon*12;
    var fv=v.monthlyInvest_aa*((Math.pow(1+monthlyR,months)-1)/monthlyR)*(1+monthlyR);
    return {
      main:{label:"Suggested Allocation",value:alloc.eq+"% Equity / "+alloc.dt+"% Debt / "+alloc.gl+"% Gold"},
      secondary:[
        {label:"Equity Allocation",value:alloc.eq+"%"},
        {label:"Debt Allocation",value:alloc.dt+"%"},
        {label:"Gold Allocation",value:alloc.gl+"%"},
        {label:"Expected Blended Return",value:(r*100).toFixed(1)+"% p.a."},
        {label:"Projected Corpus ("+v.horizon+"yr)",value:"₹"+Math.round(fv).toLocaleString('en-IN')},
        {label:"Gap to Target",value:"₹"+Math.round(Math.max(0,v.targetCorpus-fv)).toLocaleString('en-IN')}
      ],
      chart:{labels:["Equity","Debt","Gold"],data:[alloc.eq,alloc.dt,alloc.gl]}
    };
  };

  if(DB['montecarlo'] && DB['montecarlo'].calc===null) DB['montecarlo'].calc=function(v){
    var sims=parseInt(v.simulations)||1000;
    var success=0,finalBalances=[];
    for(var s=0;s<sims;s++){
      var bal=v.corpus_mc;
      var survived=true;
      for(var y=0;y<v.yearsRetirement;y++){
        var ret=(v.avgReturn_mc/100)+(v.stdDev_mc/100)*(Math.sqrt(-2*Math.log(Math.random()))*Math.cos(2*Math.PI*Math.random()));
        bal=bal*(1+ret)-v.annualWithdrawal_mc;
        if(bal<=0){survived=false;break;}
      }
      if(survived) success++;
      finalBalances.push(Math.max(0,bal));
    }
    var rate=(success/sims*100);
    finalBalances.sort(function(a,b){return a-b;});
    var median=finalBalances[Math.floor(sims/2)];
    var p10=finalBalances[Math.floor(sims*0.1)];
    var p90=finalBalances[Math.floor(sims*0.9)];
    return {
      main:{label:"Success Rate",value:rate.toFixed(1)+"%"},
      secondary:[
        {label:"Simulations Run",value:sims.toLocaleString('en-IN')},
        {label:"Scenarios Survived",value:success.toLocaleString('en-IN')+" / "+sims.toLocaleString('en-IN')},
        {label:"Median Final Balance",value:"₹"+Math.round(median).toLocaleString('en-IN')},
        {label:"10th Percentile (worst case)",value:"₹"+Math.round(p10).toLocaleString('en-IN')},
        {label:"90th Percentile (best case)",value:"₹"+Math.round(p90).toLocaleString('en-IN')},
        {label:"Verdict",value:rate>=90?"✅ Plan is robust":rate>=70?"⚠ Consider adjustments":"❌ High failure risk"}
      ]
    };
  };

  if(DB['inflationgoal'] && DB['inflationgoal'].calc===null) DB['inflationgoal'].calc=function(v){
    var inflatedGoal=v.goalAmount_ig*Math.pow(1+v.inflationRate_ig/100,v.yearsToGoal);
    var r=v.returnRate_ig/12/100,n=v.yearsToGoal*12;
    var futureCurrentSavings=v.currentSavings_ig*Math.pow(1+r,n);
    var remaining=Math.max(0,inflatedGoal-futureCurrentSavings);
    var monthly=remaining>0?remaining*r/((Math.pow(1+r,n)-1)*(1+r)):0;
    return {
      main:{label:"Monthly SIP Needed",value:"₹"+Math.round(monthly).toLocaleString('en-IN')},
      secondary:[
        {label:"Goal (today's value)",value:"₹"+v.goalAmount_ig.toLocaleString('en-IN')},
        {label:"Inflation-Adjusted Goal",value:"₹"+Math.round(inflatedGoal).toLocaleString('en-IN')},
        {label:"Extra Due to Inflation",value:"₹"+Math.round(inflatedGoal-v.goalAmount_ig).toLocaleString('en-IN')},
        {label:"Current Savings Growth",value:"₹"+Math.round(futureCurrentSavings).toLocaleString('en-IN')},
        {label:"Gap to Fill via SIP",value:"₹"+Math.round(remaining).toLocaleString('en-IN')},
        {label:"Total Investment Required",value:"₹"+Math.round(monthly*n+v.currentSavings_ig).toLocaleString('en-IN')}
      ],
      chart:{a:Math.round(v.goalAmount_ig),b:Math.round(inflatedGoal-v.goalAmount_ig),lA:"Today's Value",lB:"Inflation Premium"}
    };
  };

  if(DB['businessloan'] && DB['businessloan'].calc===null) DB['businessloan'].calc=function(v){
    var r=v.rate_bl/12/100,n=v.tenure_bl;
    var emi=v.loanAmt_bl*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
    var totalPayment=emi*n;
    var annualDebtService=emi*12+v.otherDebt;
    var noi=v.annualRevenue-v.operatingExpenses;
    var dscr=annualDebtService>0?noi/annualDebtService:0;
    return {
      main:{label:"Monthly EMI",value:"₹"+Math.round(emi).toLocaleString('en-IN')},
      secondary:[
        {label:"Total Interest",value:"₹"+Math.round(totalPayment-v.loanAmt_bl).toLocaleString('en-IN')},
        {label:"DSCR",value:dscr.toFixed(2)+"×"},
        {label:"DSCR Status",value:dscr>=1.25?"✅ Lender-friendly (≥1.25)":dscr>=1?"⚠ Marginal":"❌ Below requirement"},
        {label:"Net Operating Income",value:"₹"+Math.round(noi).toLocaleString('en-IN')},
        {label:"Annual Debt Service",value:"₹"+Math.round(annualDebtService).toLocaleString('en-IN')},
        {label:"Total Payment",value:"₹"+Math.round(totalPayment).toLocaleString('en-IN')}
      ]
    };
  };

  if(DB['gstinvoice'] && DB['gstinvoice'].calc===null) DB['gstinvoice'].calc=function(v){
    var gstRate=parseFloat(v.gstRate_gi)||0;
    var discountedPrice=v.sellingPrice_gi*(1-v.discount_gi/100);
    var lineTotal=discountedPrice*v.quantity_gi;
    var gstAmt=lineTotal*gstRate/100;
    var invoiceTotal=lineTotal+gstAmt;
    var totalCost=v.costPrice_gi*v.quantity_gi;
    var profit=lineTotal-totalCost;
    var margin=(profit/lineTotal)*100;
    var isIntra=v.supplyType.includes("Intra");
    return {
      main:{label:"Invoice Total",value:"₹"+invoiceTotal.toFixed(2)},
      secondary:[
        {label:"Taxable Amount",value:"₹"+lineTotal.toFixed(2)},
        {label:isIntra?"CGST ("+gstRate/2+"%)":"IGST ("+gstRate+"%)",value:"₹"+(isIntra?gstAmt/2:gstAmt).toFixed(2)},
        isIntra?{label:"SGST ("+gstRate/2+"%)",value:"₹"+(gstAmt/2).toFixed(2)}:{label:"",value:""},
        {label:"Total GST",value:"₹"+gstAmt.toFixed(2)},
        {label:"Profit (before GST)",value:"₹"+profit.toFixed(2),pos:profit>0},
        {label:"Profit Margin",value:margin.toFixed(1)+"%",pos:margin>0}
      ].filter(function(r){return r.label!=='';}),
      chart:{a:Math.round(totalCost),b:Math.round(profit>0?profit:0),lA:"Cost",lB:"Profit"}
    };
  };

  if(DB['esoptax'] && DB['esoptax'].calc===null) DB['esoptax'].calc=function(v){
    var perquisite=(v.fmvOnExercise-v.grantPrice)*v.sharesQty;
    var slabRate=parseFloat(v.taxSlab)/100;
    var perquisiteTax=perquisite*slabRate;
    var capitalGain=(v.salePrice_esop-v.fmvOnExercise)*v.sharesQty;
    var isLTCG=v.holdingMonths>=12;
    var cgTax=isLTCG?Math.max(0,capitalGain-125000)*0.125:capitalGain*0.20;
    var totalTax=perquisiteTax+cgTax;
    var netProfit=(v.salePrice_esop-v.grantPrice)*v.sharesQty-totalTax;
    return {
      main:{label:"Total Tax on ESOPs",value:"₹"+Math.round(totalTax).toLocaleString('en-IN')},
      secondary:[
        {label:"Perquisite Value",value:"₹"+Math.round(perquisite).toLocaleString('en-IN')},
        {label:"Perquisite Tax (at "+Math.round(slabRate*100)+"% slab)",value:"₹"+Math.round(perquisiteTax).toLocaleString('en-IN')},
        {label:"Capital Gain ("+(isLTCG?"LTCG":"STCG")+")",value:"₹"+Math.round(capitalGain).toLocaleString('en-IN')},
        {label:(isLTCG?"LTCG Tax (12.5%)":"STCG Tax (20%)"),value:"₹"+Math.round(cgTax).toLocaleString('en-IN')},
        {label:"Net Profit (after tax)",value:"₹"+Math.round(netProfit).toLocaleString('en-IN'),pos:netProfit>0},
        {label:"Effective Tax Rate",value:((totalTax/((v.salePrice_esop-v.grantPrice)*v.sharesQty))*100).toFixed(1)+"%"}
      ]
    };
  };

  if(DB['freelancetax'] && DB['freelancetax'].calc===null) DB['freelancetax'].calc=function(v){
    var is44ADA=v.regime_ft.includes("44ADA");
    var taxableIncome=is44ADA?v.annualRevenue_ft*0.5:Math.max(0,v.annualRevenue_ft-v.expenses_ft);
    var deductions=is44ADA?0:Math.min(v.sec80c_ft,150000)+Math.min(v.healthInsurance_ft,25000);
    var netTaxable=Math.max(0,is44ADA?taxableIncome-75000:taxableIncome-deductions-50000);
    // New regime slabs
    var tax=0,rem=netTaxable;
    var slabs=[[400000,0],[400000,0.05],[400000,0.10],[400000,0.15],[400000,0.20],[400000,0.25],[Infinity,0.30]];
    for(var i=0;i<slabs.length;i++){if(rem<=0)break;var ch=Math.min(rem,slabs[i][0]);tax+=ch*slabs[i][1];rem-=ch;}
    if(netTaxable<=1200000) tax=0;
    var cess=tax*0.04;var totalTax=Math.round(tax+cess);
    var gstRevenue=v.gstRegistered.startsWith("Yes")?v.annualRevenue_ft*0.18:0;
    return {
      main:{label:"Estimated Income Tax",value:"₹"+totalTax.toLocaleString('en-IN')},
      secondary:[
        {label:"Gross Revenue",value:"₹"+v.annualRevenue_ft.toLocaleString('en-IN')},
        {label:is44ADA?"Deemed Profit (50%)":"Net Business Income",value:"₹"+Math.round(taxableIncome).toLocaleString('en-IN')},
        {label:"Taxable Income",value:"₹"+Math.round(netTaxable).toLocaleString('en-IN')},
        {label:"Effective Tax Rate",value:(totalTax/v.annualRevenue_ft*100).toFixed(1)+"%"},
        {label:"GST to Collect (18%)",value:gstRevenue>0?"₹"+Math.round(gstRevenue).toLocaleString('en-IN'):"Not applicable"},
        {label:"Take-Home (after tax)",value:"₹"+Math.round(v.annualRevenue_ft-totalTax).toLocaleString('en-IN')}
      ]
    };
  };

  if(DB['tcsremittance'] && DB['tcsremittance'].calc===null) DB['tcsremittance'].calc=function(v){
    var threshold=700000;
    var totalLRS=v.totalLRS+v.remittanceAmt;
    var amtAboveThreshold=Math.max(0,totalLRS-threshold);
    var amtBelow=v.remittanceAmt-amtAboveThreshold;
    if(amtBelow<0){amtAboveThreshold=v.remittanceAmt;amtBelow=0;}
    var rate=0;
    if(v.purpose==="Foreign Education (loan)") rate=0.005;
    else if(v.purpose==="Foreign Education (self)") rate=0.05;
    else if(v.purpose==="Medical Treatment") rate=0.05;
    else if(v.purpose==="Tour Package") rate=0.05;
    else rate=0.20;
    var tcs=amtAboveThreshold*rate;
    var tourExtra=v.purpose==="Tour Package"?Math.min(v.remittanceAmt,threshold)*0.05:0;
    tcs+=tourExtra;
    return {
      main:{label:"TCS Amount",value:"₹"+Math.round(tcs).toLocaleString('en-IN')},
      secondary:[
        {label:"Remittance Amount",value:"₹"+v.remittanceAmt.toLocaleString('en-IN')},
        {label:"Total LRS This FY",value:"₹"+Math.round(totalLRS).toLocaleString('en-IN')},
        {label:"Amount Above ₹7L Threshold",value:"₹"+Math.round(amtAboveThreshold).toLocaleString('en-IN')},
        {label:"TCS Rate",value:(rate*100).toFixed(1)+"%"},
        {label:"Purpose",value:v.purpose},
        {label:"Note",value:"TCS is adjustable against your income tax liability"}
      ]
    };
  };

  if(DB['sec80c'] && DB['sec80c'].calc===null) DB['sec80c'].calc=function(v){
    var total=v.epf80c+v.ppf80c+v.elss80c+v.lifeInsurance80c+v.nsc80c+v.tuitionFees80c+v.homeLoanPrincipal80c;
    var eligible=Math.min(total,150000);
    var slab=parseFloat(v.taxSlab80c)/100;
    var taxSaved=eligible*slab;
    var remaining=Math.max(0,150000-total);
    return {
      main:{label:"Tax Saved under 80C",value:"₹"+Math.round(taxSaved).toLocaleString('en-IN')},
      secondary:[
        {label:"Total 80C Investments",value:"₹"+total.toLocaleString('en-IN')},
        {label:"Eligible (max ₹1.5L)",value:"₹"+eligible.toLocaleString('en-IN')},
        {label:"Unused Limit",value:remaining>0?"₹"+remaining.toLocaleString('en-IN')+" — invest more!":"✅ Fully utilized"},
        {label:"Tax Slab",value:v.taxSlab80c},
        {label:"Suggested: Invest ₹"+remaining.toLocaleString('en-IN')+" in ELSS",value:remaining>0?"Additional tax saving: ₹"+Math.round(remaining*slab).toLocaleString('en-IN'):"Already optimized"}
      ],
      chart:{a:Math.round(eligible),b:Math.round(remaining),lA:"Utilized",lB:"Unused"}
    };
  };

  if(DB['hravshomeloan'] && DB['hravshomeloan'].calc===null) DB['hravshomeloan'].calc=function(v){
    var isMetro=v.metro_hvh==="Yes";
    var annBasic=v.basic_hvh*12,annHra=v.hra_hvh*12,annRent=v.rent_hvh*12;
    var r1=annHra,r2=annRent-0.1*annBasic,r3=isMetro?0.5*annBasic:0.4*annBasic;
    var hraExempt=Math.max(0,Math.min(r1,r2,r3));
    var hlInterest=Math.min(v.homeLoanInt,200000);
    var hlPrincipal80c=Math.min(v.homeLoanPrin,150000);
    var slab=parseFloat(v.slab_hvh)/100;
    var hraTaxSaved=hraExempt*slab;
    var hlTaxSaved=(hlInterest+hlPrincipal80c)*slab;
    return {
      main:{label:"Better Tax Benefit",value:hlTaxSaved>hraTaxSaved?"Home Loan (saves ₹"+Math.round(hlTaxSaved-hraTaxSaved).toLocaleString('en-IN')+" more)":"HRA (saves ₹"+Math.round(hraTaxSaved-hlTaxSaved).toLocaleString('en-IN')+" more)"},
      secondary:[
        {label:"HRA Exemption (annual)",value:"₹"+Math.round(hraExempt).toLocaleString('en-IN')},
        {label:"HRA Tax Saved",value:"₹"+Math.round(hraTaxSaved).toLocaleString('en-IN')},
        {label:"Home Loan Interest (24b)",value:"₹"+Math.round(hlInterest).toLocaleString('en-IN')},
        {label:"Home Loan Principal (80C)",value:"₹"+Math.round(hlPrincipal80c).toLocaleString('en-IN')},
        {label:"Home Loan Tax Saved",value:"₹"+Math.round(hlTaxSaved).toLocaleString('en-IN')},
        {label:"Difference",value:"₹"+Math.round(Math.abs(hlTaxSaved-hraTaxSaved)).toLocaleString('en-IN')}
      ]
    };
  };

  if(DB['proftax'] && DB['proftax'].calc===null) DB['proftax'].calc=function(v){
    var ptRates={
      Maharashtra:function(s){return s<=7500?0:s<=10000?175:200;},
      Karnataka:function(s){return s<=15000?0:s<=25000?200:200;},
      "West Bengal":function(s){return s<=10000?0:s<=15000?110:s<=25000?130:s<=40000?150:200;},
      "Andhra Pradesh":function(s){return s<=15000?0:s<=20000?150:200;},
      Telangana:function(s){return s<=15000?0:s<=20000?150:200;},
      "Tamil Nadu":function(s){return s<=21000?0:s<=30000?135:s<=45000?315:s<=60000?690:s<=75000?1025:1250;},
      Gujarat:function(s){return s<=6000?0:s<=9000?80:s<=12000?150:200;},
      "Madhya Pradesh":function(s){return s<=18750?0:s<=25000?125:208;},
      Kerala:function(s){return s<=12000?0:s<=18000?120:s<=25000?180:s<=30000?250:208;},
      Bihar:function(s){return s<=25000?0:s<=50000?83:208;},
      Odisha:function(s){return s<=13304?0:s<=25000?125:s<=33333?167:200;},
      Assam:function(s){return s<=10000?0:s<=15000?150:s<=25000?180:208;},
      Jharkhand:function(s){return s<=25000?0:s<=40000?150:200;},
      Meghalaya:function(s){return s<=14999?0:s<=20000?150:200;},
      Tripura:function(s){return s<=7500?0:s<=10000?120:s<=15000?140:150;},
      "Other (no PT)":function(){return 0;}
    };
    var fn=ptRates[v.state_pt]||function(){return 0;};
    var monthly=fn(v.grossSalary_pt);
    var annual=monthly*12;
    if(annual>2500) annual=2500;
    return {
      main:{label:"Monthly Professional Tax",value:"₹"+monthly},
      secondary:[
        {label:"Annual Professional Tax",value:"₹"+annual},
        {label:"State",value:v.state_pt},
        {label:"Gross Salary",value:"₹"+v.grossSalary_pt.toLocaleString('en-IN')},
        {label:"PT Deductible from Income Tax",value:"Yes (under Sec 16)"},
        {label:"Max PT (Constitutional Limit)",value:"₹2,500 per year"}
      ]
    };
  };

  if(DB['leaveencash'] && DB['leaveencash'].calc===null) DB['leaveencash'].calc=function(v){
    var dailySalary=v.basicSalary_le/30;
    var grossEncash=dailySalary*v.leaveBalance;
    var isGovt=v.govtEmployee.startsWith("Yes");
    var exempt=0;
    if(isGovt){
      exempt=grossEncash;
    } else {
      var limit1=300000; // old was 3L, now 25L from FY23-24
      var limit2=v.basicSalary_le*10;
      var limit3=dailySalary*Math.min(v.leaveBalance,30*v.yearsOfService_le);
      var limit4=2500000;
      exempt=Math.min(grossEncash,limit1,limit2,limit3,limit4);
    }
    var taxable=Math.max(0,grossEncash-exempt);
    return {
      main:{label:"Leave Encashment Amount",value:"₹"+Math.round(grossEncash).toLocaleString('en-IN')},
      secondary:[
        {label:"Tax-Exempt Portion",value:"₹"+Math.round(exempt).toLocaleString('en-IN'),pos:true},
        {label:"Taxable Portion",value:"₹"+Math.round(taxable).toLocaleString('en-IN')},
        {label:"Daily Salary",value:"₹"+Math.round(dailySalary).toLocaleString('en-IN')},
        {label:"Leave Balance",value:v.leaveBalance+" days"},
        {label:"Status",value:isGovt?"Fully tax-free (Govt)":"Exempt up to ₹25L (Private)"}
      ]
    };
  };

  // ══════════════════════════════════════════════════════
  // NEW FINANCE CALCULATORS — April 2026 Batch
  // ══════════════════════════════════════════════════════

  if(DB['sgb'] && DB['sgb'].calc===null) DB['sgb'].calc=function(v){
    var amount=v.sgb_amount, issuePrice=v.sgb_issuePrice, expectedPrice=v.sgb_expectedPrice;
    var holdingText=typeof v.sgb_holding==='string'?v.sgb_holding:'8 years (maturity)';
    var years=holdingText.includes('5')?5:8;
    var grams=amount/issuePrice;
    var interestRate=0.025; // 2.5% p.a. on issue price
    var annualInterest=amount*interestRate;
    var totalInterest=annualInterest*years;
    var maturityValue=grams*expectedPrice;
    var capitalGain=maturityValue-amount;
    var totalReturn=maturityValue+totalInterest;
    var totalProfit=totalReturn-amount;
    var cagr=(Math.pow(totalReturn/amount,1/years)-1)*100;
    var taxFree=years===8;
    return {
      main:{label:"Total Return (incl. interest)",value:"₹"+Math.round(totalReturn).toLocaleString('en-IN')},
      secondary:[
        {label:"Gold Grams Purchased",value:grams.toFixed(3)+" g"},
        {label:"Gold Value at Maturity",value:"₹"+Math.round(maturityValue).toLocaleString('en-IN')},
        {label:"Capital Gain",value:"₹"+Math.round(capitalGain).toLocaleString('en-IN'),pos:capitalGain>0},
        {label:"Interest Earned (2.5% p.a.)",value:"₹"+Math.round(totalInterest).toLocaleString('en-IN')},
        {label:"Annual Interest",value:"₹"+Math.round(annualInterest).toLocaleString('en-IN')},
        {label:"Total Profit",value:"₹"+Math.round(totalProfit).toLocaleString('en-IN'),pos:totalProfit>0},
        {label:"Effective CAGR",value:cagr.toFixed(2)+"%"},
        {label:"Capital Gains Tax",value:taxFree?"Tax-free (8-year maturity) ✅":"Taxable at slab rate (premature) ⚠"},
        {label:"Holding Period",value:years+" years"}
      ],
      chart:{a:Math.round(amount),b:Math.round(totalProfit),lA:"Invested",lB:"Returns"}
    };
  };

  if(DB['foTurnover'] && DB['foTurnover'].calc===null) DB['foTurnover'].calc=function(v){
    // ICAI guidelines: Futures turnover = absolute(profit) + absolute(loss)
    var futuresTurnover=Math.abs(v.fo_futuresProfit)+Math.abs(v.fo_futuresLoss);
    // Options turnover = premium received + absolute(P&L difference)
    var optionsTurnover=Math.abs(v.fo_optionsPremium)+Math.abs(v.fo_optionsPL);
    var totalTurnover=futuresTurnover+optionsTurnover;
    var netPL=(v.fo_futuresProfit-v.fo_futuresLoss)+(v.fo_optionsPL);
    var profitPct=totalTurnover>0?(Math.abs(netPL)/totalTurnover*100):0;
    var auditRequired=totalTurnover>10000000||(totalTurnover>20000000&&profitPct<6);
    var presumptiveEligible=totalTurnover<=20000000;
    return {
      main:{label:"Total F&O Turnover",value:"₹"+Math.round(totalTurnover).toLocaleString('en-IN')},
      secondary:[
        {label:"Futures Turnover",value:"₹"+Math.round(futuresTurnover).toLocaleString('en-IN')},
        {label:"Options Turnover",value:"₹"+Math.round(optionsTurnover).toLocaleString('en-IN')},
        {label:"Net Profit/Loss",value:"₹"+Math.round(netPL).toLocaleString('en-IN'),pos:netPL>0,neg:netPL<0},
        {label:"Profit % of Turnover",value:profitPct.toFixed(2)+"%"},
        {label:"Tax Audit Required?",value:auditRequired?"Yes — 44AB audit required ⚠":"No ✅"},
        {label:"44AD Presumptive?",value:presumptiveEligible?"Eligible (turnover ≤ ₹2 Cr) ✅":"Not eligible ❌"},
        {label:"ITR Form",value:"ITR-3 (Business Income)"},
        {label:"Due Date",value:auditRequired?"31 Oct (audit)":"31 Jul"}
      ]
    };
  };

  if(DB['presumptiveTax'] && DB['presumptiveTax'].calc===null) DB['presumptiveTax'].calc=function(v){
    var type=v.pt_type||"Business (44AD)";
    var turnover=v.pt_turnover, cashPct=v.pt_cashPct;
    var cashTurnover=turnover*cashPct/100;
    var digitalTurnover=turnover-cashTurnover;
    var presumptiveIncome;
    if(type.includes("44AD")){
      // Business: 8% of cash, 6% of digital
      presumptiveIncome=cashTurnover*0.08+digitalTurnover*0.06;
    } else {
      // Professional 44ADA: 50% of gross receipts
      presumptiveIncome=turnover*0.50;
    }
    // Income tax calculation (New Regime)
    var taxable=Math.max(0,presumptiveIncome-75000);
    var tax=0;
    var slabs=[[400000,0],[400000,0.05],[400000,0.10],[400000,0.15],[400000,0.20],[400000,0.25],[Infinity,0.30]];
    var rem=taxable;
    for(var i=0;i<slabs.length;i++){
      if(rem<=0) break;
      var chunk=Math.min(rem,slabs[i][0]);
      tax+=chunk*slabs[i][1]; rem-=chunk;
    }
    if(taxable<=1200000) tax=0;
    var cess=Math.round(tax*0.04);
    var total=Math.round(tax)+cess;
    var effectiveRate=turnover>0?(total/turnover*100):0;
    return {
      main:{label:"Tax Payable (New Regime)",value:"₹"+total.toLocaleString('en-IN')},
      secondary:[
        {label:"Section",value:type.includes("44AD")?"44AD (Business)":"44ADA (Professional)"},
        {label:"Presumptive Income",value:"₹"+Math.round(presumptiveIncome).toLocaleString('en-IN')},
        {label:"Income as % of Turnover",value:(presumptiveIncome/turnover*100).toFixed(1)+"%"},
        {label:"Cash Turnover (8%)",value:"₹"+Math.round(cashTurnover).toLocaleString('en-IN')},
        {label:"Digital Turnover (6%)",value:"₹"+Math.round(digitalTurnover).toLocaleString('en-IN')},
        {label:"Base Tax",value:"₹"+Math.round(tax).toLocaleString('en-IN')},
        {label:"Health & Edu Cess (4%)",value:"₹"+cess.toLocaleString('en-IN')},
        {label:"Effective Tax Rate",value:effectiveRate.toFixed(2)+"% of turnover"},
        {label:"ITR Form",value:"ITR-4 (Sugam)"},
        {label:"Turnover Limit",value:type.includes("44AD")?"₹3 Cr (digital) / ₹2 Cr (cash)":"₹75 Lakh"}
      ]
    };
  };

  if(DB['homeloanTaxBenefit'] && DB['homeloanTaxBenefit'].calc===null) DB['homeloanTaxBenefit'].calc=function(v){
    var interest=v.hltb_interest, principal=v.hltb_principal, income=v.hltb_income;
    var other80c=v.hltb_other80c;
    var isSelfOccupied=v.hltb_property.includes("Self");
    // Section 24b: Interest deduction
    var maxInterest=isSelfOccupied?200000:Infinity;
    var interestDeduction=Math.min(interest,maxInterest);
    // Section 80C: Principal deduction (within 1.5L total 80C limit)
    var available80c=Math.max(0,150000-other80c);
    var principalDeduction=Math.min(principal,available80c);
    var totalDeduction=interestDeduction+principalDeduction;
    // Tax saving at marginal rate (assume 30% bracket for high income, else estimate)
    var marginalRate=income>1500000?0.312:income>1200000?0.208:income>900000?0.156:0.052;
    var taxSaving=Math.round(totalDeduction*marginalRate);
    var monthlyTaxSaving=Math.round(taxSaving/12);
    return {
      main:{label:"Annual Tax Saving",value:"₹"+taxSaving.toLocaleString('en-IN')},
      secondary:[
        {label:"Section 24b (Interest)",value:"₹"+Math.round(interestDeduction).toLocaleString('en-IN')+(isSelfOccupied?" (max ₹2L)":"")},
        {label:"Section 80C (Principal)",value:"₹"+Math.round(principalDeduction).toLocaleString('en-IN')+" of ₹1.5L limit"},
        {label:"Other 80C Used",value:"₹"+other80c.toLocaleString('en-IN')},
        {label:"Total Deduction",value:"₹"+Math.round(totalDeduction).toLocaleString('en-IN')},
        {label:"Monthly Tax Saving",value:"₹"+monthlyTaxSaving.toLocaleString('en-IN')},
        {label:"Marginal Rate Used",value:(marginalRate*100).toFixed(1)+"%"},
        {label:"Property Type",value:v.hltb_property},
        {label:"Regime",value:"Old Regime Only ⚠"}
      ],
      chart:{a:Math.round(interestDeduction),b:Math.round(principalDeduction),lA:"24b Interest",lB:"80C Principal"}
    };
  };

  if(DB['indexedCost'] && DB['indexedCost'].calc===null) DB['indexedCost'].calc=function(v){
    // Cost Inflation Index (CII) values — base year 2001-02 = 100
    var cii={"2001-02":100,"2002-03":105,"2003-04":109,"2004-05":113,"2005-06":117,"2006-07":122,"2007-08":129,"2008-09":137,"2009-10":148,"2010-11":167,"2011-12":184,"2012-13":200,"2013-14":220,"2014-15":240,"2015-16":254,"2016-17":264,"2017-18":272,"2018-19":280,"2019-20":289,"2020-21":301,"2021-22":317,"2022-23":331,"2023-24":348,"2024-25":363,"2025-26":377};
    var purchaseCII=cii[v.ic_purchaseYear]||100;
    var saleCII=cii[v.ic_saleYear]||377;
    var indexedCost=v.ic_purchasePrice*(saleCII/purchaseCII);
    var ltcgWithIndex=v.ic_salePrice-indexedCost;
    var ltcgWithout=v.ic_salePrice-v.ic_purchasePrice;
    var taxWithIndex=Math.max(0,ltcgWithIndex)*0.20;
    var taxWithout=Math.max(0,ltcgWithout)*0.125;
    var betterOption=taxWithIndex<taxWithout?"20% with Indexation":"12.5% without Indexation";
    return {
      main:{label:"Indexed Cost of Acquisition",value:"₹"+Math.round(indexedCost).toLocaleString('en-IN')},
      secondary:[
        {label:"Purchase CII ("+v.ic_purchaseYear+")",value:purchaseCII},
        {label:"Sale CII ("+v.ic_saleYear+")",value:saleCII},
        {label:"LTCG (with indexation)",value:"₹"+Math.round(ltcgWithIndex).toLocaleString('en-IN')},
        {label:"Tax @20% (with indexation)",value:"₹"+Math.round(taxWithIndex).toLocaleString('en-IN')},
        {label:"LTCG (without indexation)",value:"₹"+Math.round(ltcgWithout).toLocaleString('en-IN')},
        {label:"Tax @12.5% (without)",value:"₹"+Math.round(taxWithout).toLocaleString('en-IN')},
        {label:"Better Option",value:betterOption+" ✅"},
        {label:"Tax Saved",value:"₹"+Math.round(Math.abs(taxWithIndex-taxWithout)).toLocaleString('en-IN'),pos:true}
      ],
      chart:{a:Math.round(Math.min(taxWithIndex,taxWithout)),b:Math.round(Math.max(taxWithIndex,taxWithout)),lA:"Lower Tax",lB:"Higher Tax"}
    };
  };

  if(DB['goldComparison'] && DB['goldComparison'].calc===null) DB['goldComparison'].calc=function(v){
    var amount=v.gc_amount, years=v.gc_years, goldReturn=v.gc_goldReturn/100;
    var taxSlab=parseFloat(v.gc_taxSlab)/100;
    var goldValue=amount*Math.pow(1+goldReturn,years);
    var gain=goldValue-amount;
    // Digital Gold: ~3% buy+sell spread, taxed at slab rate
    var dgBuySpread=0.015, dgSellSpread=0.015;
    var dgEffective=amount*(1-dgBuySpread);
    var dgMaturity=dgEffective*Math.pow(1+goldReturn,years)*(1-dgSellSpread);
    var dgGain=dgMaturity-amount;
    var dgTax=Math.max(0,dgGain)*taxSlab;
    var dgNet=dgMaturity-dgTax;
    // SGB: 2.5% interest + tax-free capital gains at 8 years
    var sgbInterest=amount*0.025*years;
    var sgbInterestTax=sgbInterest*taxSlab;
    var sgbCapitalGain=gain;
    var sgbCapitalTax=years>=8?0:sgbCapitalGain*taxSlab;
    var sgbNet=goldValue+sgbInterest-sgbInterestTax-sgbCapitalTax;
    // Gold ETF: ~0.5% expense ratio, taxed
    var etfExpense=0.005;
    var etfReturn=goldReturn-etfExpense;
    var etfValue=amount*Math.pow(1+etfReturn,years);
    var etfGain=etfValue-amount;
    var etfTax=Math.max(0,etfGain)*(years>=1?0.125:taxSlab);
    var etfNet=etfValue-etfTax;
    var best=sgbNet>=dgNet&&sgbNet>=etfNet?"SGB":etfNet>=dgNet?"Gold ETF":"Digital Gold";
    return {
      main:{label:"Best Option",value:best+" ✅"},
      secondary:[
        {label:"SGB Net Return",value:"₹"+Math.round(sgbNet).toLocaleString('en-IN'),pos:true},
        {label:"SGB Interest (2.5%)",value:"₹"+Math.round(sgbInterest).toLocaleString('en-IN')},
        {label:"SGB Capital Gains Tax",value:years>=8?"Tax-free ✅":"₹"+Math.round(sgbCapitalTax).toLocaleString('en-IN')},
        {label:"Gold ETF Net Return",value:"₹"+Math.round(etfNet).toLocaleString('en-IN')},
        {label:"ETF Tax (12.5% LTCG)",value:"₹"+Math.round(etfTax).toLocaleString('en-IN')},
        {label:"Digital Gold Net Return",value:"₹"+Math.round(dgNet).toLocaleString('en-IN')},
        {label:"Digital Gold Spread Cost",value:(dgBuySpread+dgSellSpread)*100+"% buy+sell"},
        {label:"Gold Value ("+years+"yr)",value:"₹"+Math.round(goldValue).toLocaleString('en-IN')}
      ],
      chart:{labels:["SGB","Gold ETF","Digital Gold"],data:[Math.round(sgbNet),Math.round(etfNet),Math.round(dgNet)]}
    };
  };

  if(DB['rentYield'] && DB['rentYield'].calc===null) DB['rentYield'].calc=function(v){
    var annualRent=v.ry_monthlyRent*12;
    var effectiveRent=v.ry_monthlyRent*(12-v.ry_vacancy);
    var annualCosts=v.ry_maintenance+v.ry_propertyTax;
    var grossYield=(annualRent/v.ry_propertyValue)*100;
    var netIncome=effectiveRent-annualCosts;
    var netYield=(netIncome/v.ry_propertyValue)*100;
    var monthlyNet=Math.round(netIncome/12);
    var fdComparison=v.ry_propertyValue*0.07; // 7% FD return
    var fdVsRent=fdComparison-netIncome;
    return {
      main:{label:"Gross Rental Yield",value:grossYield.toFixed(2)+"%"},
      secondary:[
        {label:"Net Rental Yield",value:netYield.toFixed(2)+"%"},
        {label:"Annual Gross Rent",value:"₹"+Math.round(annualRent).toLocaleString('en-IN')},
        {label:"Effective Rent (after vacancy)",value:"₹"+Math.round(effectiveRent).toLocaleString('en-IN')},
        {label:"Annual Costs",value:"₹"+annualCosts.toLocaleString('en-IN')},
        {label:"Net Annual Income",value:"₹"+Math.round(netIncome).toLocaleString('en-IN')},
        {label:"Net Monthly Income",value:"₹"+monthlyNet.toLocaleString('en-IN')},
        {label:"If FD instead (7%)",value:"₹"+Math.round(fdComparison).toLocaleString('en-IN')+"/yr"},
        {label:"FD vs Rent Gap",value:"₹"+Math.round(Math.abs(fdVsRent)).toLocaleString('en-IN')+(fdVsRent>0?" more from FD ⚠":" more from rent ✅")}
      ],
      chart:{a:Math.round(netIncome),b:Math.round(annualCosts),lA:"Net Rental Income",lB:"Annual Costs"}
    };
  };

  // Signal that this category is ready
  if(typeof window!=='undefined'&&window._calcCatLoaded) window._calcCatLoaded('finance');
})();
