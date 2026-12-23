# Speaks the players' lines. usage: tts.py <folder with model_quantized.onnx> <folder with voices/*.bin> <lines.json> <out folder>
import sys,json,os,re,numpy as np,onnxruntime as ort,espeakng_loader,subprocess
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path())
try:EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
except Exception:os.environ['ESPEAK_DATA_PATH']=espeakng_loader.get_data_path()
from phonemizer import phonemize
V=dict(zip(';:,.!?',range(1,7)));V.update({'—':9,'…':10,'"':11,' ':16,'ʣ':18,'ʥ':19,'ʦ':20,'ʨ':21,'A':24,'I':25,'O':31,'Q':33,'S':35,'T':36,'W':39,'Y':41,'ᵊ':42,'a':43,'b':44,'c':45,'d':46,'e':47,'f':48,'h':50,'i':51,'j':52,'k':53,'l':54,'m':55,'n':56,'o':57,'p':58,'q':59,'r':60,'s':61,'t':62,'u':63,'v':64,'w':65,'x':66,'y':67,'z':68,'ɑ':69,'ɐ':70,'ɒ':71,'æ':72,'ɔ':76,'ð':81,'ʤ':82,'ə':83,'ɚ':85,'ɛ':86,'ɜ':87,'ɡ':92,'ɪ':102,'ŋ':112,'θ':119,'ɹ':123,'ɾ':125,'ʃ':131,'ʧ':133,'ʊ':135,'ʌ':138,'ʒ':147,'ʔ':148,'ˈ':156,'ˌ':157,'ː':158,'ᵻ':177})
MAP=[('aɪ','I'),('aʊ','W'),('dʒ','ʤ'),('eɪ','A'),('tʃ','ʧ'),('ɔɪ','Y'),('oʊ','O'),('əl','ᵊl'),('ɚ','əɹ'),('ɜːɹ','ɜɹ'),('ɜː','ɜɹ'),('ɾ','T'),('ʔ','t'),('ɐ','ə'),('r','ɹ'),('ː',''),('g','ɡ')]
def ph(t):
    out=[];t=t.replace('’',"'")
    for q in re.findall(r"[^,.!?…]+|[,.!?…]+",t):
        if re.match(r'[,.!?…]',q):out.append(q[0]+' ');continue
        if not q.strip():continue
        p=phonemize(q.strip(),language='en-us',backend='espeak',strip=True,with_stress=True,language_switch='remove-flags')
        for a,b in MAP:p=p.replace(a,b)
        out.append(p)
    return ''.join(out).strip()
if __name__=='__main__':
    M,VO,LN,OUT=sys.argv[1:5];o=ort.SessionOptions();o.intra_op_num_threads=4
    s=ort.InferenceSession(M+'/model_quantized.onnx',o);print([i.name for i in s.get_inputs()])
    vc={f[:-4]:np.fromfile(f'{VO}/{f}',np.float32).reshape(-1,1,256) for f in os.listdir(VO) if f.startswith('am_')}
    J=json.load(open(LN));os.makedirs(OUT,exist_ok=True)
    for name,mix,speed,lines in J:
        st=sum(vc[k]*w for k,w in mix.items())
        for i,t in enumerate(lines):
            say,want=t if isinstance(t,list) else (t,t);p=ph(say);bad=[c for c in p if c not in V]
            if bad:print('??',say,p,bad)
            ids=[V[c] for c in p if c in V];x=np.array([[0]+ids+[0]],np.int64)
            sp=speed if len(ids)>9 else speed*0.92
            a=s.run(None,{'input_ids':x,'style':st[min(len(ids),509)],'speed':np.array([sp],np.float32)})[0].reshape(-1)
            a.astype(np.float32).tofile(f'{OUT}/{name}_{i:03d}.f32')
        print(name,len(lines))
