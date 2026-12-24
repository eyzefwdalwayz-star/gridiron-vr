# Builds the background sound of each map in assets/audio (amb-*.mp3): seamless loops layered from field recordings.
# Usage: python3 make-ambience.py <folder with the recordings> <output folder>
import numpy as np,subprocess,sys,os
SRC,OUT=sys.argv[1:3];SR=44100;L=32;XF=2.0;PAD=0.5;rng=np.random.default_rng(7)
HITS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/audio')
def load(f,ss=0,t=None):
    a=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-']
    return np.frombuffer(subprocess.run(a,capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
def filt(x,lo=0,hi=20000):  # gentle band limits
    F=np.fft.rfftfreq(len(x),1/SR);g=1/np.sqrt(1+(lo/np.maximum(F,1e-3))**4)/np.sqrt(1+(F/hi)**4)
    return np.fft.irfft(np.fft.rfft(x,axis=0)*g[:,None],len(x),axis=0)
def rms(x,db):return x*(10**(db/20)/max(1e-9,np.sqrt((x**2).mean())))
def far(x,sec=1.6,wet=.8,hi=2600):  # heard from a long way off: dull, with the echo of the place
    n=int(sec*SR);ir=rng.standard_normal((n,2))*np.exp(-np.arange(n)/SR*6.9/sec)[:,None];ir/=np.sqrt((ir**2).sum(0));N=len(x)+n
    y=np.fft.irfft(np.fft.rfft(x,N,axis=0)*np.fft.rfft(ir,N,axis=0),N,axis=0);y[:len(x)]=y[:len(x)]*wet+x*(1-wet);return filt(y,120,hi)
N=int((L+XF)*SR)
def bed(name,db,ss=2,lo=30,hi=15000):
    x=load(f'{SRC}/{name}.mp3',ss);k=int(XF*SR)
    while len(x)<N:  # a short recording is joined to itself with a crossfade
        w=np.sin(np.linspace(0,np.pi/2,k))[:,None];x=np.concatenate([x[:-k],x[-k:]*w[::-1]+x[:k]*w,x[k:]])
    return rms(filt(x[:N],lo,hi),db)
def noise(db,lo,hi):x=np.cumsum(rng.standard_normal((N,2)),0);x-=np.linspace(0,1,N)[:,None]*x[-1];return rms(filt(x,lo,hi),db)
def at(clips):  # single sounds placed in the loop: (sound, second, loudness in dB, pan -1..1)
    y=np.zeros((int(L*SR),2))
    for x,s,db,p in clips:
        x=x*(10**(db/20)/np.abs(x).max());x=x*np.array([np.cos((p+1)*np.pi/4),np.sin((p+1)*np.pi/4)]);i=(int(s*SR)+np.arange(len(x)))%len(y);np.add.at(y,i,x)
    return y
def loop(x):
    n=int(L*SR);k=int(XF*SR);w=np.sin(np.linspace(0,np.pi/2,k))[:,None];y=x[:n].copy();y[:k]=x[:k]*w+x[n:n+k]*w[::-1];return y
def save(name,x,lufs=-26):
    p=int(PAD*SR);y=np.concatenate([x[-p:],x,x[:p]]);t=f'{OUT}/{name}.wav'
    def wr(z):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-',t],input=z.astype(np.float32).tobytes(),check=True)
    wr(y);e=subprocess.run(['ffmpeg','-hide_banner','-i',t,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(e[e.rindex('I:')+2:].split()[0])
    y*=10**((lufs-I)/20);m=np.abs(y).max()
    if m>.7:y=np.tanh(y/.7)*.7
    wr(y);subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-c:a','libmp3lame','-b:a','96k',f'{OUT}/amb-{name}.mp3'],check=True);os.remove(t);print(name,'was',I,'peak',round(float(m),2))
R=lambda n,a,b:load(f'{SRC}/{n}.mp3',a,b)
H=lambda n:load([f'{HITS}/{f}' for f in os.listdir(HITS) if f.startswith('hit-'+n+'.')][0])
fade=lambda x:x*np.minimum(1,np.minimum(np.arange(len(x)),np.arange(len(x))[::-1])/(SR*.15))[:,None]
dog=fade(R('animals/dog-barking',0,5));siren=fade(R('urban/ambulance-siren',2,14))
# stadiums: only what is behind the crowd
save('pro',loop(bed('urban/highway',-30,5,40,900)+bed('nature/wind',-34,4,60,3000)))
crowd=load([f'{HITS}/{f}' for f in os.listdir(HITS) if f.startswith('crowd-bed.')][0]);k=int(XF*SR);w=np.sin(np.linspace(0,np.pi/2,k))[:,None]
while len(crowd)<N:crowd=np.concatenate([crowd[:-k],crowd[-k:]*w[::-1]+crowd[:k]*w,crowd[k:]])
save('dome',loop(rms(far(crowd[:N],3.4,1,1900)[:N],-26)+noise(-31,60,500)+bed('things/ceiling-fan',-37,0,150,3500)))
save('college',loop(bed('nature/wind-in-trees',-29,2,150,6000)+bed('animals/birds',-36,8,1200,9000)))
save('hs',loop(bed('animals/crickets',-29,5,1500,12000)+bed('nature/wind',-36,10,60,1500)))
# no crowd here
save('indoor',loop(noise(-33,60,500)+bed('things/ceiling-fan',-31,0,150,5000))+at([(far(H('land1'),2.4,.93,1500),4,-15,-.7),(far(H('tap2'),2.4,.93,2200),9.5,-19,.5),(far(H('land3'),2.4,.93,1500),17,-16,.8),(far(H('tap1'),2.4,.93,2200),23.2,-19,-.4),(far(H('land2'),2.4,.93,1300),28,-17,.1)]))
save('roof',loop(bed('nature/wind',-28,22,60,2600)+bed('urban/traffic',-31,3,60,1600))+at([(far(siren,2.2,.8,1300),12,-25,.7)]))
save('cage',loop(bed('urban/busy-street',-27,20,60,7000)+bed('urban/traffic',-31,3,60,4000))+at([(far(dog,1.2,.75,2600),19,-24,-.8)]))
save('beach',loop(bed('nature/waves',-24,10,50,12000)+bed('animals/seagulls',-33,3,600,8000)+bed('nature/wind',-36,20,60,2500)))
save('mountain',loop(bed('nature/howling-wind',-29,6,60,2600)+bed('nature/wind-in-trees',-35,20,200,5000))+at([(far(fade(R('animals/wolf',0,6)),3.2,.92,1500),14,-22,-.6)]))
save('carrier',loop(bed('nature/waves',-28,30,40,3800)+bed('nature/wind',-29,12,60,3000)+noise(-35,40,140))+at([(far(fade(R('transport/airplane',4,12)),3,.85,1800),10,-19,.5),(far(fade(R('animals/seagulls',6,4)),1.6,.8,5000),25,-24,-.7)]))
save('canyon',loop(bed('nature/wind',-27,34,50,1700)+bed('animals/crickets',-40,9,2500,9000))+at([(far(fade(R('animals/crows',1,3)),3.6,.93,2400),7,-23,.7),(far(fade(R('animals/crows',5,3)),3.6,.95,1900),21.5,-27,-.5)]))
save('prison',loop(noise(-33,70,420)+bed('things/ceiling-fan',-34,3,100,1600)+bed('nature/wind',-35,8,60,1800))+at([(far(dog,2.2,.85,2200),4,-22,.8),(far(H('land3'),2.8,.95,1200),13,-19,-.6),(far(dog,2.4,.92,1700),19.5,-26,-.9),(far(H('tap1'),2.8,.94,2000),27,-21,.4)]))
save('parade',loop(bed('urban/crowd',-26,6,120,6000)+bed('places/restaurant',-33,5,200,6000)+bed('urban/busy-street',-36,30,60,2500)))
