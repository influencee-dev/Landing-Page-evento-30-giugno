const {chromium}=require('playwright');
(async()=>{const vid=+process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(`window.VID=${vid}`);
await p.goto('file://'+__dirname+'/serie.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
const C=await p.evaluate(()=>window.CUES.map(c=>[c.a,c.b]));const T=await p.evaluate(()=>window.T_END);
const ts=[1.9,...C.map(([a,b])=>a+.8*(b-a)),T-.3];let i=0;
for(const t of ts){await p.evaluate(t=>render(t),t);await p.screenshot({path:`${__dirname}/st/v${vid}_${String(i++).padStart(2,'0')}.png`});}
console.log('v'+vid,'T',T.toFixed(1),'frames',ts.length);await b.close();})();
