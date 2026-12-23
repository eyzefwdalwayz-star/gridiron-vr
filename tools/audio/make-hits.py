# Builds the hit sounds in assets/audio. Usage: python3 make-hits.py <folder with the ui-catchS files> <output folder>
# Tackles, trucks and grunts come from a recording instead: see cut-recording.py
# Everything is shaped noise and the game's own leather slap. No tuned rings anywhere: a short ringing tone reads as wood
import numpy as np,subprocess,sys
SR=44100;A=sys.argv[1];O=sys.argv[2];rg=np.random.default_rng(11)
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;a=np.frombuffer(r,np.float32).copy();i=abs(a).argmax();return a[max(0,i-150):]/abs(a).max()
SL=[load(f'{A}/{n}') for n in ('ui-catchS1.132e6c2e.wav','ui-catchS3.364552b5.wav')]
T=lambda n:np.arange(n)/SR
Z=lambda d:np.zeros(int(d*SR))
def filt(x,lo,hi,o=2):
    X=np.fft.rfft(x,len(x)*2);f=np.fft.rfftfreq(len(x)*2,1/SR)+1e-6;return np.fft.irfft(X/np.sqrt((1+(lo/f)**(2*o))*(1+(f/hi)**(2*o))))[:len(x)]
def add(b,x,t,g=1):
    i=int(t*SR);n=min(len(x),len(b)-i);b[i:i+n]+=x[:n]*g
def pitch(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def nz(lo,hi,dec,att=.0004,d=None):  # one burst of noise
    n=int((d or dec*7+.004)*SR);y=filt(rg.standard_normal(n),lo,hi)*np.minimum(1,T(n)/att)*np.exp(-T(n)/dec);return y/abs(y).max()
def crack(b,t,g):  # the pop where they meet: very short, very wide
    add(b,nz(700,9000,.005),t,g);add(b,nz(350,3200,.013),t+.0006,g*.8)
def crunch(b,t0,d,n,g,lo=350,hi=6000):  # pads, straps and jersey giving way: dozens of tiny uneven scrapes packed together, thinning out
    for u in rg.random(n)**1.9:
        c=np.exp(rg.uniform(np.log(lo*1.4),np.log(hi*.6)));add(b,nz(c*.55,c*1.9,rg.uniform(.002,.009),.0006),t0+u*d,g*rg.uniform(.25,1)*(1-u)**1.2)
def whump(b,t,g,dec,lo=75,hi=330,tone=.5):  # two bodies: air and weight, not a note
    add(b,nz(lo,hi,dec,.002),t,g);n=int(.12*SR);f=70+190*np.exp(-T(n)/.012);y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-T(n)/(dec*.55))*np.minimum(1,T(n)/.001);add(b,y,t,g*tone)
def cloth(b,t,d,g):
    n=int(d*SR);y=filt(rg.standard_normal(n),500,5200,1);m=filt(rg.standard_normal(n),1,28,1);m=abs(m)/abs(m).max();y=y*m*np.sin(np.pi*np.minimum(1,T(n)/d)**.45);add(b,y/abs(y).max(),t,g)
def slap(b,t,r,g,lp=7000):add(b,filt(pitch(SL[rg.integers(2)],r),110,lp),t,g)
def fin(b,pk,drive,lo=70):
    b=filt(b,lo,10500,3);b=np.tanh(b/abs(b).max()*drive);b=filt(b,lo,11000);b/=abs(b).max();e=np.cumsum(b**2);n=min(len(b),int(np.searchsorted(e,e[-1]*.9993)+.03*SR));b=b[:n];m=int(.04*SR);b[-m:]*=np.linspace(1,0,m)**2;return b*pk
def tap():
    b=Z(.35);slap(b,0,rg.uniform(.85,1),.5,4500);add(b,nz(300,2600,.012,.0015),0,.5);whump(b,0,.5,.022,110,380);crunch(b,.004,.07,14,.3);cloth(b,.01,.14,.12);return fin(b,.75,1.6)
def hit():
    b=Z(.6);crack(b,0,.6);slap(b,0,rg.uniform(.68,.8),.75);whump(b,.001,1.1,.04);crunch(b,.002,.11,46,.6);slap(b,rg.uniform(.012,.02),.62,.4,3000);cloth(b,.03,.26,.2);return fin(b,.9,2.6)
def truck():
    b=Z(1.1);crack(b,0,1);crack(b,rg.uniform(.007,.011),.7);slap(b,0,.6,.8);whump(b,.001,1.7,.075,60,300);whump(b,.05,.8,.1,55,220);crunch(b,.001,.2,110,.85,250,7000);k=rg.uniform(.055,.075);crack(b,k,.4);slap(b,k,.55,.55,2600);crunch(b,k,.24,60,.45);cloth(b,.08,.42,.25);return fin(b,.98,3.8,55)
# bodies on the turf and small bumps: the leather catch slowed right down. Nothing made up in these two
def lead(x):  # cut the quiet run-up, so the sound starts on the hit
    x=filt(x,130,12000,3);x=x/abs(x).max();return x[max(0,int(np.argmax(abs(x)>.3))-60):]
SW,FW=[[lead(load(f'{A}/{n}')) for n in L] for L in (('ui-catchS1.132e6c2e.wav','ui-catchS2.7b734fc9.wav','ui-catchS3.364552b5.wav'),('ui-catchF1.1257a9b2.wav','ui-catchF2.609519c3.wav','ui-catchF3.011498ab.wav'))]
J=(0,.03,-.03)
def slow(L,pk,end):
    b=Z(.8)
    for x,t,g in L:add(b,x/abs(x).max(),t,g)
    b=filt(b,78,9000,3);c=int(end*SR);b=b[:c]*np.minimum(1,(c-np.arange(c))/(.16*SR));b=np.tanh(b/abs(b).max()*1.5);b/=abs(b).max();b=b[max(0,int(np.argmax(abs(b)>.2))-90):];e=np.cumsum(b**2);n=min(len(b),int(np.searchsorted(e,e[-1]*.999)+.04*SR));b=b[:n].copy();m=int(.05*SR);b[-m:]*=np.linspace(1,0,m)**2;return b*pk
def land(i):return slow(((filt(pitch(FW[i],.46+J[i]),60,1500),0,1),(filt(pitch(FW[(i+1)%3],.38),60,800),.07,.75),(filt(pitch(SW[(i+2)%3],.6),200,2500),.1,.2)),.88,.42)
def bump(i):return slow(((filt(pitch(SW[i],.55+J[i]),70,1100),0,1),),.8,.3)
def helm():
    b=Z(.3);crack(b,0,1);add(b,nz(900,2600,.009),.0008,.7);add(b,nz(260,900,.014),0,.5);crack(b,rg.uniform(.014,.024),.45);crunch(b,.004,.06,18,.4,900,7000);return fin(b,.8,2.4,150)
def even(L,pk):  # every take of a sound equally loud
    w=int(.05*SR);r=[np.sqrt(np.convolve(y**2,np.ones(w)/w).max()) for y in L];m=min(q/abs(y).max() for q,y in zip(r,L))*pk;return [np.tanh(y*m/q*1.0) for y,q in zip(L,r)]
for k,f,n,pk in(('tap',tap,3,.8),('land',land,3,.95),('bump',bump,3,.85),('helm',helm,3,.8)):
    for i,y in enumerate(even([f(i) if k in('land','bump') else f() for i in range(n)],pk),1):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s16le','-ar','32000',f'{O}/hit-{k}{i}.wav'],input=y.astype(np.float32).tobytes())
