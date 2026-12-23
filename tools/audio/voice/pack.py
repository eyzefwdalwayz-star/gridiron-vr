# Finishes the spoken lines and packs them, one file per voice. usage: pack.py lc.json <folder with the clips> <out folder> script.txt
import sys,json,subprocess,struct,hashlib,os,glob,numpy as np
SR=24000
def filt(x,f):
    X=np.fft.rfft(x,2*len(x));q=np.fft.rfftfreq(2*len(x),1/SR);return np.fft.irfft(X*f(q))[:len(x)]
def eq(q):
    g=1/(1+(130/np.maximum(q,1))**4);g*=1+0.9*np.exp(-(np.log2(np.maximum(q,1)/2700)/0.9)**2);g*=1-0.25*np.exp(-(np.log2(np.maximum(q,1)/320)/0.6)**2);return g/(1+(q/9500)**8)
def fin(x,loud):
    on=np.where(np.abs(x)>0.02*np.abs(x).max())[0];x=x[max(0,on[0]-int(.012*SR)):on[-1]+int(.09*SR)].astype(float);x=filt(x,eq)
    w=int(.012*SR);e=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same'))+1e-5;p=np.percentile(e,95);g=np.minimum(3,(p/np.maximum(e,p*0.12))**(0.55 if loud else 0.4));g=np.convolve(g,np.ones(w)/w,'same');x=x*g/np.abs(x*g).max()
    k=2.6 if loud else 1.7;x=np.tanh(k*x)/np.tanh(k);x=filt(x,lambda q:1/(1+(130/np.maximum(q,1))**4)/(1+(q/9000)**8));r=np.sqrt(np.mean(x[np.abs(x)>.05]**2));x*=0.25/r;x/=max(1,np.abs(x).max()/.97)
    n=int(.008*SR);x[:n]*=np.linspace(0,1,n);n=int(.05*SR);x[-n:]*=np.linspace(1,0,n);return x
J=json.load(open(sys.argv[1]));MD=[l[0] for l in open(sys.argv[4])];GN=dict(s=.62,d=.72,k=.8,w=.85,q=.85,j=.9,c=.9);D,O=sys.argv[2:4];out=[]
for f in glob.glob(O+'/voice-*.bin'):os.unlink(f)
for name,_,_,L in J:
    ix={};b=b'';dur=0
    for i,(say,key) in enumerate(L):
        x=fin(np.fromfile(f'{D}/{name}_{i:03d}.f32',np.float32),MD[i] in 'haux')*GN.get(MD[i],1);dur+=len(x)/SR
        m=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','48k','-write_xing','0','-map_metadata','-1','-id3v2_version','0','-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stdout;ix[key]=[len(b),len(m)];b+=m
        x.astype(np.float32).tofile(f'{D}/fin_{name}_{i:03d}.f32')
    h=json.dumps(ix,ensure_ascii=False,separators=(',',':')).encode();d=struct.pack('<I',len(h))+h+b;f=f'voice-{name}.{hashlib.sha1(d).hexdigest()[:8]}.bin';open(O+'/'+f,'wb').write(d);out.append('assets/audio/'+f);print(f,len(d)//1024,'KB',round(dur),'s')
json.dump(out,open(D+'/files.json','w'))
