import cv2,numpy as np,pickle
from scipy.spatial.transform import Rotation as R
f,KF,c,y=pickle.load(open('bundle_2100.pkl','rb'));F0=2500.;KF=np.array(KF);E=.9
from bundle_c import c0
import sys
fr=np.arange(20,181,2);out={}
lo=[-587+801*(i-2) for i in range(6)];SH=.037
Y0,HH=-6500,13000
acc=np.zeros((6,int(HH*E),int(790*E),3),np.float32);wt=np.zeros(acc.shape[:3],np.float32)
# u central no quadro de referencia
k=len(KF)//2
MK=np.pad(np.ones((1912,1072),np.float32),4)*np.interp(np.arange(1920),[0,330,430,1919],[1e-7,1e-7,1,1]).astype(np.float32)[:,None]
for t in fr:
    im=cv2.imread(f'f{t:03d}.png').astype(np.float32);p=np.array([np.interp(t,KF,c[:,j]) for j in range(5)]);s=[np.interp(t,KF,y[:,i])*100 for i in range(6)]
    M=R.from_rotvec(p[:3]).as_matrix();K=np.array([[f,0,540],[0,f,960],[0,0,1.]])
    for i in range(6):
        # pixel da tira -> plano: u=(px/E+lo_i-25+c0)/F0 ; coord = d.e1/w*z+tx
        u0=lo[i]-11+c0[0];v0=Y0+s[i]+c0[1]
        G=np.array([[1/(E*F0*p[3]),0,(u0/F0-p[4])/p[3]],[SH/(E*F0*p[3]),1/(E*F0*p[3]),(v0+SH*(lo[i]-11))/F0/p[3]],[0,0,1]]);H=K@M@G
        W,h=acc.shape[2],acc.shape[1]
        xs=np.array([[0,0,1],[W,0,1]],float).T
        gy=np.arange(h);A=H@np.vstack([np.full(h,W/2.),gy,np.ones(h)]);X_,Y_=A[0]/A[2],A[1]/A[2];on=np.where((A[2]>0)&(X_>-500)&(X_<1580)&(Y_>-400)&(Y_<2320))[0]
        if len(on)<20: continue
        a,b=on[0],on[-1]+1;T=np.array([[1,0,0],[0,1,a],[0,0,1.]]);H2=H@T
        w=cv2.warpPerspective(im,H2,(W,b-a),flags=cv2.WARP_INVERSE_MAP|cv2.INTER_LANCZOS4);m=cv2.warpPerspective(MK,H2,(W,b-a),flags=cv2.WARP_INVERSE_MAP|cv2.INTER_LINEAR);m=np.where(m>9e-8,m,0).astype(np.float32);m=cv2.erode(m,np.ones((5,5)))
        den=H2[2,0]*np.arange(W)[None]+H2[2,1]*np.arange(b-a)[:,None]+H2[2,2];q=m*(1/den/ (1/den).max())**14
        # absoluto entre quadros
        q=m*(np.abs(1/den)*1)**14
        acc[i,a:b]+=w*q[...,None];wt[i,a:b]+=q
np.savez('acc.npz',acc=acc,wt=wt)
S=[]
off=[]
for i in range(6):
    if not wt[i].any(): continue
    v=wt[i]>0;o=(acc[i]/np.maximum(wt[i],1e-30)[...,None]).clip(0,255).astype(np.uint8);o[~v]=(255,0,255);r=np.where(v.any(1))[0];print(i,'v',r[0],r[-1]) if len(r) else None;cv2.imwrite(f'tira{i}.png',o[r[0]:r[-1]]);z=o[r[0]:r[-1]];z=cv2.resize(z,None,fx=.3,fy=.3,interpolation=cv2.INTER_AREA);S.append(np.pad(z,((0,1900-min(1900,len(z))),(0,8),(0,0)))[:1900])
cv2.imwrite('tiras.png',np.hstack(S))
