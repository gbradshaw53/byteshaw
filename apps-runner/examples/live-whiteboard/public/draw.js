// Drawing shared by the pupil's and the teacher's screens. A board is 4:3; points are 0–10000 across and
// down, and a stroke's width is per 1000 of the board's width, so every screen size draws the same picture.
window.Board = {
  ASPECT: 3 / 4,

  /** Sizes the canvas for its box and the screen's pixel density. */
  fit(canvas) {
    const box = canvas.parentElement.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(box.width * ratio));
    canvas.height = Math.max(1, Math.round(box.width * this.ASPECT * ratio));
    canvas.style.height = `${box.width * this.ASPECT}px`;
  },

  stroke(ctx, s) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = s.t === 'er' ? 'destination-out' : 'source-over';
    ctx.globalAlpha = s.t === 'hl' ? 0.35 : 1;
    ctx.strokeStyle = s.c;
    ctx.fillStyle = s.c;
    ctx.lineWidth = (s.w * W) / 1000 * (s.t === 'hl' ? 3 : s.t === 'er' ? 4 : 1);
    const p = s.p;
    if (p.length === 2) {
      ctx.beginPath();
      ctx.arc((p[0] * W) / 10000, (p[1] * H) / 10000, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo((p[0] * W) / 10000, (p[1] * H) / 10000);
      for (let i = 2; i < p.length; i += 2) ctx.lineTo((p[i] * W) / 10000, (p[i + 1] * H) / 10000);
      ctx.stroke();
    }
    ctx.restore();
  },

  draw(canvas, strokes) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of strokes) this.stroke(ctx, s);
  },

  /** The background pattern goes on the canvas's box (so the eraser only removes ink). */
  setBackground(el, name) {
    el.dataset.bg = name || 'plain';
  },
};
