const figure = document.querySelector('figure');
const canvas = figure.querySelector('canvas');
const button = figure.querySelector('button');
const ctx = canvas.getContext('2d');
const {sin, cos, PI} = Math;

// Sweep a circle along a trefoil, using the tangent to orient each ring.
function ring(t) {
  const x = sin(t) + 2*sin(2*t);
  const y = cos(t) - 2*cos(2*t);
  const z = -sin(3*t);
  const dx = cos(t) + 4*cos(2*t);
  const dy = -sin(t) + 4*sin(2*t);
  const dz = -3*cos(3*t);
  const angle = Math.atan2(dy, dx);
  const tilt = Math.atan2(dz, Math.hypot(dx, dy));
  return Array.from({length:48}, (_,i) => {
    const u = i*PI/24;
    const nx = -sin(angle)*cos(u) - cos(angle)*sin(tilt)*sin(u);
    const ny = cos(angle)*cos(u) - sin(angle)*sin(tilt)*sin(u);
    const nz = cos(tilt)*sin(u);
    return {x:x+.72*nx, y:y+.72*ny, z:z+.72*nz, light:(nz-nx-ny)/Math.sqrt(3)};
  });
}

// Render the ribbed surface once; motion uses only the compositor.
function render() {
  const faces = [];
  let previous = ring(0);
  for (let i=1; i<=432; i++) {
    const next = ring(i*PI/216);
    previous.forEach((a,j) => {
      const k = (j+1)%previous.length;
      const points = [a, previous[k], next[k], next[j]];
      const depth = points.reduce((sum,p) => sum+p.z,0)/4;
      const light = 26 + 29*a.light + 5*depth + (i%3 === 0 ? -13 : 5);
      faces.push({points, depth, light});
    });
    previous = next;
  }
  ctx.translate(480,480);
  ctx.rotate(-.35);
  for (const {points, light} of faces.sort((a,b) => a.depth-b.depth)) {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(p.x*125,p.y*125);
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = `hsl(232 96% ${Math.max(13, light)}%)`;
    ctx.fill();
    ctx.stroke();
  }
}
render();
figure.hidden = false;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const spin = canvas.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],
  {duration:90000, iterations:Infinity});
function setPlaying(playing) {
  if (playing) spin.play();
  else spin.pause();
  button.textContent = playing ? 'Ⅱ' : '▶';
  button.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
}
setPlaying(!motion.matches);
motion.addEventListener('change', () => setPlaying(!motion.matches));
button.addEventListener('click', () => setPlaying(spin.playState !== 'running'));
