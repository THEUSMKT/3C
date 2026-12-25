import cv2,numpy as np,json,sys,pickle,os
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
from scipy.spatial.transform import Rotation as R
from mede_f import par
from camera2_f import X
r0=np.array(json.load(open('cam.json'))['2500'][:3]);F0=2500.
c0=X(np.array([[540,960.]]),F0,r0)[0]*F0
KF=list(range(4,181,8));n=len(KF)
if not os.path.exists('matches.pkl'):
    D=[]
    for s in (1,2,3):
        for k in range(n-s):
            P,Q=par(KF[k],KF[k+s]);m=np.hypot(*(Q-P).T)<420;P,Q=P[m],Q[m]
            u=X(P,F0,r0)*F0;w=X(Q,F0,r0)*F0;c=np.floor((u[:,0]-c0[0]+540)/713).astype(int)+2;dv=w-u
            for i in range(6):
                g=np.where(c==i)[0]
                if len(g)<40: continue
                h,e=np.histogram(dv[g,1],bins=np.arange(-900,900,20));b=e[h.argmax()]+10
                g=g[(np.abs(dv[g,1]-b)<60)&(np.abs(dv[g,0])<45*s)]
                if len(g)<30: continue
                g=np.random.default_rng(0).permutation(g)[:160];D.append((k,k+s,i,P[g],Q[g]))
    pickle.dump(D,open('matches.pkl','wb'))
D=pickle.load(open('matches.pkl','rb'))
P=np.vstack([d[3] for d in D]);Q=np.vstack([d[4] for d in D]);L=[len(d[3]) for d in D]
A=np.repeat([d[0] for d in D],L);B=np.repeat([d[1] for d in D],L);C=np.repeat([d[2] for d in D],L);nc=6
m=(KF[0]>=0)&(A>=2); P,Q,A,B,C=P[m],Q[m],A[m],B[m],C[m]; print("pontos",len(P))
def coord(p,f,r,z,tx):
    M=R.from_rotvec(r).as_matrix();d=np.c_[(p-[540,960])/f,np.ones(len(p))];w=np.einsum('ij,ij->i',d,M[:,:,2])
    return np.c_[np.einsum('ij,ij->i',d,M[:,:,0])/w*z+tx,np.einsum('ij,ij->i',d,M[:,:,1])/w*z]*F0
# parametros por quadro: r(3), escala, tx ; + posicao v de cada coluna em cada quadro
def un(t): return t[:5*n].reshape(n,5),t[5*n:].reshape(n,nc)
def res(t,f):
    c,y=un(t);RA=coord(P,f,c[A,:3],c[A,3],c[A,4]);RB=coord(Q,f,c[B,:3],c[B,3],c[B,4]);e=RB-RA;e[:,1]-=(y[B,C]-y[A,C])*100
    reg=np.diff(c,axis=0)*[300,300,300,300,300];return np.r_[e.ravel(),reg.ravel(),(c[n//2]-[*r0,1,0])[3:]*3000,y[0]*1,(np.diff(y,2,axis=0)*.3).ravel()]
S=lil_matrix((2*len(P)+5*(n-1)+2+nc+nc*(n-2),5*n+nc*n),dtype=int);i=np.arange(len(P))
for q in (0,1):
    for j in range(5): S[2*i+q,5*A+j]=1;S[2*i+q,5*B+j]=1
S[2*i+1,5*n+A*nc+C]=1;S[2*i+1,5*n+B*nc+C]=1
o=2*len(P)
for k in range(n-1):
    for j in range(5): S[o+5*k+j,5*k+j]=1;S[o+5*k+j,5*k+5+j]=1
o+=5*(n-1)
for j in (0,1): S[o+j,5*(n//2)+3+j]=1
o+=2
for j in range(nc): S[o+j,5*n+j]=1
o+=nc
for k in range(n-2):
    for j in range(nc):
        for q in range(3): S[o+k*nc+j,5*n+(k+q)*nc+j]=1
for f in ([float(x) for x in sys.argv[1:]] or [1800.,2300.,3000.]):
    y=np.outer(np.arange(n)*8*.187,[1,-1,1,-1,1,-1]);t=np.r_[np.tile([*r0,1,0],n),y.ravel()]
    s=least_squares(res,t,args=(f,),loss='soft_l1',f_scale=1.,jac_sparsity=S,x_scale='jac',max_nfev=200);c,y=un(s.x)
    e=np.abs(res(s.x,f)[:2*len(P)].reshape(-1,2)).max(1);print(f,'custo %.0f'%s.cost,'med %.2f p90 %.2f'%(np.median(e),np.percentile(e,90)),'v',(np.diff(y,axis=0)[8]*100/8).round(2));print(R.from_rotvec(c[::5,:3]).as_euler('zxy',degrees=True).round(2).tolist(),c[::5,3].round(3))
    pickle.dump((f,KF,c,y),open(f'bundle_{int(f)}.pkl','wb'))
