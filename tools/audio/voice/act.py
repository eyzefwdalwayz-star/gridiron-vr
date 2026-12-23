# Acts the players' lines: one voice, each line in the mood written in front of it in script.txt (CAPITALS are the words he leans on).
# usage: act.py <model folder> <voices folder> <lines.json> <script.txt> <out folder> [every nth line, for a quick listen]
import sys,json,os,re,numpy as np,onnxruntime as ort,pyworld as pw
from tts import ph,V
SR=24000
#     speed shift range punch  end  bright breath rough  lift(whose liveliness, how much)
MOOD={'h':(1.18,6.0,1.5,3.5,-1.0,5.0,0.0,0.14,'am_fenrir',.55),'a':(1.16,5.0,1.6,4.0,-3.0,6.0,0.0,0.32,'am_fenrir',.6),'u':(1.2,5.0,1.4,3.0,-1.5,5.0,0.0,0.12,'am_fenrir',.55),
 'x':(1.05,7.0,1.2,2.5,-4.0,6.0,0.0,0.25,'am_fenrir',.55),'f':(1.05,3.6,1.6,4.0,-3.5,3.0,0.0,0.10,'af_bella',.4),'s':(0.88,-1.0,1.05,1.0,-3.5,-4.0,0.35,0.0,'am_puck',.4),
 'c':(1.02,1.8,1.6,3.0,-2.5,1.5,0.0,0.06,'am_puck',.6),'d':(0.86,-2.0,0.9,0.8,-2.5,-1.0,0.08,0.10,'am_onyx',.35),'w':(1.04,2.0,1.5,2.4,-1.5,0.5,0.06,0.0,'af_heart',.4),
 'q':(1.06,2.5,1.5,1.5,4.5,1.0,0.0,0.0,'af_heart',.4),'j':(1.06,3.2,1.75,3.0,0.5,1.0,0.0,0.0,'af_bella',.45),'k':(1.05,1.0,1.4,2.0,-1.5,0.5,0.0,0.0,'am_puck',.5)}
def say(t):
    out=[]
    for w in re.findall(r"[A-Za-z’']+|[^A-Za-z’']+",t):
        out.append(w)
    p=ph(t.lower().replace('i’','I’'));return p
def stress(t):
    """phonemes word by word where he leans on a word: full stress and a longer vowel"""
    caps=[bool(re.search(r'[A-Z]{2,}',w)) or w in('NO.','ME!') for w in t.split()];p=ph(t.lower());ws=p.split(' ')
    if len(ws)!=len(caps):return p
    for i,c in enumerate(caps):
        if not c:continue
        w=ws[i].replace('ˌ','ˈ')
        if 'ˈ' not in w:w=re.sub(r'([AIOQWYaeiouæɑɐɒɔəɛɜɪʊʌ])',r'ˈ\1',w,count=1)
        ws[i]=re.sub(r'(ˈ[^ˈ]*?[iuɑɔæ])(?!ː)',r'\1ː',w,count=1)
    return ' '.join(ws)
