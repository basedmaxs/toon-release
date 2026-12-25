#!/usr/bin/env python3
"""camstats.py video [seconds]: camera pan/zoom/roll per second of a video (RANSAC on the background). Needs opencv-python-headless."""
import sys, cv2, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(cv2.CAP_PROP_FPS) or 60; limit = float(sys.argv[2]) * fps if len(sys.argv) > 2 else 1e9
prev, rows = None, []
while len(rows) < limit:
    ok, f = cap.read()
    if not ok: break
    g = cv2.cvtColor(cv2.resize(f, (360, 640)), cv2.COLOR_BGR2GRAY)
    if prev is not None:
        p = cv2.goodFeaturesToTrack(prev, 400, 0.01, 6); q, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p, None)
        M, _ = cv2.estimateAffinePartial2D(p[st == 1], q[st == 1], ransacReprojThreshold=1.0)
        if M is not None:
            c = M @ np.array([180, 320, 1.0])
            rows.append([np.hypot(c[0] - 180, c[1] - 320) * 3 * fps, abs(np.hypot(M[0, 0], M[1, 0]) - 1) * 100 * fps, abs(np.degrees(np.arctan2(M[1, 0], M[0, 0]))) * fps])
    prev = g
R = np.array(rows)
for i, n in enumerate(["pan px/s", "zoom %/s", "roll deg/s"]): print(f"{n:11s} median {np.median(R[:, i]):6.1f}   p90 {np.percentile(R[:, i], 90):6.1f}")
