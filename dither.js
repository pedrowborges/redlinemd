// Square Bayer dithering behind the light sections. Plain WebGL, no libraries.
// Still for reduced motion; nothing is drawn without WebGL.
(() => {
  const SECTIONS = '.cost,.sample,.steps,.pricing,.faq';
  const COLOR = [227, 230, 236];  // muted gray
  const CELL = 4;                  // square size, px
  const FPS = 24, RIPPLES = 6;
  const mq = matchMedia('(prefers-reduced-motion:reduce)');

  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;
uniform vec2 size;uniform float top,time;uniform vec3 color;uniform vec3 rip[${RIPPLES}];
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
float b8(vec2 a){return b4(.5*a)*.25+b2(a);}
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
vec2 px=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y+top);
vec2 cell=floor(px/${CELL}.);
vec2 block=(floor(cell/8.)+.5)*${CELL * 8}.;
vec3 q=vec3(block/330.+40.,time*.09);
float v=n(q)*.55+n(q*2.1+7.)*.28+n(q*4.3+19.)*.17;
float feed=smoothstep(.48,.9,v)*.55-.02;
for(int i=0;i<${RIPPLES};i++){float t=rip[i].z;if(t>=0.){float d=distance(block,rip[i].xy);
feed=max(feed,exp(-pow((d-t*260.)/46.,2.))*exp(-t*1.5)*.75);}}
if(feed<=b8(cell)+.008)discard;
gl_FragColor=vec4(color,1.);}`;

  const layers = [];
  for (const section of document.querySelectorAll(SECTIONS)) {
    const canvas = document.createElement('canvas');
    canvas.className = 'dither';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { antialias: false, alpha: true, powerPreference: 'low-power' });
    if (!gl) return;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('dither:', gl.getShaderInfoLog(s)); return; }
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p');
    const at = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(prog, n);
    gl.uniform3f(u('color'), ...COLOR.map(c => c / 255));
    section.append(canvas);
    const layer = { section, canvas, gl, size: u('size'), top: u('top'), time: u('time'), rip: u('rip'), seen: false, ripples: [] };
    canvas.addEventListener('webglcontextlost', () => { canvas.remove(); layer.dead = true; });
    section.addEventListener('pointerdown', e => {
      if (mq.matches || e.target.closest('button,a,summary,input,label')) return;
      const b = canvas.getBoundingClientRect();
      layer.ripples = [...layer.ripples, { x: e.clientX - b.left, y: e.clientY - b.top, at: performance.now() }].slice(-RIPPLES);
    });
    layers.push(layer);
  }

  let frame = 0, last = 0;
  // Positions come from layout, so the pattern stays put while the page scrolls.
  const place = e => { let t = 0; for (; e; e = e.offsetParent) t += e.offsetTop; return t; };
  function resize() {
    for (const l of layers) {
      const w = l.canvas.clientWidth, h = l.canvas.clientHeight;
      if (l.canvas.width !== w || l.canvas.height !== h) { l.canvas.width = w; l.canvas.height = h; l.gl.viewport(0, 0, w, h); }
      l.y = Math.round(place(l.section));
      paint(l, performance.now());
    }
  }
  function paint(l, now) {
    if (l.dead || !l.canvas.width) return;
    const { gl } = l, r = new Float32Array(RIPPLES * 3).fill(-1);
    l.ripples = l.ripples.filter(p => now - p.at < 4000);
    l.ripples.forEach((p, i) => r.set([p.x, p.y + l.y, (now - p.at) / 1000], i * 3));
    gl.uniform2f(l.size, l.canvas.width, l.canvas.height);
    gl.uniform1f(l.top, l.y);
    gl.uniform1f(l.time, mq.matches ? 4 : now / 1000);
    gl.uniform3fv(l.rip, r);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(now) {
    frame = 0;
    if (now - last > 1000 / FPS - 2) { last = now; for (const l of layers) if (l.seen) paint(l, now); }
    run();
  }
  function run() { if (!frame && !mq.matches && !document.hidden && layers.some(l => l.seen)) frame = requestAnimationFrame(tick); }

  const io = new IntersectionObserver(es => {
    for (const e of es) layers.find(l => l.section === e.target).seen = e.isIntersecting;
    run();
  });
  let wait = 0;
  const ro = new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(resize, 120); });
  resize();
  for (const l of layers) { io.observe(l.section); ro.observe(l.section); }
  mq.addEventListener('change', () => { resize(); run(); });
  document.addEventListener('visibilitychange', run);
})();
