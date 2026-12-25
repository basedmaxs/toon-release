// Keyed targets -> spring: hands, hips and head overshoot and settle (follow-through).
// target(t) returns { v: [lh xyz, rh xyz, lean, crouch, twist, sway, headTurn, nod], ...anything else }
export function springTrack(target, frames, fps) {
  const track = []; let cur = null, vel = null;
  for (let f = 0; f < frames; f++) {
    const T = target(f / fps);
    if (!cur) { cur = T.v.slice(); vel = cur.map(() => 0); }
    for (let i = 0; i < cur.length; i++) { const stiff = i < 6 ? 260 : i >= 10 ? 130 : 150, damp = i < 6 ? 21 : i >= 10 ? 17 : 19; vel[i] += ((T.v[i] - cur[i])*stiff - vel[i]*damp)/fps; cur[i] += vel[i]/fps; }
    track.push({ ...T, v: cur.slice() });
  }
  return track;
}
