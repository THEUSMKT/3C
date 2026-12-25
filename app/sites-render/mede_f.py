import cv2,numpy as np
g=lambda i:cv2.imread(f'f{i:03d}.png',0)
sift=cv2.SIFT_create(6000)
def par(a,b):
    ka,da=sift.detectAndCompute(g(a),None);kb,db=sift.detectAndCompute(g(b),None)
    m=[x for x,y in cv2.BFMatcher().knnMatch(da,db,k=2) if x.distance<.6*y.distance]
    P=np.float32([ka[x.queryIdx].pt for x in m]);Q=np.float32([kb[x.trainIdx].pt for x in m]);return P,Q
