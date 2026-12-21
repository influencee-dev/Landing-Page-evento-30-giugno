const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
(async()=>{const [,,html,mode,out]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});if(process.env.VID)await p.addInitScript(`window.VID=${process.env.VID}`);if(process.env.PROMPTER)await p.addInitScript('window.PROMPTER=true');if(process.env.TIMES)await p.addInitScript(`window.TIMES=${fs.readFileSync(process.env.TIMES,'utf8')}`);
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
const info=await p.evaluate(()=>({T:window.T_END,C:window.CUES}));
if(mode==='stills'){const ts=out.split(',').map(Number);for(const t of ts){await p.evaluate(t=>render(t),t);await p.screenshot({path:`s_${t}.png`});}console.log('T_END',info.T.toFixed(1),info.C.map(c=>c.a.toFixed(1)).join(' '));}
else{const fps=30,N=Math.ceil(((+process.env.TMAX||info.T)+(+process.env.PRE||0))*fps);const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium',out]);
for(let f=0;f<N;f++){await p.evaluate(t=>render(t),f/fps-(+process.env.PRE||0));const buf=await p.screenshot({type:'jpeg',quality:93});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));
const pad=n=>String(n).padStart(2,'0'),ts=s=>{const ms=Math.round(s*1000);return `${pad(Math.floor(ms/3600000))}:${pad(Math.floor(ms/60000)%60)}:${pad(Math.floor(ms/1000)%60)},${String(ms%1000).padStart(3,'0')}`};
fs.writeFileSync(out.replace(/\.mp4$/,'.srt'),info.C.map((c,i)=>`${i+1}\n${ts(c.a)} --> ${ts(c.b)}\n${c.s}\n`).join('\n'));console.log('frames',N);}
await b.close();})();
