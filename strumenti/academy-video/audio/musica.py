import numpy as np, wave, sys
SR=44100; BPM=96; beat=60/BPM; bar=4*beat; DUR=float(sys.argv[1]) if len(sys.argv)>1 else 80
N=int(SR*DUR); out=np.zeros((N,2))
rng=np.random.default_rng(7)
def note(m): return 440*2**((m-69)/12)
def add(sig,start,pan=0.5):
    i=int(start*SR); j=min(N,i+len(sig))
    if i>=N: return
    out[i:j,0]+=sig[:j-i]*(1-pan); out[i:j,1]+=sig[:j-i]*pan
def pad(freqs,d):
    t=np.arange(int(d*SR))/SR; s=np.zeros_like(t)
    for f in freqs:
        for k,a in [(1,1),(2,.35),(3,.15)]:
            for det in (-.0025,.0025): s+=a*np.sin(2*np.pi*f*k*(1+det)*t+rng.random()*6)
    env=np.minimum(1,t/0.8)*np.minimum(1,(d-t)/0.8); return s*env*0.018
def pluck(f,d=1.2):
    t=np.arange(int(d*SR))/SR
    s=(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2*f*t)+.15*np.sin(2*np.pi*3*f*t))*np.exp(-t*4.5)
    return s*np.minimum(1,t/0.004)*0.10
def kick():
    t=np.arange(int(.35*SR))/SR; f=50+90*np.exp(-t*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)*0.22
def hat():
    t=np.arange(int(.06*SR))/SR; n=rng.standard_normal(len(t)); n=np.diff(n,prepend=0)
    return n*np.exp(-t*70)*0.025
# progressione: Fmaj7 - Am7 - Dm7 - Cmaj7 (calda, ottimista)
CH=[[53,57,60,64],[57,60,64,67],[50,53,57,60],[48,52,55,59]]
bars=int(DUR/bar)+1
for b in range(bars):
    c=CH[b%4]; t0=b*bar
    add(pad([note(m) for m in c],bar+.4),t0,.5)
    add(pad([note(c[0]-12)],bar+.2)*1.6,t0,.5)
    arp=[c[0]+12,c[1]+12,c[2]+12,c[3]+12,c[2]+12,c[1]+12,c[3]+12,c[2]+12]
    if b>=1:
        for k,m in enumerate(arp): add(pluck(note(m)),t0+k*beat/2,.3+.4*(k%2))
    if b>=2:
        for k in range(4):
            if k in (0,2): add(kick(),t0+k*beat,.5)
            add(hat(),t0+k*beat+beat/2,.6)
# eco morbido
d=int(.375*SR); echo=np.zeros_like(out); echo[d:]=out[:-d]*.25; out+=echo
out/=np.max(np.abs(out))*1.12
w=wave.open('musica.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close(); print('ok',DUR)
