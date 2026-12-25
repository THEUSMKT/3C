import json,numpy as np
from camera2_f import X
c0=X(np.array([[540,960.]]),2500.,np.array(json.load(open('/home/claude/work/v2/scroll/cam.json'))['2500'][:3]))[0]*2500
