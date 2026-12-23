# Packs the quarterback's snap calls: three men, one file each. Run voices.py first
# usage: calls.py <recording.f32, 24 kHz mono> <cuts.json> <lc.json> <script.txt> <working folder> <game audio folder>
import sys,json,os,glob,struct,hashlib,subprocess,numpy as np
import voices as v
SR=24000
if __name__=='__main__':
    out=[]
    for f in glob.glob(v.GAME+'/voice-*.bin'):os.unlink(f)
    for c in 'abc':
        ix={};b=b''
        for key,z in [(v.L[i][1],np.fromfile(f'{v.OUT}/{c}_{i:03d}.f32',np.float32)) for i in range(196,201)]:
            m=(np.clip(z,-1,1)*32767).astype('<i2').tobytes()
            m=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','56k','-write_xing','0','-map_metadata','-1','-id3v2_version','0','-f','mp3','-'],input=m,capture_output=True).stdout
            if len(b)%2:b+=b'\0'
            ix[key]=[len(b),len(m)];b+=m
        h=json.dumps(ix,separators=(',',':')).encode()
        h+=b' '*(len(h)%2);d=struct.pack('<I',len(h))+h+b;f=f'voice-{c}.{hashlib.sha1(d).hexdigest()[:8]}.bin';open(v.GAME+'/'+f,'wb').write(d);out.append('assets/audio/'+f);print(f,len(d)//1024,'KB')
    json.dump(out,open(v.OUT+'/files.json','w'))
