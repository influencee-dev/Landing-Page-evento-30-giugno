#!/usr/bin/env python3
"""Crea i video Academy creator con voce OpenAI (ChatGPT) e musica.
Uso: python3 crea_video.py 1 2 3 ...   (serve OPENAI_API_KEY o il segreto di rete per api.openai.com)
Voce: VOCE=coral (default), modello gpt-4o-mini-tts."""
import json,os,re,sys,subprocess,urllib.request,wave
D=os.path.dirname(os.path.abspath(__file__))
TESTI=json.load(open(f'{D}/testi.json')); SEZ=json.load(open(f'{D}/sezioni.json'))
VOCE=os.environ.get('VOCE','coral')
ISTR=("Parla in italiano naturale, con accento italiano neutro. Sei Giorgia, fondatrice di Influencee, "
      "e spieghi a una creator come a un'amica: tono caldo, sicuro, sorridente, ritmo tranquillo, pause brevi tra le frasi. "
      "Il nome del marchio si pronuncia influensìi, con l'accento sulla i finale e la i lunga.")
def sh(*a): subprocess.run(a,check=True)
def dur(p): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))
def tts(text,out):
    if os.path.exists(out): return
    if os.environ.get('FAKE'):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','lavfi','-i',f'sine=f=220:d={len(text.split())*.36}','-af','volume=0.3',out],check=True);return
    text=re.sub(r"[Ii]nfluencee","Influensìi",text)  # pronuncia corretta; i sottotitoli restano «Influencee»
    body=json.dumps({"model":"gpt-4o-mini-tts","voice":VOCE,"input":text,"instructions":ISTR,"response_format":"wav"}).encode()
    h={"Content-Type":"application/json"}
    k=os.environ.get('OPENAI_API_KEY'); h["Authorization"]=f"Bearer {k or 'dal-proxy'}"
    r=urllib.request.urlopen(urllib.request.Request("https://api.openai.com/v1/audio/speech",body,h),timeout=120)
    open(out,'wb').write(r.read())
for v in sys.argv[1:]:
    w=f'{D}/out/v{v}'; os.makedirs(w,exist_ok=True); L=TESTI[v]
    files=[]
    for i,s in enumerate(L):
        p=f'{w}/l{i:02d}.wav'; tts(s,p)
        q=f'{w}/t{i:02d}.wav'  # taglia i silenzi a inizio e fine frase
        sh('ffmpeg','-y','-loglevel','error','-i',p,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','44100','-ac','2',q)
        files.append(q)
    # stessi tempi del motore grafico
    T=[];prev=0
    t=.9 if v=='1' else 2.6
    for i,q in enumerate(files):
        d=dur(q)
        if v!='1' and SEZ[v][i]!=prev: t+=.8; prev=SEZ[v][i]
        T.append([round(t,3),round(t+d,3)])
        t=t+d+((.12+{4:.9,9:.9}.get(i,0)) if v=='1' else .15)
    json.dump(T,open(f'{w}/times.json','w'))
    # traccia voce unica con le pause giuste
    fl=[];parts=[]
    for i,(a,b) in enumerate(T):
        parts.append(f"[{i}:a]adelay={int(a*1000)}|{int(a*1000)}[d{i}]")
    inp=sum([['-i',q] for q in files],[])
    sh('ffmpeg','-y','-loglevel','error',*inp,'-filter_complex',';'.join(parts)+';'+''.join(f'[d{i}]' for i in range(len(files)))+f'amix=inputs={len(files)}:normalize=0[a]','-map','[a]',f'{w}/voce.wav')
    # video muto con i tempi della voce, poi mix con musica
    html=f'{D}/video1/scena.html' if v=='1' else f'{D}/serie/serie.html'
    env=dict(os.environ,TIMES=f'{w}/times.json',VID=v)
    subprocess.run(['node',f'{D}/rend.js',html,'video',f'{w}/muto.mp4'],check=True,env=env)
    fin=f'{D}/out/influencee-academy-video{v}.mp4'
    sh(f'{D}/audio/mix.sh',f'{w}/muto.mp4',f'{w}/voce.wav','0',fin)
    os.replace(f'{w}/muto.srt',fin.replace('.mp4','.srt'))
    print('fatto',fin,round(dur(fin),1),'s')