def shape(x,m,q):
    sp,sh,rg,pu,en,br,ai,ro,_,_=MOOD[m];x=x.astype(np.float64);f0,t=pw.harvest(x,SR,f0_floor=60,f0_ceil=420,frame_period=5);f0=pw.stonemask(x,f0,t,SR);S=pw.cheaptrick(x,f0,t,SR);A=pw.d4c(x,f0,t,SR)
    v=f0>0
    if v.sum()<6:return x
    e=np.array([np.sqrt(np.mean(x[max(0,int(k*SR)-240):int(k*SR)+240]**2)+1e-12) for k in t]);e=e/e.max()
    st=12*np.log2(np.where(v,f0,1));i=np.arange(len(st));st=np.interp(i,i[v],st[v]);med=np.median(st[v]);BASE=12*np.log2(106);st=med+np.clip(st-med,-9,9);k=np.ones(7)/7;st=np.convolve(np.pad(st,3,'edge'),k,'valid')
    on=np.where(e>.06)[0];a,b=on[0],on[-1];u=np.clip((i-a)/max(1,b-a),0,1);y=BASE+sh+rg*.8*(st-med)
    # he leans on the strongest syllables: up on the loud ones, more on the loudest
    es=np.convolve(np.pad(np.where(v,e,0),9,'edge'),np.ones(19)/19,'valid');pk=es/es.max();y+=pu*(np.clip(pk-.45,0,1)/.55)**1.5
    y+=en*np.clip((u-.62)/.38,0,1)**1.4*(1 if not q or m!='j' else -1);y=BASE+sh+9*np.tanh((y-BASE-sh)/9)
    f=np.where(v,440*2**((y)/12)/440,0);f=np.where(f>0,np.clip(f,68,400),0)
    fr=np.linspace(0,SR/2,S.shape[1]);g=10**((br*np.clip(np.log2(np.maximum(fr,1)/900),-1,1.6)/1.6)/10);S=S*g[None,:]*(0.75+0.5*pk[:,None])**2
    if ai:A=np.clip(A+ai*(1-A)*np.clip(fr/3500,0,1)[None,:],0,1)
    # a raised voice opens the mouth: the resonances move up a touch
    w=1+0.01*max(0,sh);S=np.array([np.interp(fr/w,fr,r) for r in S])
    z=pw.synthesize(f,S,A,SR,5)
    if ro:
        n=np.random.default_rng(3).standard_normal(len(z));n=np.convolve(n,np.ones(180)/180,'same');n/=np.abs(n).max();z=z*(1+ro*n*1.4+ro*.5*np.sin(2*np.pi*np.cumsum(np.interp(np.arange(len(z))/SR,t,f))/SR/2));z=np.tanh(z/np.abs(z).max()*(1.2+3*ro))
    return z
if __name__=='__main__':
    M,VO,LN,SC,OUT=sys.argv[1:6];n=int(sys.argv[6]) if len(sys.argv)>6 else 1;o=ort.SessionOptions();o.intra_op_num_threads=4;s=ort.InferenceSession(M+'/model_quantized.onnx',o)
    vc=lambda k:np.fromfile(f'{VO}/{k}.bin',np.float32).reshape(-1,1,256);me=vc('am_michael');L=json.load(open(LN))[-1][3];R=[l.rstrip('\n') for l in open(SC)];assert len(L)==len(R);os.makedirs(OUT,exist_ok=True);stat={}
    lv={m:vc(MOOD[m][8]) for m in MOOD}
    def semi(x):
        f,t=pw.harvest(x.astype(np.float64),SR,f0_floor=60,f0_ceil=420);f=f[f>0];q=12*np.log2(f/100) if len(f) else np.zeros(2);return np.median(q),np.percentile(q,92)-np.percentile(q,8)
    for i in range(0,len(R),n):
        if n==1 and os.path.exists(f'{OUT}/c_{i:03d}.f32'):continue
        m,t=R[i][0],R[i][2:];strip=lambda q:re.sub(r'[^a-z]','',q.lower())
        if i<196 and strip(t)not in(strip(L[i][1]),'ugh'+strip(L[i][1]),'hmm'):print('??',i,t,L[i][1])
        p=stress(t);ids=[V[c] for c in p if c in V];k=min(len(ids),509);st=me[k].copy();j=MOOD[m][9];st[:,128:]=(1-j)*st[:,128:]+j*lv[m][k][:,128:];sp=MOOD[m][0]*(1 if len(ids)>9 else .92)
        x=s.run(None,{'input_ids':np.array([[0]+ids+[0]],np.int64),'style':st,'speed':np.array([sp],np.float32)})[0].reshape(-1);z=shape(x,m,'?' in t);z.astype(np.float32).tofile(f'{OUT}/c_{i:03d}.f32')
        if i%4==0 or n>1:
            old=np.fromfile(f'o2/c_{i:03d}.f32',np.float32);stat.setdefault(m,[]).append((*semi(old),*semi(z)))
    for m,q in stat.items():print(m,len(q),'before: pitch %.1f swing %.1f  now: pitch %.1f swing %.1f'%tuple(np.mean(q,0)))
