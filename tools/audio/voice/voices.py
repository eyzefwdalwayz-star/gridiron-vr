# Turns one recording of all the lines into several players, and packs them for the game.
# usage: voices.py <recording.f32, 24 kHz mono> <cuts.json: [line number, start, end] or [line number, [[start, end], ...]]> <lc.json> <script.txt> <out folder for clips> <game audio folder>
import sys,json,os,glob,struct,hashlib,subprocess,numpy as np,pyworld as pw
from multiprocessing import Pool
SR=24000;REC,CUT,LC,SC,OUT,GAME=sys.argv[1:7]
X=np.fromfile(REC,np.float32).astype(np.float64);CU=json.load(open(CUT));L=json.load(open(LC))[0][3];MD=[l[0] for l in open(SC)]
#      pitch  mouth size  swing  grit  air  low end(dB)
CH={'a':(-3.6,.915,1.15,.09,0.0,2.5),'b':(-1.0,.975,1.25,.13,.05,0.5),'c':(2.6,1.075,1.25,.02,0.0,-1.0)}
LIFT=dict(h=1.6,a=1.2,u=1.2,x=1.0,f=.8,j=.8,w=.3,c=.2,q=.5,k=0,s=-.6,d=-1.0);SHOUT='haux';GN=dict(s=.68,d=.78,k=.82,w=.87,q=.87,j=.92,c=.92,f=.96)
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
def player(x,A,c,m):
    f0,t,S,ap=A;sh,fm,sw,gr,air,low=CH[c];v=f0>0;fr=np.linspace(0,SR/2,S.shape[1])
    if v.sum()>5:
        st=12*np.log2(np.where(v,f0,1));i=np.arange(len(st));st=np.interp(i,i[v],st[v]);md=np.median(st[v]);dv=np.clip(st-md,-10,10);k=(sw if m not in 'dk' else 1.1);y=md+sh+LIFT[m]+9*np.tanh(dv*k/9);f=np.where(v,np.clip(2**(y/12),62,460),0)
    else:f=f0
    S2=np.array([np.interp(fr/fm,fr,r) for r in S]);a2=np.array([np.interp(fr/fm,fr,r) for r in ap])
    if air:a2=np.clip(a2+air*(1-a2)*np.clip(fr/4000,0,1)[None],0,1)
    z=pw.synthesize(f,S2,a2,SR,5)[:len(x)]
    if gr:# rasp: the voice breaks up a little on every other beat of the cords, more when he yells
        g=gr*(1.25 if m in SHOUT else .7);ph=2*np.pi*np.cumsum(np.interp(np.arange(len(z))/SR,t,f))/SR;n=np.convolve(np.random.default_rng(5).standard_normal(len(z)),np.ones(140)/140,'same');n/=np.abs(n).max();z=z*(1+.35*g*np.sin(ph/2)+.8*g*n)
    return fx(z,m,low,gr)
def fx(z,m,low,gr):
    loud=m in SHOUT;w=int(.012*SR);e=np.sqrt(np.convolve(z*z,np.ones(w)/w,'same'))+1e-6;p=np.percentile(e,95);g=np.minimum(4,(p/np.maximum(e,p*.1))**(.38 if loud else .32));g=np.convolve(g,np.ones(w)/w,'same');z=z*g/np.abs(z*g).max()
    z=filt(z,lambda q:bump(q,150,low,.8)*bump(q,330,-2,.6)*bump(q,2300,4.5 if loud else 4,1.0)*bump(q,5200,2,.7))
    k=(1.7 if loud else 1.1)+2*gr;z=np.tanh(k*z/np.abs(z).max())/np.tanh(k)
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
    r=np.sqrt(np.mean(z[np.abs(z)>.05*np.abs(z).max()]**2));z=z*.24/r;z=np.tanh(z*1.05);n=60;z[:n]*=np.linspace(0,1,n);n=int(.05*SR);z[-n:]*=np.linspace(1,0,n);return z*GN.get(m,1)
def one(c):
    i=c[0];parts=c[1] if isinstance(c[1],list) else [[c[1],c[2]]];x=grab(parts);m=MD[i];x=x/np.abs(x).max()*.8;f0,t=pw.harvest(x,SR,f0_floor=62,f0_ceil=480);f0=pw.stonemask(x,f0,t,SR);A=(f0,t,pw.cheaptrick(x,f0,t,SR),pw.d4c(x,f0,t,SR));x.astype(np.float32).tofile(f'{OUT}/raw_{i:03d}.f32')
    for n in CH:player(x,A,n,m).astype(np.float32).tofile(f'{OUT}/{n}_{i:03d}.f32')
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
