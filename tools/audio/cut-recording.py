# Cuts the tackle hits, trucks and grunts out of a cleaned recording. Usage: python3 -I cut-recording.py <clean.npy> <assets/audio> <out dir>
# Used with the permission of the person who recorded it. The recording itself is not kept here.
import sys,glob,subprocess,numpy as np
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
def bright(x):return x+1.8*filt(x,700,4500,1)  # the recording is muffled up top
def even(L,pk,drive):
    w=int(.05*SR);L=[np.tanh(x/abs(x).max()*drive) for x in L];r=[np.sqrt(np.convolve(y**2,np.ones(w)/w).max()) for y in L];m=min(q/abs(y).max() for q,y in zip(r,L))*pk;return [y*m/q for y,q in zip(L,r)]
def low(i):  # weight for headset speakers, which lose the bottom of the recording
    r=subprocess.run(['ffmpeg','-v','error','-i',glob.glob(f'{A}/hit-land{i}.*.wav')[0],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;return filt(np.frombuffer(r,np.float32),70,420)
def mix(x,l,g):
    n=max(len(x),len(l));b=np.zeros(n);b[:len(x)]+=x/abs(x).max();b[:len(l)]+=l/abs(l).max()*g;return b
H=[(2.18,2.44),(6.02,6.28),(14.84,15.08),(26.66,26.88)];T=[(8.6,8.95),(2.18,2.5),(26.66,26.9)]
G=[(2.42,2.86),(6.28,6.44),(.66,.86),(15.05,15.38),(18.3,18.58),(26.88,27.14)]
hit=[mix(shelf(bright(filt(pit(cut(*t,1),.94),75,9000)),260,1.4),low(i%3+1),.35) for i,t in enumerate(H)]
truck=[mix(shelf(filt(pit(cut(*t,1),.78),70,8000),240,2),low(i+1),.65) for i,t in enumerate(T)]
grunt=[bright(filt(cut(*t,0),130,6000)) for t in G]
for k,L,pk,dr in(('hit',hit,.95,1.6),('truck',truck,1,2),('grunt',grunt,.85,1.3)):
    for i,y in enumerate(even(L,pk,dr),1):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s16le','-ar','32000',f'{O}/hit-{k}{i}.wav'],input=np.clip(y,-1,1).astype(np.float32).tobytes())
