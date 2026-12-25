import cv2,numpy as np,json
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as R
from mede_f import par
def X(p,f,r):
    d=np.c_[(p-[540,960])/f,np.ones(len(p))];M=R.from_rotvec(r).as_matrix();w=d@M[:,2];return np.c_[d@M[:,0]/w,d@M[:,1]/w]
