"""The two skies and the swirling gas for black_hole.py."""
import numpy as np
from skylib import *
from deepfield import render
# Two skies, each a flat picture 150 degrees wide seen from the middle: ours, full of stars, and another one.
N=3000; rng=np.random.default_rng(4); img=np.zeros((N,N,3)); yy,xx=np.mgrid[0:N,0:N]/N-.5
b=(yy*np.cos(.5)-xx*np.sin(.5)); n=fbm(N,N,500,6,rng); band=np.exp(-((b+.03*n)/.13)**2); dust=np.clip(fbm(N,N,260,7,rng)+.25,0,1)*np.exp(-((b)/.07)**2)
img+=(band*(.05+.03*n)*np.exp(-dust*2.6))[...,None]*np.array([1.,.86,.74])+.0015
m=42000; xs=rng.uniform(0,N,m); ys=rng.uniform(0,N,m); p=.22+.78*band[ys.astype(int),xs.astype(int)]; k=rng.random(m)<p; xs,ys=xs[k],ys[k]
splat(img,xs,ys,rng.pareto(1.75,len(xs))*.30+.10,star_colour(rng,len(xs)),sigma=1.05)
for i in range(150): bright_star(img,rng.uniform(0,N),rng.uniform(0,N),rng.pareto(1.5)*4+4,star_colour(rng,1)[0],core=1.5,halo=8,halo_amp=.05)
np.save('sky1.npy',np.clip(img,0,6).astype(np.float32))
g=np.asarray(render(N//2,N//2,12,'edge')).astype(np.float32); g=g/255 if g.max()>2 else g
from PIL import Image
g=np.asarray(Image.fromarray((np.clip(g,0,1)*255).astype(np.uint8)).resize((N,N),Image.LANCZOS)).astype(np.float32)/255
np.save('sky2.npy',(g**1.6*2.0).astype(np.float32)); print('ok')
# Swirling gas for the disc: angle across, distance down. Wraps round.
H,W=512,2048; r2=np.random.default_rng(9); t=np.zeros((H,W))
for o,(ca,cr) in enumerate(((512,64),(256,40),(128,22),(64,12),(32,7))):
    gn=r2.standard_normal((H//cr+3,W//ca)); gn=np.concatenate([gn]*3,1); y=np.arange(H)[:,None]/cr+1; x=np.arange(W)[None]/ca+W//ca; t+=ndi.map_coordinates(gn,[np.broadcast_to(y,(H,W)),np.broadcast_to(x,(H,W))],order=3,mode='nearest')*.72**o
np.save('gas.npy',((t-t.mean())/t.std()).astype(np.float32))
