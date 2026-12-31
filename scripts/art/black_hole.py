"""The black hole journey's film (assets/video/black-hole.mp4).

The light is followed back from the eye with Schwarzschild's equation, for a hole that is not
turning, and its disc is brightened and coloured by how fast it moves and how deep it sits. The
white hole is imagined: the same equations run the other way, with a look that is only a guess.

Run in an empty folder with this one on PYTHONPATH:
  python black_hole_sky.py                          makes sky1.npy, sky2.npy and gas.npy
  python black_hole.py check 3 9 14 20 30           a sheet of frames to look at
  python black_hole.py 0 1200                       the whole film, as part0.mp4
Then the dark is shortened and it is made smaller, as set out in README.md.
"""
import sys,subprocess,math,numpy as np,cv2
from PIL import Image
cv2.setNumThreads(1); FPS=30; DUR=40.; N=int(DUR*FPS); S=float(__import__('os').environ.get('SC','1')); W,H=int(888*S),int(1920*S); F=1158*S
A,B,G=(np.load(f+'.npy') for f in ('sky1','sky2','gas')); SN=A.shape[0]
ss=lambda a,b,x:float(np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1)))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=(xx-W/2+.5)/F; Y=(yy-H/2+.5)/F; RHO=np.hypot(X,Y); AL=np.arctan(RHO); CB=X/np.maximum(RHO,1e-6); SB=Y/np.maximum(RHO,1e-6); AM=float(AL.max())+.01
DP=.015; NP=640
def paths(r0):
    """Light bending round a hole one unit wide, followed back from the eye. Schwarzschild's equation, u'' = 1.5u^2 - u."""
    sc=1.5*math.sqrt(3)/r0*math.sqrt(1-1/r0); ac=math.asin(min(1,sc)); ac=ac if r0>1.5 else math.pi-ac
    d=np.logspace(-5.5,-.3,420); al=np.unique(np.clip(np.concatenate([np.linspace(.002,AM,520),ac-d,ac+d]),.002,AM)); u=np.full(len(al),1/r0); v=u/np.tan(al)*math.sqrt(1-1/r0)
    T=np.zeros((NP,len(al)),np.float32); inf=np.full(len(al),np.nan); cap=np.zeros(len(al),bool); live=np.ones(len(al),bool); f=lambda u:1.5*u*u-u
    for k in range(NP):
        T[k]=np.where(live,u,np.where(cap,5,0))
        k1=v;l1=f(u);k2=v+DP/2*l1;l2=f(u+DP/2*k1);k3=v+DP/2*l2;l3=f(u+DP/2*k2);k4=v+DP*l3;l4=f(u+DP*k3)
        nu=u+DP/6*(k1+2*k2+2*k3+k4);nv=v+DP/6*(l1+2*l2+2*l3+l4); esc=live&(nu<=0); inf[esc]=(k+u[esc]/np.maximum(u[esc]-nu[esc],1e-9))*DP
        c=live&(nu>=1); cap|=c; live&=~(esc|c); u=np.where(live,np.clip(nu,-1,2),u); v=np.where(live,nv,v)
        if not live.any(): T[k+1:]=np.where(cap,5,0); break
    cap|=live; return al,T,inf,cap,ac
