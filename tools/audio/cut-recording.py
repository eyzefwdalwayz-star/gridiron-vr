# Builds the blocks, tackles and trucks from recorded punches and body hits (source/, CC0) with the smack from a cleaned recording on top, and cuts the grunts.
# Usage: python3 -I cut-recording.py <clean.npy> <tools/audio/source> <out dir>
# Used with the permission of the person who recorded it. The recording itself is not kept here.
import sys,subprocess,numpy as np
SR=44100;Y,A,O=np.load(sys.argv[1]),sys.argv[2],sys.argv[3]
def filt(x,lo,hi,o=2):
    X=np.fft.rfft(x,len(x)*2);f=np.fft.rfftfreq(len(x)*2,1/SR)+1e-6;return np.fft.irfft(X/np.sqrt((1+(lo/f)**(2*o))*(1+(f/hi)**(2*o))))[:len(x)]
def shelf(x,f0,g):
    X=np.fft.rfft(x,len(x)*2);f=np.fft.rfftfreq(len(x)*2,1/SR);return np.fft.irfft(X*(1+(g-1)/(1+(f/f0)**2)))[:len(x)]
pit=lambda x,r:np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def cut(a,b,snap):
    s=Y[int(a*SR):int(b*SR)].astype(float).copy()
    if snap:i=int(np.argmax(abs(s)>.35*abs(s).max()));s=s[max(0,i-120):]
    n=len(s);u=60 if snap else int(.015*SR);d=min(n//2,int(.06*SR));s[:u]*=np.linspace(0,1,u);s[-d:]*=np.linspace(1,0,d)**1.5;return s/abs(s).max()
def bright(x,g=1.8):return x+g*filt(x,900,6500,1)  # the recording is muffled up top
def even(L,pk,drive):
    w=int(.05*SR);L=[np.tanh(x/abs(x).max()*drive) for x in L];r=[np.sqrt(np.convolve(y**2,np.ones(w)/w).max()) for y in L];m=min(q/abs(y).max() for q,y in zip(r,L))*pk;return [y*m/q for y,q in zip(L,r)]
def src(n,r=1):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f"{A}/{n if '.' in n else n+'.ogg'}",'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float);x=x/abs(x).max();return pit(x[max(0,int(np.argmax(abs(x)>.15))-40):],r)
def mix(*L):  # (sound, start in seconds, level)
    b=np.zeros(int(.7*SR))
    for x,t,g in L:k=int(t*SR);n=min(len(x),len(b)-k);b[k:k+n]+=x[:n]*g/max(1,abs(x).max())
    return b
def warm(x,d):  # a little of the thump's overtones, so small headset speakers can play it. 190-420 Hz is kept down: a note there is what sounds like wood
    y=np.tanh(x/abs(x).max()*d);x=x/abs(x).max()*.8+y*.3;return x-.75*filt(x,190,420,2)
def end(x,d):
    n=min(len(x),int(d*SR));x=x[:n].copy();m=int(.55*n);x[-m:]*=np.linspace(1,0,m)**1.5;return x
def smack(a,b,r,lo,hi,d):  # the front of the hit, held at one strength across takes
    x=pit(cut(a,b,1),r);x=filt(x+3*filt(x,900,2600,1),lo,hi);x=end(x,d);w=x[:int(.03*SR)];x=x+2.2*filt(x,1800,7500,1)*np.exp(-np.arange(len(x))/(.022*SR));return np.tanh(x/np.sqrt((w**2).mean())*.4)
H=[(2.18,2.44),(8.6,8.9),(14.84,15.08),(26.66,26.88)];T=[(8.6,8.95),(2.18,2.5),(26.66,26.9)]
G=[(2.42,2.86),(6.28,6.44),(.66,.86),(15.05,15.38),(18.3,18.58),(26.92,27.14)]
tap=[end(filt(mix((warm(src(f'soft_medium{i}',.95),2),0,1),(smack(*H[i],1.05,350,4200,.05),.001,.38)),75,7000),.16) for i in range(3)]
hit=[end(filt(mix((warm(src(f'punch_heavy{(1,2,3,4)[i]}',(1.1,1.0,1.16,1.05)[i]),1.8),0,1),(src(f'soft_medium{i}',.8),.022,.5),(smack(*t,.95,420,8000,.09),0,1.1),(smack(*H[(i+1)%4],.8,420,5000,.08),.028,.4)),80,8500),.24) for i,t in enumerate(H)]
truck=[end(filt(mix((warm(src(f'punch_heavy{(1,3,4)[i]}',.95),3),0,1),(src(f'soft_heavy{(1,2,4)[i]}',.85),.05,.6),(smack(*t,.85,380,7500,.12),0,1.2),(smack(*H[i],.75,380,4500,.1),.055,.5)),82,8000),.45) for i,t in enumerate(T)]
# catches: the real leather catch, with palms and chest behind it and the same dull top end as the hits, so it no longer sounds like a studio next to them
def leather(i,r):x=pit(src(f'catch{i+1}.wav'),r);return x
grab=[end(filt(mix((filt(leather(i,.93),110,7500,1),0,.9),(warm(src(f'soft_medium{i}',1.05),1.6),.004,.55),(smack(*H[i],1.05,350,6500,.07),.003,.5),(filt(leather((i+1)%3,.8),150,1500,1),.03,.3)),95,8000),.26) for i in range(3)]
snag=[end(filt(mix((filt(leather(i,1.02),130,6500,1),0,.9),(warm(src(f'soft_medium{i+2}',1.25),1.4),.003,.35),(smack(*H[i+1],1.15,400,5500,.04),.002,.3)),110,7500),.15) for i in range(3)]
# throws: a soft, short swish. Picked by ear over recorded whooshes and rushing air
def swish(seed):
    n=int(.26*SR);y=np.zeros(n);w=np.random.default_rng(seed).standard_normal(n);t=np.arange(n)/SR;c=np.where(t<.06,320*(1300/320)**(t/.06),1300*(420/1300)**((t-.06)/.2));a=b=0
    for i in range(n):f=2*np.sin(np.pi*c[i]/SR);a+=f*b;h=w[i]-a-1.1*b;b+=f*h;y[i]=b
    return filt(y*np.minimum(1,t/.035)*np.exp(-np.maximum(0,t-.04)/.055)*np.minimum(1,(.26-t)/.05),150,2200,1)
throw=[swish(i) for i in (4,5,6)]
grunt=[bright(filt(cut(*t,0),150,8000),3.2) for t in G]
for k,L,pk,dr in(('tap',tap,.8,1),('hit',hit,.95,1.1),('truck',truck,1.05,1.3),('grab',grab,.9,1.1),('snag',snag,.8,1),('throw',throw,.75,.9),('grunt',grunt,.85,1.3)):
    for i,y in enumerate(even(L,pk,dr),1):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s16le','-ar','32000',f'{O}/hit-{k}{i}.wav'],input=np.clip(y,-1,1).astype(np.float32).tobytes())
