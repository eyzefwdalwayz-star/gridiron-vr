# Builds the hit sounds in assets/audio. Usage: python3 make-hits.py <folder with the ui-catchS files> <output folder>
import numpy as np,subprocess,sys
SR=44100;A=sys.argv[1];O=sys.argv[2];rg=np.random.default_rng(7)
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;a=np.frombuffer(r,np.float32).copy();i=abs(a).argmax();return a[max(0,i-150):]/abs(a).max()
SL=[load(f'{A}/{n}') for n in ('ui-catchS1.132e6c2e.wav','ui-catchS2.7b734fc9.wav','ui-catchS3.364552b5.wav')]
T=lambda n:np.arange(n)/SR
def filt(x,lo,hi,sl=2):
    X=np.fft.rfft(x,len(x)*2);f=np.fft.rfftfreq(len(x)*2,1/SR)+1e-6;g=1/(1+(lo/f)**(2*sl))/(1+(f/hi)**(2*sl));return np.fft.irfft(X*np.sqrt(g))[:len(x)]
def add(b,x,t,g=1):
    i=int(t*SR);n=min(len(x),len(b)-i);b[i:i+n]+=x[:n]*g
def pitch(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def noise(d,lo,hi,dec,att=.0008):
    n=int(d*SR);return (lambda y:y/abs(y).max())(filt(rg.standard_normal(n),lo,hi)*np.minimum(1,T(n)/att)*np.exp(-T(n)/dec))
def modes(fs,ds,am,d=.25,j=.05,hard=.0012):  # a struck plastic shell: a handful of short dull rings
    n=int(d*SR);y=np.zeros(n)
    for f,k,a in zip(fs,ds,am):y+=a*np.sin(2*np.pi*f*(1+rg.uniform(-j,j))*T(n)+rg.uniform(0,6.28))*np.exp(-T(n)/(k*rg.uniform(.8,1.2)))
    e=np.zeros(n);m=int(hard*SR);e[:m]=rg.standard_normal(m)*np.hanning(m);y=y*np.minimum(1,T(n)/.0006)+.35*filt(e,300,5000)*6;return y/abs(y).max()
pad=lambda:modes([270,430,690,1080,1620,2350],[.03,.026,.02,.014,.009,.006],[.7,1,.8,.6,.4,.22])
helm=lambda:modes([620,940,1480,2250,3150],[.03,.026,.02,.013,.008],[.6,1,.75,.45,.2],hard=.0008)
def body(f0,f1,dec,drive,d=.4):  # weight: a falling thump, driven so small speakers still carry it
    n=int(d*SR);f=f1+(f0-f1)*np.exp(-T(n)/.035);y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(1,T(n)/.0015)*np.exp(-T(n)/dec);y=np.tanh(y*drive);return y/abs(y).max()
def rattle(b,t0,t1,n,g):
    for t in np.sort(rg.uniform(t0,t1,n)):add(b,pitch(pad(),rg.uniform(1.1,1.7)),t,g*rg.uniform(.3,1)*(1-(t-t0)/(t1-t0)*.7))
def slap(r,lp):return filt(pitch(SL[rg.integers(3)],r),60,lp)
def room(b,g):  # the hit coming back off the stands
    w=filt(b,120,1500);o=b.copy()
    for t,a in((.019,.22),(.037,.16),(.108,.13),(.171,.09),(.243,.05)):add(o,w,t,a*g)
    return o
def fin(b,pk,tail=.03,LO=85,UP=1.1):
    b=filt(b,LO,9000,3);b=b+filt(b,330,4200)*UP;b=np.tanh(b/abs(b).max()*1.5);b/=abs(b).max();e=np.cumsum(b**2);n=min(len(b),int(np.searchsorted(e,e[-1]*.9995)+tail*SR));b=b[:n];m=int(.03*SR);b[-m:]*=np.linspace(1,0,m)**2;return b*pk
Z=lambda d:np.zeros(int(d*SR))
def tap():
    b=Z(.3);add(b,pad(),0,.7);add(b,slap(.8,1800),0,.55);add(b,body(220,150,.03,1.2),0,.35);rattle(b,.02,.09,3,.14);return fin(b,.8)
def hit():
    b=Z(.5);add(b,slap(rg.uniform(.6,.72),1900),0,.8);add(b,pad(),0,.85);add(b,pad(),rg.uniform(.008,.02),.6);add(b,body(260,112,.06,2),0,.5);add(b,noise(.2,70,620,.04),.001,.55);rattle(b,.04,.2,6,.16);return fin(room(b,.6),.9,UP=2.2)
def truck():
    b=Z(.95);add(b,helm(),0,.75);add(b,slap(.5,2300),0,.9);add(b,pad(),.003,1);add(b,pad(),.013,.8);add(b,body(290,98,.1,3.2,.6),.002,.62);add(b,noise(.35,60,520,.075),.002,.8);add(b,body(150,70,.18,2.2,.8),.012,.34)
    k=rg.uniform(.05,.07);add(b,pad(),k,.55);add(b,slap(.55,1400),k,.45);rattle(b,.07,.4,11,.17);return fin(room(b,1),.97,.05,LO=62,UP=3)
def land():
    b=Z(.5);add(b,body(170,88,.07,2),0,.6);add(b,noise(.25,60,380,.055,.003),0,.8);add(b,noise(.2,1200,4200,.035,.006),.008,.16);add(b,pad(),.012,.35);rattle(b,.03,.22,6,.14);return fin(b,.85,LO=70,UP=.7)
def hel():
    b=Z(.3);add(b,helm(),0,1);add(b,pad(),.002,.35);add(b,helm(),rg.uniform(.018,.03),.3);return fin(b,.8)
for k,f,n in(('tap',tap,3),('hit',hit,4),('truck',truck,3),('land',land,3),('helm',hel,3)):
    for i in range(1,n+1):
        y=f();subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s16le','-ar','32000',f'{O}/hit-{k}{i}.wav'],input=y.astype(np.float32).tobytes())