def look(P,dx,dy,dz,turn,rep=1.):
    # rays that end up behind the eye wrap softly rather than stopping dead
    z=np.maximum(dz,.12); q=1/math.tan(math.radians(75)); c,s=math.cos(turn),math.sin(turn); a=(dx*c-dy*s)/z*q; b=(dx*s+dy*c)/z*q; a=a*.5+.5; b=b*.5+.5
    if rep!=1: a=1-np.abs((a*rep)%2-1); b=1-np.abs((b*rep)%2-1)
    return cv2.remap(P,(a*SN).astype(np.float32),(b*SN).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
INC=math.radians(80.5); ROLL=math.radians(-14); NV=(math.sin(ROLL)*math.sin(INC),-math.cos(ROLL)*math.sin(INC),math.cos(INC)); E1=np.cross(NV,(0,0,1.)); E1/=np.linalg.norm(E1); E2=np.cross(NV,E1)
RI,RO=3.,11.5
def disc(ix,T,phi,r0,t,b,cool=False):
    k=phi/DP; k0=np.minimum(k.astype(np.int32),NP-2); kf=(k-k0).astype(np.float32); i0=np.minimum(ix.astype(np.int32),T.shape[1]-2); xf=(ix-i0).astype(np.float32)
    u=(T[k0,i0]*(1-xf)+T[k0,i0+1]*xf)*(1-kf)+(T[k0+1,i0]*(1-xf)+T[k0+1,i0+1]*xf)*kf; r=1/np.maximum(u,.02); on=(r>RI*.97)&(r<RO)&(phi<DP*(NP-2))
    c,s=np.cos(phi),np.sin(phi); px,py,pz=s*CB,s*SB,c; a=np.arctan2(px*E2[0]+py*E2[1]+pz*E2[2],px*E1[0]+py*E1[1]+pz*E1[2]); om=np.sqrt(.5/np.maximum(r,1)**3)
    tex=0; P=9.
    for j in (0,1):
        h=(t/P+.5*j)%1; w=1-abs(2*h-1); an=(a-om*2.4*(h-.5)*P+j*2.1)/(2*np.pi)%1
        tex=tex+w*cv2.remap(G,(an*2047).astype(np.float32),((r-2.5)/9.5*511).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    lz=b*(CB*0+(-SB*NV[0]+CB*NV[1])); g=np.sqrt(np.maximum(1-1.5/np.maximum(r,1.6),.01))/np.maximum(1-om*lz,.25); g=np.clip(g/math.sqrt(1-1/r0)*.9 if r0<4 else g,.2,1.9)
    prof=np.clip((r-RI*.97)/.5,0,1)*np.clip((RO-r)/5,0,1)**1.1*(RI/r)**1.55; den=np.clip(.62+.36*tex,.04,2.2); I=prof*den*g**3.1*2.3; heat=np.clip((RI/r)**.6*g,0,1.6)
    col=np.stack([np.ones_like(heat),np.clip(.30+.52*heat,0,1),np.clip(-.05+.62*heat**1.7,0,1.1)],-1); 
    if cool: col=np.stack([np.clip(.16+.60*heat**1.5,0,1.1),np.clip(.42+.50*heat,0,1.05),np.ones_like(heat)],-1)
    return on*np.clip(prof*den*2.1,0,.96),(on*I)[...,None]*col
def hole(r0,t,sky,turn,white=0.):
    al,T,inf,cap,ac=paths(r0); ix=np.interp(AL,al,np.arange(len(al))).astype(np.float32); inf2=np.where(cap,0,np.nan_to_num(inf)); i0=np.minimum(ix.astype(np.int32),len(al)-2); xf=ix-i0
    ph=inf2[i0]*(1-xf)+inf2[i0+1]*xf; bad=np.where(cap,1.,0.); out=np.clip((bad[i0]*(1-xf)+bad[i0+1]*xf),0,1); ph=np.where(bad[i0+1]>0,inf2[i0],np.where(bad[i0]>0,inf2[i0+1],ph)).astype(np.float32)
    # where the light came from: a turn of more than half a circle is light from behind us
    s=np.sin(ph);c=np.cos(ph); img=look(sky,s*CB,s*SB,-c,turn,2.6 if white>0 else 1.)*(1-out)[...,None]; img*=np.clip((-c+.35)/.4,.25,1)[...,None]
    b=(r0*np.sin(AL)/math.sqrt(1-1/r0)).astype(np.float32); q=np.arctan2(NV[2],-(CB*NV[0]+SB*NV[1])).astype(np.float32); acc=np.zeros_like(img); tr=np.ones((H,W),np.float32)
    for k in range(3): a,e=disc(ix,T,q+k*np.pi,r0,t if white<=0 else -t,b,white>0); acc+=tr[...,None]*e; tr=tr*(1-a)
    if white>0:
        # What pours out of it: soft light in the middle, brightest round the edge, and fine rays leaving it.
        x=AL/ac; ang=np.arctan2(SB,CB)/(2*np.pi); lr=np.log(np.maximum(x,.05)); st=0
        for m,(na,sp) in enumerate(((2,.50),(5,.75))): st=st+cv2.remap(G,((ang*na+m*.31)%1*2047).astype(np.float32),((lr*.10-t*sp*.10+m*.37)%1*511).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
        xi=np.clip(x,0,1); near=float(np.clip((9-r0)/7.5,0,1)); near=near*near*(3-2*near); core=out*((1-near)*2.3+near*1.05)*(.80+.20*np.exp(-(xi/.6)**2)+.35*xi**9+.035*st*xi); far=np.clip(x-1,0,99)
        ray=(x>1)*np.clip(.35+.55*st,0,3)*np.exp(-far*1.5)*.34; halo=(x>1)*(.55*np.exp(-far*7)+.16*np.exp(-far*.9)); edge=np.exp(-((x-1)/.012)**2)*.7
        img=img+(ray+halo+edge)[...,None]*np.array([.62,.80,1.]); img=img+core[...,None]*(np.array([1.,.97,.92])*(1-near)+np.array([1.,.94,.85])*near)
    return acc+img*tr[...,None],ac
def frame(i):
    t=i/FPS; Z=np.zeros((H,W,3),np.float32)
    if t<16.4:
        u=t/16.4; e=.5*u+.5*u*u*(3-2*u); r0=2.35+27.4*(1-e)**1.6; Z,_=hole(r0,t,A,.03*t); Z*=ss(0,2.,t)*(1-ss(15.6,16.4,t))
    elif t>=17.4:
        v=t-17.4; q=min(1,v/(DUR-17.4)); q=1-(1-q)**1.5; r0=1.9+24.8*q**1.42; Z,_=hole(r0,t,B,.62-.022*v,1.)
        if v<4: g_=np.exp(-(RHO/(.012+.20*v**2.0))**1.5); k_=ss(2.0,4.,v); Z*=((g_*(1-k_)+k_)*ss(0,.7,v)).astype(np.float32)[...,None]
    sm=cv2.resize(np.clip(Z,0,5),(W//4,H//4),interpolation=cv2.INTER_AREA); hi=np.clip(sm-.55,0,4); bl=cv2.GaussianBlur(hi,(0,0),5*S)*.35+cv2.GaussianBlur(hi,(0,0),17*S)*.22; Z=Z+cv2.resize(bl,(W,H),interpolation=cv2.INTER_LINEAR)
    Z=1-np.exp(-1.25*np.clip(Z,0,None)); Z=np.clip(Z,0,1)**.92*255
    return np.clip(Z+np.random.default_rng(i).random((H,W,1),np.float32)*1.2,0,255).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='check':
        K=[cv2.resize(frame(int(float(x)*FPS)),(222,480),interpolation=cv2.INTER_AREA) for x in sys.argv[2:]]; c=7; K+=[K[0]*0]*(-len(K)%c); Image.fromarray(np.vstack([np.hstack(K[j:j+c]) for j in range(0,len(K),c)])).save('sheet.png')
    else:
        a,b=int(sys.argv[1]),int(sys.argv[2]); p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 30 -i - -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -crf 16 -preset veryfast -threads 1 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 part{a}.mp4'.split(),stdin=subprocess.PIPE)
        for i in range(a,b): p.stdin.write(frame(i).tobytes())
        p.stdin.close(); assert p.wait()==0
