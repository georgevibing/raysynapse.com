// A cable with weight and slack. One end is fixed to the frame. The other sits in its jack, hangs free or is in a hand.
// Units are CSS pixels and seconds. It knows nothing of the page, so a test can run it.
const STEP = 1 / 120, WEIGHT = 2400, POINTS = 14;

export class Cable {
  constructor(from, jack) {
    this.points = Array.from({length: POINTS}, () => ({x: 0, y: 0, lastX: 0, lastY: 0}));
    this.plugged = false;
    this.hand = null;       // [x, y] while somebody holds the plug.
    this.lean = 0;          // 1 while the pointer rests on the switch: the plug shows what a press will do.
    this.time = 0;
    this.quiet = 0;
    this.place(from, jack);
    this.settle();
  }
  // The page was laid out anew. The cable keeps its state and hangs from the new place.
  place(from, jack) {
    this.from = from; this.jack = jack;
    this.reach = Math.max(24, Math.hypot(jack[0] - from[0], jack[1] - from[1]));
    this.length ??= this.wants();
    this.quiet = 0;
  }
  // A plugged cable has slack. A free one is drawn up into the frame, so it never covers the words below.
  wants() { return this.reach * (this.hand ? 1.4 : this.plugged ? 1.1 : .5); }
  get end() { return this.points[POINTS - 1]; }
  get asleep() { return this.quiet > 40; }
  touch() { this.quiet = 0; }
  plug() { this.plugged = true; this.hand = null; this.way = {x: this.end.x, y: this.end.y, t: 0}; this.touch(); return this; }
  // It leaves the jack with a small jump, to the side it is pulled to.
  pull(side = 1) { this.plugged = false; this.way = null; this.end.lastX = this.end.x - side * 2.2; this.end.lastY = this.end.y + 3.4; this.touch(); return this; }
  // Somebody runs a finger along the cable.
  strum(x, y, push) {
    for (const point of this.points.slice(2, -1)) {
      const near = 1 - Math.hypot(point.x - x, point.y - y) / 16;
      if (near > 0) { point.lastX -= Math.max(-3, Math.min(3, push)) * near; this.touch(); }
    }
  }
  // Move on by the seconds of a frame. Returns whether anything has to be drawn.
  advance(seconds) {
    if (this.asleep) return false;
    this.time = Math.min(this.time + seconds, STEP * 8);
    while (this.time >= STEP) { this.time -= STEP; this.step(); }
    return true;
  }
  step() {
    const {points, from, jack} = this, last = POINTS - 1, drag = this.plugged ? .94 : .988;
    this.length += (this.wants() - this.length) * (this.plugged || this.hand ? .16 : .07);
    const rest = this.length / last;
    let moved = Math.abs(this.wants() - this.length);
    for (const point of points) {
      const dx = (point.x - point.lastX) * drag, dy = (point.y - point.lastY) * drag;
      point.lastX = point.x; point.lastY = point.y;
      point.x += dx; point.y += dy + WEIGHT * STEP * STEP;
      moved = Math.max(moved, Math.abs(dx), Math.abs(dy));
    }
    if (!this.plugged && !this.hand && this.lean) this.end.x += (jack[0] - this.end.x) * .012;
    let hold = null;
    if (this.hand) hold = this.hand;
    else if (this.plugged) {
      const y = jack[1] - this.lean * 5;
      hold = [jack[0], y];
      if (this.way) {
        const t = Math.min(1, this.way.t += STEP / .2), ease = 1 - (1 - t) ** 3;
        hold = [this.way.x + (jack[0] - this.way.x) * ease, this.way.y + (y - this.way.y) * ease - Math.sin(Math.PI * t) * 10];
        if (t === 1) { this.way = null; this.seated?.(); }
        moved = 1;
      }
    }
    for (let i = 0; i < 18; i++) {
      Object.assign(points[0], {x: from[0], y: from[1]});
      points[1].x = from[0];                                  // It leaves the frame straight down.
      if (hold) { this.end.x = hold[0]; this.end.y = hold[1]; if (this.plugged && !this.way) points[last - 1].x = hold[0]; }
      for (let j = 0; j < last; j++) {
        const a = points[j], b = points[j + 1], dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy);
        if (far <= rest || !far) continue;
        const share = (far - rest) / far * .5;
        a.x += dx * share; a.y += dy * share; b.x -= dx * share; b.y -= dy * share;
      }
    }
    this.quiet = moved < .06 + WEIGHT * STEP * STEP && !this.hand && !this.way && this.still() ? this.quiet + 1 : 0;
  }
  still() {
    const {x, y} = this.end, middle = this.points[POINTS >> 1], was = this.was ?? [];
    this.was = [x, y, middle.x, middle.y];
    return this.was.every((value, i) => Math.abs(value - was[i]) < .02);
  }
  // Go to rest at once, for a reader who asked for less motion.
  settle() {
    const {from} = this, end = this.plugged ? this.jack : [from[0], from[1] + this.wants()];
    this.way = null; this.length = this.wants();
    this.points.forEach((point, i) => { const t = i / (POINTS - 1); point.x = point.lastX = from[0] + (end[0] - from[0]) * t; point.y = point.lastY = from[1] + (end[1] - from[1]) * t; });
    for (let i = 0; i < 360; i++) this.step();
    return this;
  }
  path() {
    const p = this.points, n = value => value.toFixed(1);
    let d = `M${n(p[0].x)} ${n(p[0].y)}`;
    for (let i = 1; i < POINTS - 1; i++) d += `Q${n(p[i].x)} ${n(p[i].y)} ${n((p[i].x + p[i + 1].x) / 2)} ${n((p[i].y + p[i + 1].y) / 2)}`;
    return d + `L${n(this.end.x)} ${n(this.end.y)}`;
  }
  // The way the plug points, in degrees. Down is 90.
  angle() {
    if (this.plugged && !this.way) return 90;
    const back = this.points[POINTS - 4];
    return Math.atan2(this.end.y - back.y, this.end.x - back.x) * 180 / Math.PI;
  }
}
