"""Rebuilds src/hostiles.js from sculpt.c: 98 poses, 64x96 each, ray-marched from 3D shapes. Needs gcc, numpy and Pillow. Takes a few minutes.
python3 tools/figures/build.py          rebuild
python3 tools/figures/build.py check    rebuild in memory and compare with the current file"""
import base64,io,re,subprocess,sys,tempfile,os
from pathlib import Path
import numpy as np
from PIL import Image
here=Path(__file__).resolve().parent; out=here.parent.parent/'src/hostiles.js'; N=98
with tempfile.TemporaryDirectory() as t:
    exe=t+'/sculpt'; subprocess.run(['gcc','-O3','-march=native','-ffast-math','-w','-o',exe,str(here/'sculpt.c'),'-lm'],check=True)
    n=os.cpu_count() or 1; cuts=[N*i//n for i in range(n+1)]; jobs=[subprocess.Popen([exe,str(a),str(b)],stdout=subprocess.PIPE) for a,b in zip(cuts,cuts[1:])]
    raw=b''.join(j.communicate()[0] for j in jobs)
a=np.frombuffer(raw,np.uint8).reshape(N,96,64).transpose(1,0,2).reshape(96,-1).astype(int)
a=np.where(a>0,(a>>5<<5)|np.minimum(28,((a&31)+2)//4*4),0).astype(np.uint8)          # material * 32 + brightness, in 8 steps
src=out.read_text(); old=re.search(r"data:image/webp;base64,([A-Za-z0-9+/=]+)",src)
if sys.argv[1:]==['check']:
    b=np.array(Image.open(io.BytesIO(base64.b64decode(old[1]))).convert('RGB'))[:,:,0]; print('pixels that match the current file: %.2f%%'%((a==b).mean()*100)); sys.exit()
f=io.BytesIO(); Image.fromarray(a).convert('RGB').save(f,'WEBP',lossless=True,quality=100,method=6)
out.write_text(src.replace(old[1],base64.b64encode(f.getvalue()).decode())); print('wrote',out,out.stat().st_size//1024,'KB')
