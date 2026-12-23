# Turns one recording of all the lines into several players, and packs them for the game.
# usage: voices.py <recording.f32, 24 kHz mono> <cuts.json: [line number, start, end] or [line number, [[start, end], ...]]> <lc.json> <script.txt> <out folder for clips> <game audio folder>
import sys,json,os,glob,struct,hashlib,subprocess,numpy as np,pyworld as pw
from multiprocessing import Pool
SR=24000;REC,CUT,LC,SC,OUT,GAME=sys.argv[1:7]
X=np.fromfile(REC,np.float32).astype(np.float64);CU=json.load(open(CUT));L=json.load(open(LC))[0][3];MD=[l[0] for l in open(SC)]
#     talks at, yells at (hertz), size of the man, grit, low end (dB)
CH={'a':(96,186,.90,.10,4.5),'b':(108,212,.935,.14,3.0),'c':(124,240,.985,.05,1.5)}
LIFT=dict(f=2.6,j=2.2,w=1.2,c=1.0,q=1.5,k=0,s=-1.0,d=-1.5,h=0,a=-.5,u=-1,x=1.0);SHOUT='haux';GN=dict(s=.68,d=.78,k=.82,w=.87,q=.87,j=.92,c=.92,f=.96)
def filt(x,f):
    n=2*len(x);return np.fft.irfft(np.fft.rfft(x,n)*f(np.fft.rfftfreq(n,1/SR)))[:len(x)]
bump=lambda q,f,db,w:10**(db/20*np.exp(-(np.log2(np.maximum(q,1)/f)/w)**2))
N,H=768,192;WN=np.hanning(N+1)[:-1]
def stft(x):return np.fft.rfft(np.lib.stride_tricks.sliding_window_view(np.pad(x,(N,N)),N)[::H]*WN,axis=1)
P=np.abs(stft(X[:SR*320]))**2;e=P.sum(1);NOISE=P[(e<np.percentile(e,14))].mean(0)
def clean(x):
    F=stft(x);p=np.abs(F)**2;g=np.maximum(1-2.2*NOISE/(p+1e-12),.02)**.5;k=np.ones(5)/5;g=np.apply_along_axis(lambda r:np.convolve(r,k,'same'),1,g);g[1:]=np.maximum(g[1:],.55*g[:-1]);F*=g
    y=np.zeros((len(F)-1)*H+N);
    for i,f in enumerate(np.fft.irfft(F,N,axis=1)):y[i*H:i*H+N]+=f*WN
    return filt(y[N:N+len(x)]/1.5,lambda q:1/(1+(85/np.maximum(q,1))**6))
def grab(parts):
    out=[]
    for k,(a,b) in enumerate(parts):
        y=clean(X[max(0,int((a-.06)*SR)):int((b+.10)*SR)]);n=int(.012*SR);y[:n]*=np.linspace(0,1,n);n=int(.05*SR);y[-n:]*=np.linspace(1,0,n);out.append(y)
        if k<len(parts)-1:out.append(np.zeros(int(.12*SR)))
    return np.concatenate(out)
def stretch(A,k):
    """a yell is held longer than a word: the vowels are, the consonants are not"""
    f0,t,S,ap=A;n=len(f0);e=S.sum(1);r=1+(k-1)*(f0>0)*np.clip(e/np.percentile(e,80),0,1)**.4;pos=np.concatenate([[0],np.cumsum(r)[:-1]]);m=int(pos[-1]);i=np.clip(np.round(np.interp(np.arange(m),pos,np.arange(n))).astype(int),0,n-1);return f0[i],np.arange(m)*.005,S[i],ap[i]
def player(x,A,c,m):
    lo,hi,fm,gr,low=CH[c];yl=m in SHOUT
    if yl:A=stretch(A,1+(.12 if m=='u' else .22))
    f0,t,S,ap=A;v=f0>0;fr=np.linspace(0,SR/2,S.shape[1]);f=f0
    if v.sum()>5:
        st=12*np.log2(np.where(v,f0,1));md=np.median(st[v]);y=12*np.log2(hi if yl else lo)+LIFT[m]+8*np.tanh((st-md)*(1.25 if yl else 1.15 if m in 'dk' else 1.45)/8)
        if yl:y+=1.6*np.sin(np.pi*np.clip(np.arange(len(y))/len(y)*1.15,0,1))-.6
        f=np.where(v,np.clip(2**(y/12),58,440),0)
    w=np.full(len(fr),fm)
    if yl:w=w*(1+.2*np.exp(-(fr/1100)**4))# the jaw drops: the first resonance goes up while the man stays the same size
    S2=np.array([np.interp(fr/w,fr,r) for r in S]);a2=np.array([np.interp(fr/fm,fr,r) for r in ap])
    if yl:# pushing hard: the cords slam shut, so the high end jumps and the breath goes
        db=12*np.clip(np.log2(np.maximum(fr,1)/700)/2,0,1)-5*np.clip((fr-6500)/4000,0,1)-4*np.exp(-(fr/260)**2);S2=S2*10**(db/10)[None];a2=a2*.65
    z=pw.synthesize(f,S2.copy(order='C'),a2.copy(order='C'),SR,5);z/=np.abs(z).max()
    g=gr*(1.9 if yl else .7);ph=2*np.pi*np.cumsum(np.interp(np.arange(len(z))/SR,t,f))/SR;n=np.convolve(np.random.default_rng(5).standard_normal(len(z)),np.ones(140)/140,'same');n/=np.abs(n).max();z=z*(1+.35*g*np.sin(ph/2)+.8*g*n)
    return fx(z,m,0 if yl else low,gr)
