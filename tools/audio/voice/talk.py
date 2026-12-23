# Builds the players' voices: the snap calls, and the little syllables the talking noise is made of. Three men, one file each.
# usage: talk.py <recording.f32, 24 kHz mono> <cuts.json> <lc.json> <script.txt> <working folder> <game audio folder>
import sys,json,os,glob,struct,hashlib,subprocess,numpy as np,pyworld as pw
import voices as v
SR=24000;TONE={'a':104,'b':124,'c':150};N=16
def syllables():
    """short pieces round the loud middle of a vowel, with the consonant before it, as different from each other as possible"""
    C=[];F=[]
    for c in v.CU:
        if v.MD[c[0]] in 'xsd' or c[0]>195:continue
        parts=c[1] if isinstance(c[1],list) else [[c[1],c[2]]];x=v.grab(parts);x=x/np.abs(x).max();w=360;e=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same'))
        for p in range(int(.09*SR),len(x)-int(.09*SR),120):
            if e[p]<.09 or e[p]<.985*e[p-int(.05*SR):p+int(.05*SR)].max():continue
            y=x[p-int(.055*SR):p+int(.062*SR)];g,_=pw.dio(y,SR,f0_floor=70,f0_ceil=330)
            if (g>0).mean()<.3 or e[p-int(.05*SR)]>.85*e[p]:continue
            P=np.abs(np.fft.rfft(y*np.hanning(len(y)),2048))**2;f=np.log(np.add.reduceat(P,[17,30,44,60,80,105,140,190,260,350])[:9]+1e-6);C.append(y);F.append(f-f.mean())
    F=np.array(F);pick=[int(np.argmin(((F-F.mean(0))**2).sum(1)))];D=((F-F[pick[0]])**2).sum(1);ok=np.sqrt(((F-F.mean(0))**2).sum(1));lim=np.percentile(ok,80)
    while len(pick)<N:
        q=np.where(ok<lim,D,-1);j=int(q.argmax());pick.append(j);D=np.minimum(D,((F-F[j])**2).sum(1))
    print(len(C),'found');return [C[j] for j in pick]
def shape(y,c):
    y=np.pad(y,(600,600));f0,t=pw.harvest(y,SR,f0_floor=62,f0_ceil=420);S=pw.cheaptrick(y,np.where(f0>0,f0,120),t,SR);a=pw.d4c(y,np.where(f0>0,f0,120),t,SR);fm=v.CH[c][2];fr=np.linspace(0,SR/2,S.shape[1]);S=np.array([np.interp(fr/fm,fr,r) for r in S]);u=np.arange(len(f0))/len(f0)
    z=pw.synthesize(TONE[c]*2**((1.2*np.sin(np.pi*u)-.4)/12),S.copy(order='C'),np.minimum(a,.75).copy(order='C'),SR,5)[540:-500]
    z=v.filt(z,lambda q:v.bump(q,170,v.CH[c][4]*.7,.8)*v.bump(q,2200,4,1.)/(1+(95/np.maximum(q,1))**4)/(1+(q/6500)**6));z=np.tanh(1.6*z/np.abs(z).max());z*=.26/np.sqrt(np.mean(z**2));z=np.clip(z,-.95,.95);n=110;z[:n]*=np.linspace(0,1,n);n=700;z[-n:]*=np.linspace(1,0,n)**1.5;return z
if __name__=='__main__':
    SY=syllables();out=[]
    for f in glob.glob(v.GAME+'/voice-*.bin'):os.unlink(f)
    for c in 'abc':
        ix={};b=b''
        for key,z in [(v.L[i][1],np.fromfile(f'{v.OUT}/{c}_{i:03d}.f32',np.float32)) for i in range(196,201)]+[('~%d'%k,shape(y,c)) for k,y in enumerate(SY)]:
            m=(np.clip(z,-1,1)*32767).astype('<i2').tobytes()
            if key[0]!='~':m=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','56k','-write_xing','0','-map_metadata','-1','-id3v2_version','0','-f','mp3','-'],input=m,capture_output=True).stdout
            else:np.asarray(z,np.float32).tofile(f'{v.OUT}/{c}_{key}.f32')
            if len(b)%2:b+=b'\0'
            ix[key]=[len(b),len(m)];b+=m
        h=json.dumps(ix,separators=(',',':')).encode()
        h+=b' '*(len(h)%2);d=struct.pack('<I',len(h))+h+b;f=f'voice-{c}.{hashlib.sha1(d).hexdigest()[:8]}.bin';open(v.GAME+'/'+f,'wb').write(d);out.append('assets/audio/'+f);print(f,len(d)//1024,'KB')
    json.dump(out,open(v.OUT+'/files.json','w'))
