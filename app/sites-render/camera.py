import cv2,numpy as np,json
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as R
from mede_f import par
D=[]
for a in (24,50,80,110,140,165):
    P,Q=par(a,a+10);D.append((P,Q))
P=np.vstack([d[0] for d in D]);Q=np.vstack([d[1] for d in D]);fr=np.concatenate([[i]*len(d[0]) for i,d in enumerate(D)])
# descarta casamentos errados (deslocamento absurdo)
m=np.hypot(*(Q-P).T)<260;P,Q,fr=P[m],Q[m],fr[m];s=np.sign((Q-P)[:,1])
def X(p,f,r):
    d=np.c_[(p-[540,960])/f,np.ones(len(p))];M=R.from_rotvec(r).as_matrix();w=d@M[:,2];return np.c_[d@M[:,0]/w,d@M[:,1]/w]
def res(th,f):
    a=X(P,f,th[:3]);b=X(Q,f,th[:3]);v=th[3];return np.r_[(b-a)[:,0],(b-a)[:,1]-s*v]*f
best={}
for f in (1500,2500,4000,7000):
    o=min((least_squares(res,[*R.from_euler('zx',[z,x],degrees=True).as_rotvec(),.05],args=(f,),loss='soft_l1',f_scale=1.) for z in(-25,-30,) for x in (30,-30,10)),key=lambda o:o.cost)
    e=np.abs(o.fun.reshape(2,-1)).max(0);print(f,'custo %.0f'%o.cost,'mediana %.3f'%np.median(e),'dentro 1px %.2f'%(e<1).mean(),R.from_rotvec(o.x[:3]).as_euler('zxy',degrees=True).round(2),'v/quadro',o.x[3]/10*f)
    best[f]=o.x.tolist()
json.dump(best,open('cam.json','w'))
im=cv2.imread('f060.png')
vis=[]
for f in best:
    M=R.from_rotvec(best[f][:3]).as_matrix();sc=700
    # plano(u,v)->imagem: d=u*e1+v*e2+n
    K=np.array([[f,0,540],[0,f,960],[0,0,1.]]);c=X(np.array([[540,960.]]),f,best[f][:3])[0]
    s_=f*1.0; S=np.array([[1/s_,0,c[0]-900/s_],[0,1/s_,c[1]-1200/s_],[0,0,1]]);H=K@M@S
    vis.append(cv2.resize(cv2.warpPerspective(im,H,(1800,2400),flags=cv2.WARP_INVERSE_MAP|cv2.INTER_LINEAR),(600,800)))
cv2.imwrite('ret.png',np.hstack(vis))