def fx(z,m,low,gr):
    loud=m in SHOUT;w=int(.012*SR);e=np.sqrt(np.convolve(z*z,np.ones(w)/w,'same'))+1e-6;p=np.percentile(e,95);g=np.minimum(4,(p/np.maximum(e,p*.1))**(.38 if loud else .32));g=np.convolve(g,np.ones(w)/w,'same');z=z*g/np.abs(z*g).max()
    z=filt(z,lambda q:bump(q,150,low,.8)*bump(q,330,-2,.6)*bump(q,2300,3 if loud else 4,1.0)*bump(q,5200,2,.7))
    k=(2.5 if loud else 1.1)+2*gr;z=np.tanh(k*z/np.abs(z).max())/np.tanh(k)
    # inside a helmet: short reflections off the shell and a small resonance
    y=z.copy()
    for ms,a in((1.7,.13),(3.1,-.09),(5.3,.06)):
        d=int(ms*SR/1000);y[d:]+=a*z[:-d]
    z=filt(y,lambda q:bump(q,1150,2.2,.35)/(1+(110/np.maximum(q,1))**4)/(1+(q/9200)**8))
    on=np.where(np.abs(z)>.025*np.abs(z).max())[0];z=z[max(0,on[0]-120):on[-1]+int(.05*SR)]
    if loud:# a yell comes back off the stands
        r=np.zeros(len(z)+int(.34*SR));r[:len(z)]=z;q=filt(np.pad(z,(0,int(.34*SR))),lambda f:1/(1+(260/np.maximum(f,1))**4)/(1+(f/2600)**4))
        for ms,a in((95,.085),(170,.055),(255,.03)):
            d=int(ms*SR/1000);r[d:]+=a*q[:-d]
        z=r
    r=np.sqrt(np.mean(z[np.abs(z)>.05*np.abs(z).max()]**2));z=z*.24/r;z=np.tanh(z*1.05);n=60;z[:n]*=np.linspace(0,1,n);n=int(.05*SR);z[-n:]*=np.linspace(1,0,n);return z*GN.get(m,1)*(1.15 if loud else .82)
def call(x,n):
    """a snap call: the recording itself, only played lower, so a word as short as "hut" stays that word. Then low end, bite, and a touch of the field"""
    r={'a':.89,'b':.935,'c':.98}[n];z=np.interp(np.arange(int(len(x)/r))*r,np.arange(len(x)),x)
    z=filt(z,lambda q:bump(q,150,CH[n][4]*.5,.8)*bump(q,2800,1,1.)/(1+(85/np.maximum(q,1))**4)/(1+(q/8500)**6));z/=np.abs(z).max()
    e=np.sqrt(np.convolve(z*z,np.ones(480)/480,'same'))+.02;z=np.tanh(.9*z/(e/e.max())**.25)
    z=np.pad(z,(0,int(.22*SR)));y=z.copy()
    for d,g in((.061,.09),(.113,.06),(.171,.04)):k=int(d*SR);y[k:]+=g*filt(z,lambda q:1/(1+(q/2600)**4))[:-k]
    v=np.sqrt(np.mean(y[np.abs(y)>.05]**2));return np.clip(y*.3/v,-.97,.97)
def one(c):
    i=c[0];parts=c[1] if isinstance(c[1],list) else [[c[1],c[2]]];x=grab(parts);m=MD[i];x=x/np.abs(x).max()*.8;f0,t=pw.harvest(x,SR,f0_floor=62,f0_ceil=480);f0=pw.stonemask(x,f0,t,SR);A=(f0,t,pw.cheaptrick(x,f0,t,SR),pw.d4c(x,f0,t,SR));x.astype(np.float32).tofile(f'{OUT}/raw_{i:03d}.f32')
    for n in CH:(call(x,n) if i>195 else player(x,A,n,m)).astype(np.float32).tofile(f'{OUT}/{n}_{i:03d}.f32')
    return i
def pack():
    out=[]
    for f in glob.glob(GAME+'/voice-*.bin'):os.unlink(f)
    for n in CH:
        ix={};b=b''
        for i,(_,key) in enumerate(L):
            z=np.fromfile(f'{OUT}/{n}_{i:03d}.f32',np.float32);m=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','48k','-write_xing','0','-map_metadata','-1','-id3v2_version','0','-f','mp3','-'],input=z.tobytes(),capture_output=True).stdout;ix[key]=[len(b),len(m)];b+=m
        h=json.dumps(ix,ensure_ascii=False,separators=(',',':')).encode();d=struct.pack('<I',len(h))+h+b;f=f'voice-{n}.{hashlib.sha1(d).hexdigest()[:8]}.bin';open(GAME+'/'+f,'wb').write(d);out.append('assets/audio/'+f);print(f,len(d)//1024,'KB')
    json.dump(out,open(OUT+'/files.json','w'))
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    if '--packonly' not in sys.argv:
      with Pool(4) as p:print(len(p.map(one,CU,chunksize=4)))
    if '--pack' in sys.argv or '--packonly' in sys.argv:pack()
