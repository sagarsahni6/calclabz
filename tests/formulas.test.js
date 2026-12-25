/* Known-answer formula tests — loads the real DB + category calc files in a VM.
   Run: node tests/formulas.test.js */
const fs = require('fs'); const path = require('path'); const vm = require('vm'); const assert = require('assert');
const ctx = { console, window: {} }; vm.createContext(ctx);
for (const f of ['calculators-core.js','calculators-finance.js','calculators-health.js','calculators-math.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','assets','js',f),'utf8'), ctx, {filename:f});
}
const DB = vm.runInContext('DB', ctx);
let passed=0, failed=0;
function t(name, fn){ try{ fn(); console.log('PASS',name); passed++; }catch(e){ console.error('FAIL',name,'-',e.message); failed++; } }
const num = r => parseFloat(String(r.main.value).replace(/[₹,]/g,''));
const sec = (r,label) => { const x=(r.secondary||[]).find(s=>String(s.label).includes(label)); assert(x,'missing secondary '+label); return x.value; };

t('EMI 10L 8.5% 240mo = 8678', ()=> assert.strictEqual(num(DB.emi.calc({principal:1000000,rate:8.5,tenure:240})), 8678));
t('EMI 0% = P/n', ()=> assert.strictEqual(num(DB.emi.calc({principal:120000,rate:0,tenure:12})), 10000));
t('SIP 5000 12% 10y ~11.62L', ()=> { const v=num(DB.sip.calc({monthly:5000,return:12,years:10})); assert(Math.abs(v-1161695)<2000, v); });
t('SIP 0% no NaN', ()=> assert.strictEqual(num(DB.sip.calc({monthly:5000,return:0,years:10})), 600000));
t('GST intra-state splits CGST/SGST only', ()=> { const r=DB.gst.calc({net:1000,rate:'18%',supply:'Intra-state (CGST+SGST)'}); assert.strictEqual(num(r),1180); assert(String(sec(r,'CGST')).includes('90')); assert(!(r.secondary||[]).some(s=>String(s.label).startsWith('IGST'))); });
t('GST inter-state IGST only', ()=> { const r=DB.gst.calc({net:1000,rate:'18%',supply:'Inter-state (IGST)'}); assert(String(sec(r,'IGST')).includes('180')); assert(!(r.secondary||[]).some(s=>String(s.label).startsWith('CGST'))); });
t('Compound interest 1L 8% 5y', ()=> { const v=num(DB.compoundinterest.calc({principal:100000,rate:8,time:5,compound:'Annually'})); assert(Math.abs(v-46932.81)<1,v); });
t('Compound 0% doubling never', ()=> { const r=DB.compoundinterest.calc({principal:100000,rate:0,time:5,compound:'Annually'}); assert.strictEqual(num(r),0); assert(String(sec(r,'Doubling')).includes('Never')); });
t('Simple interest + time 0 guard', ()=> { assert.strictEqual(num(DB.simpleinterest.calc({principal:100000,rate:6,time:2})),12000); assert(!/NaN|Infinity/.test(JSON.stringify(DB.simpleinterest.calc({principal:100000,rate:6,time:0})))); });
t('Tax new regime salary 12.75L = 0 (87A)', ()=> assert.strictEqual(num(DB.incometax.calc({income:1275000,regime:'New Regime',age:'Below 60'})),0));
t('Tax new regime marginal relief: salary 12.85L taxable 12.10L tax=10400', ()=> assert.strictEqual(num(DB.incometax.calc({income:1285000,regime:'New Regime',age:'Below 60'})),10400));
t('Tax new regime salary 24.75L taxable 24L = 312000', ()=> assert.strictEqual(num(DB.incometax.calc({income:2475000,regime:'New Regime',age:'Below 60'})),312000));
t('Tax old regime salary 5.5L taxable 5L = 0 (87A)', ()=> assert.strictEqual(num(DB.incometax.calc({income:550000,regime:'Old Regime',age:'Below 60'})),0));
t('Tax old regime salary 10.5L taxable 10L = 117000', ()=> assert.strictEqual(num(DB.incometax.calc({income:1050000,regime:'Old Regime',age:'Below 60'})),117000));
t('PPF 0% no NaN', ()=> assert.strictEqual(num(DB.ppf.calc({contribution:5000,years:15,rate:0})),900000));
t('FD 1L 7% 5y quarterly', ()=> { const v=num(DB.fd.calc({principal:100000,rate:7,years:5})); assert(Math.abs(v-141478)<5,v); });
t('RD 0% no NaN', ()=> assert.strictEqual(num(DB.rd.calc({monthly_rd:5000,rate_rd:0,tenure_rd:24})),120000));
t('RD 5000 6.5% 24mo > deposited', ()=> { const v=num(DB.rd.calc({monthly_rd:5000,rate_rd:6.5,tenure_rd:24})); assert(v>120000&&v<130000,v); });
t('BMI 70kg 170cm = 24.2 Asian Overweight / WHO Normal', ()=> { const r=DB.bmi.calc({weight:70,height:170}); assert.strictEqual(r.main.value,'24.2'); assert(String(sec(r,'Asian')).includes('Overweight')); assert(String(sec(r,'WHO')).includes('Normal')); });
t('BMI healthy Asian normal', ()=> { const r=DB.bmi.calc({weight:60,height:170}); assert(String(sec(r,'Asian')).includes('Normal')); });
t('BMR male 70/170/30 Mifflin = 1618', ()=> assert(String(DB.bmr.calc({weight:70,height:170,age:30,gender:'Male'}).main.value).startsWith('1618')));
t('TDEE uses same Mifflin BMR x1.55', ()=> { const r=DB.tdee.calc({weight:70,height:170,age:30,gender:'Male',activity:'Moderate'}); assert(String(sec(r,'BMR')).startsWith('1618'), sec(r,'BMR')); assert(String(r.main.value).startsWith('2507'), r.main.value); });
t('Percentage 25% of 200 = 50, val 0 guard', ()=> { assert.strictEqual(num(DB.percentage.calc({val:200,pct:25})),50); assert(!/NaN|Infinity/.test(JSON.stringify(DB.percentage.calc({val:0,pct:25})))); });
t('No NaN/Infinity in sampled edge outputs', ()=> {
  const outs=[DB.emi.calc({principal:0,rate:0,tenure:12}),DB.sip.calc({monthly:0,return:0,years:1}),DB.gst.calc({net:0,rate:'0%',supply:'Intra-state (CGST+SGST)'}),DB.incometax.calc({income:0,regime:'New Regime',age:'Below 60'})];
  assert(!/NaN|Infinity/.test(JSON.stringify(outs)));
});
console.log(`\nformulas: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
