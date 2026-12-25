// WebGL2 renderer for the heart. Units: centimetres, x = patient's left, y = up, z = front.
// Passes: solid surfaces, section caps (stencil), ghosted surfaces, highlight; plus an off-screen id pass for picking and labels.
window.HeartEngine = function (canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, stencil: true, alpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const M = window.HEART_META, C0 = [0.022, 1.318, -0.004];
  const raw = atob(window.HEART_BIN), bin = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i);
  window.HEART_BIN = null;
  const cm = p => p.map((x, i) => (x - C0[i]) * 100);
  const F = {}; for (const k in M.frame) F[k] = ['axis', 'sd', 'ant'].includes(k) ? M.frame[k] : k === 'len' ? M.frame[k] * 100 : cm(M.frame[k]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s);

  // The same motion field is applied on the GPU and here (for labels). b = [ventricular, atrial, unused, unused] contraction 0..1
  const FIELD = `
  vec3 beatField(vec3 w, vec4 b){
    vec3 q=w-uApex; float h=dot(q,uAxis), hn=h/uLen; vec3 r=q-uAxis*h;
    float win=smoothstep(1.25,.7,hn);
    float c=2.6*b.x*win, r2=max(dot(r,r),1e-4);
    if(c>1e-4) r*=sqrt(max(0.,1.-c*(1.-exp(-r2/c))/r2));
    float s=dot(r,uSd); r-=uSd*.55*b.x*smoothstep(2.4,6.,s)*win;
    h-=1.2*b.x*(hn<1.?max(hn,0.):1.-smoothstep(1.,2.2,hn));
    vec3 o=uApex+r+uAxis*h;
    vec3 a=o-uLa, d=o-uRa;
    o-=a*.13*b.y*exp(-dot(a,a)/10.); o-=d*.13*b.y*exp(-dot(d,d)/12.);
    return o;
  }`;
  const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function beatField(w, b) {
    const q = add(w, F.apex, -1); let h = dot(q, F.axis); const hn = h / F.len; let r = add(q, F.axis, -h);
    const win = 1 - ss(.7, 1.25, hn), c = 2.6 * b[0] * win, r2 = Math.max(dot(r, r), 1e-4);
    if (c > 1e-4) { const k = Math.sqrt(Math.max(0, 1 - c * (1 - Math.exp(-r2 / c)) / r2)); r = r.map(x => x * k); }
    r = add(r, F.sd, -.55 * b[0] * ss(2.4, 6, dot(r, F.sd)) * win);
    h -= 1.2 * b[0] * (hn < 1 ? Math.max(hn, 0) : 1 - ss(1, 2.2, hn));
    let o = add(add(F.apex, r), F.axis, h);
    const a = add(o, F.la, -1), d = add(o, F.ra, -1);
    o = add(o, a, -.13 * b[1] * Math.exp(-dot(a, a) / 10)); return add(o, d, -.13 * b[1] * Math.exp(-dot(d, d) / 12));
  }

  const VS = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec3 aM;
  uniform mat4 uVP; uniform vec3 uLo; uniform float uSc, uMorph; uniform vec4 uBeat; uniform vec3 uApex,uAxis,uSd,uLa,uRa; uniform float uLen;
  uniform int uCap; uniform vec3 uCapO,uCapU,uCapV;
  out vec3 vW; out vec3 vR; out vec3 vN; out float vA;
  ${FIELD}
  void main(){
    if(uCap==1){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vW=uCapO+uCapU*q.x*20.+uCapV*q.y*20.; vR=vW; vN=vec3(0); vA=1.; gl_Position=uVP*vec4(vW,1); return; }
    vec3 p=uLo+aP*uSc; vR=p; p+=aM*uMorph; vW=beatField(p,uBeat); vN=aN.xyz; vA=aN.w;
    gl_Position=uVP*vec4(vW,1);
  }`;
  const FS = `#version 300 es
  precision highp float; precision highp int; precision highp sampler3D;
  in vec3 vW; in vec3 vR; in vec3 vN; in float vA; out vec4 o;
  uniform vec3 uEye,uCol,uKey,uFill,uBg; uniform vec4 uPlane; uniform int uCap,uKind,uMode,uPass; uniform float uId,uHi,uTime,uDim;
  uniform vec3 uRegShow,uRegHi,uRegGhost; uniform vec3 uRegCol[3]; uniform vec3 uAha[17];
  uniform vec3 uApex,uAxis,uSd,uAnt,uFo; uniform vec3 uFd; uniform float uFs,uLen; uniform vec3 uCapN;
  uniform sampler3D uF0,uF1; uniform float uDark;
  float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float ggx(float nh,float a){float d=nh*nh*(a*a-1.)+1.;return a*a/(3.14159*d*d);}
  void main(){
    if(uCap==0 && dot(vW,uPlane.xyz)>uPlane.w) discard;
    if(uPass==1){o=vec4(1);return;} // stencil only
    vec3 col=uCol; float hi=uHi, id=uId, fat=0.; int reg=-1;
    if(uKind==1){
      vec3 uv=((vR-uFo)/uFs+.5)/uFd; vec4 f=texture(uF0,uv)*5.1; float dr3=texture(uF1,uv).r*5.1;
      reg = f.x+f.y<1.45 ? 2 : (f.x<f.y*1.25 ? 0 : 1);
      if(uRegShow[reg]<.5) discard;
      if(uPass==0 && uRegGhost[reg]>.5) discard; if(uPass==3 && uRegGhost[reg]<.5) discard;
      id=250.+float(reg); hi=uRegHi[reg]; col=uRegCol[reg];
      if(uMode==1){ vec3 d=vec3(f.z,f.w,dr3); vec3 w=exp(-d*7.); w/=w.x+w.y+w.z; w=smoothstep(.35,.65,w); col=vec3(.86,.25,.20)*w.x+vec3(.20,.50,.76)*w.y+vec3(.93,.70,.16)*w.z; col/=max(w.x+w.y+w.z,.001); if(uCap==1) col*=.96; }
      else if(uMode==2){
        if(reg==1) col=vec3(.62,.58,.57); else {
        vec3 q=vR-uApex; float h=dot(q,uAxis)/uLen; float th=degrees(atan(dot(q,uAnt),dot(q,uSd))); if(th<0.)th+=360.;
        int s; if(h<.06) s=17; else if(h<.36){ float t=mod(th+45.,360.); s=t<90.?14:t<180.?13:t<270.?16:15; }
        else { int k=int(th/60.); int a[6]=int[6](2,1,6,5,4,3); s=a[k]+(h<.68?6:0); }
        col = h>1.05 ? vec3(.62,.58,.57) : uAha[s-1]; } }
      else if(uCap==0){ float dm=min(min(f.z,f.w),dr3); float outer=smoothstep(.35,.7,f.x)*smoothstep(.12,.3,f.y);
        fat=outer*smoothstep(.34,.08,dm+(ns(vR*5.)-.5)*.12); }
    }
    if(uPass==2){ float z=gl_FragCoord.z; vec3 e=fract(z*vec3(1.,255.,65025.)); e-=e.yzz*vec3(1./255.,1./255.,0.); o=vec4(id/255.,e); return; }
    vec3 V=normalize(uEye-vW), N;
    if(uCap==1){ N=uCapN; if(uKind<=2){ float g=ns(vR*vec3(9.,3.,9.)+ns(vR*2.)*4.); col=mix(col,vec3(.86,.45,.40),uMode>0&&uKind==1?0.:.42)*(.88+.2*g); } else if(uKind==3) col*=.72; }
    else { N=normalize(vN); if(!gl_FrontFacing) N=-N; }
    float rough=.42;
    if(uCap==0){
      if(uKind<=2){ float e=.02; vec3 s=vR*vec3(5.,5.,5.); float n0=ns(s*2.); vec3 g=vec3(ns(s*2.+vec3(.1,0,0))-n0,ns(s*2.+vec3(0,.1,0))-n0,ns(s*2.+vec3(0,0,.1))-n0); N=normalize(N-g*(fat>.3?1.5:.7)); col*=.92+.16*n0; }
      if(fat>0.){ col=mix(col,vec3(.86,.68,.42)*(.9+.2*ns(vR*7.)),fat*.6); rough=.5; }
    }
    vec3 L=normalize(uKey),L2=normalize(uFill); float nv=max(dot(N,V),0.);
    float ao=uCap==1?1.:mix(.32,1.,smoothstep(.05,.95,vA));
    if(uCap==0&&(uKind==3||uKind==0)) col*=mix(vec3(.22,.05,.05),vec3(1.),smoothstep(.0,.12,vA));
    float d1=max((dot(N,L)+.18)/1.18,0.), d2=max(dot(N,L2),0.);
    vec3 base=pow(col,vec3(2.2));
    vec3 amb=mix(vec3(.26,.20,.20),vec3(.46,.45,.48),N.y*.5+.5);
    vec3 c=base*(amb*ao*.95+vec3(1.,.96,.92)*d1*1.25*mix(ao,1.,.45)+vec3(.55,.62,.75)*d2*.35*ao);
    c+=base*base*pow(1.-nv,2.)*.35; // soft tissue glow at the edge
    if(uCap==0){ vec3 H=normalize(L+V); float fr=.04+.96*pow(1.-max(dot(H,V),0.),5.); c+=ggx(max(dot(N,H),0.),rough*rough)*fr*d1*.55*ao; vec3 R=reflect(-V,N); c+=(.03+.35*pow(1.-nv,5.))*mix(vec3(.12),vec3(.75),smoothstep(-.1,.9,R.y))*ao*.7; }
    if(uKind==5){ float t=vA*.215, dt=uTime-t; float g=uTime<-.5?.45:(dt>0.&&dt<.16?1.-dt/.16:0.); c=mix(base*.45,vec3(1.,.78,.12)*1.5,g); }
    if(!gl_FrontFacing&&uCap==0) c*=.72;
    if(hi>0.) {float y=dot(c,vec3(.3,.6,.1)); c=mix(c,vec3(.0,.50,.46)*(.45+1.5*y)+vec3(.02,.1,.1),hi*.88);}
    c*=.78; c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.); c=pow(c,vec3(1./2.2));
    float a=1.;
    if(uPass==3){ float e=pow(1.-nv,1.8); a=mix(.10,.72,e); c=mix(col,uDark>.5?vec3(1.,.75,.70):vec3(.45,.12,.12),e*.45); if(hi>0.) {c=mix(c,vec3(0,.6,.57),.6); a+=.15;} }
    o=vec4(c*a,a);
  }`;
  const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr); const U = {}; for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(pr, i).name.replace('[0]', ''); U[n] = gl.getUniformLocation(pr, n); }

  // geometry
  const lo = cm(M.lo), sc = M.sc * 100, items = new Map(window.HEART_ITEMS.map(x => [x.k, x]));
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const KIND = { chambers: 2, papillary: 2, valves: 4, arteries: 0, veins: 0, great: 3, blood: 3, conduction: 5 };
  const parts = M.parts.map((m, i) => {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    const vb = (loc, at, len, n, type, norm, stride) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, bin.subarray(at, at + len), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, type, norm, stride, 0); };
    vb(0, m.p, m.n * 8, 3, gl.UNSIGNED_SHORT, true, 8);
    // normals are signed bytes, the occlusion byte is unsigned: expand once
    const q = new Float32Array(m.n * 4), s = new Int8Array(bin.buffer, m.q, m.n * 4); for (let j = 0; j < q.length; j++) q[j] = j % 4 === 3 ? bin[m.q + j] / 255 : s[j] / 127;
    { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, q, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); }
    if (m.m != null) vb(2, m.m, m.n * 4, 3, gl.BYTE, true, 4);
    const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, bin.subarray(m.i, m.i + m.c * 2), gl.STATIC_DRAW);
    const it = items.get(m.k);
    return { k: m.k, v, c: m.c, id: i + 1, kind: m.k === 'vent' ? 1 : /^(aao|arch|dao|bca|lcc|lsa|pt|lpa|rpa|svc|rbv|lbv|ivc|[lr][si]pv)$/.test(m.k) ? 3 : KIND[it.g], col: it ? hex(it.c) : [1, 1, 1], morph: m.m != null ? (/^(av|pv)/.test(m.k) ? 2 : 1) : 0 };
  });
  gl.bindVertexArray(null);
  const REG = ['lv', 'rv', 'ivs'], idOf = {}, keyOf = {}; parts.forEach(p => { if (p.k !== 'vent') { idOf[p.k] = p.id; keyOf[p.id] = p.k; } }); REG.forEach((k, i) => { idOf[k] = 250 + i; keyOf[250 + i] = k; });

  // distance fields: LV, RV, LAD, LCx | RCA
  const fd = M.field.d, n = fd[0] * fd[1] * fd[2], f0 = new Uint8Array(n * 4), f1 = new Uint8Array(n);
  for (let i = 0; i < n; i++) { for (let j = 0; j < 4; j++) f0[i * 4 + j] = bin[M.field.at + i * 5 + j]; f1[i] = bin[M.field.at + i * 5 + 4]; }
  [[f0, gl.RGBA8, gl.RGBA], [f1, gl.R8, gl.RED]].forEach(([d, a, b], u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_3D, 0, a, ...fd, 0, b, gl.UNSIGNED_BYTE, d); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, w, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); });
  gl.uniform1i(U.uF0, 0); gl.uniform1i(U.uF1, 1); gl.uniform3fv(U.uFo, cm(M.field.o)); gl.uniform1f(U.uFs, M.field.s * 100); gl.uniform3fv(U.uFd, fd);
  gl.uniform3fv(U.uLo, lo); gl.uniform1f(U.uSc, sc); gl.uniform1f(U.uLen, F.len);
  for (const [u, k] of [['uApex', 'apex'], ['uAxis', 'axis'], ['uSd', 'sd'], ['uAnt', 'ant'], ['uLa', 'la'], ['uRa', 'ra']]) gl.uniform3fv(U[u], F[k]);
  gl.uniform3fv(U.uRegCol, REG.flatMap(() => hex('#a63d36')));

  const S = { // everything the page can change
    cam: { az: -8, el: 4, dist: 46, pan: [0, 0] }, show: {}, ghost: {}, hi: null, mode: 0, plane: null, beat: [0, 0, 0, 0], morph: [0, 0], t: -1, bg: [1, 1, 1], dark: false, aha: new Array(51).fill(.6)
  };
  for (const k in idOf) S.show[k] = true;

  const fbo = gl.createFramebuffer(), ct = gl.createRenderbuffer(), ds = gl.createRenderbuffer(); let PW = 0, PH = 0, pick = null;
  let VP, eye, W = 1, H = 1, right, up, back;
  const FOV = 24 * Math.PI / 180;
  function camera(w, h) {
    const { az, el, dist, pan } = S.cam, a = az * Math.PI / 180, e = el * Math.PI / 180;
    back = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; right = [Math.cos(a), 0, -Math.sin(a)];
    up = [back[1] * right[2] - back[2] * right[1], back[2] * right[0] - back[0] * right[2], back[0] * right[1] - back[1] * right[0]];
    const asp = w / h, d = dist * Math.max(1, .92 / asp); const tgt = add(right.map(x => x * -pan[0]), up, -pan[1]);
    eye = add(tgt, back, d); const f = 1 / Math.tan(FOV / 2), nr = d - 16 > 1 ? d - 16 : 1, fr = d + 16;
    const V = [right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, -dot(right, eye), -dot(up, eye), -dot(back, eye), 1];
    const P = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0];
    VP = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) VP[i * 4 + j] += P[k * 4 + j] * V[i * 4 + k];
  }
  const vis = p => p.k === 'vent' ? REG.some(k => S.show[k]) : S.show[p.k];
  const ghosted = p => p.k === 'vent' ? REG.some(k => S.show[k] && S.ghost[k]) : S.ghost[p.k];
  const solid = p => p.k === 'vent' ? REG.some(k => S.show[k] && !S.ghost[k]) : !S.ghost[p.k];
  function bind(p) {
    gl.uniform3fv(U.uCol, p.col); gl.uniform1i(U.uKind, p.kind); gl.uniform1f(U.uId, p.id); gl.uniform1f(U.uHi, S.hi === p.k ? 1 : 0);
    gl.uniform1f(U.uMorph, p.morph ? S.morph[p.morph - 1] * M.mm * 100 : 0);
  }
  const draw = p => { gl.bindVertexArray(p.v); if (!p.morph) gl.vertexAttrib3f(2, 0, 0, 0); gl.drawElements(gl.TRIANGLES, p.c, gl.UNSIGNED_SHORT, 0); };
  function scene(pass) {
    const list = parts.filter(vis), pl = S.plane;
    gl.uniform4fv(U.uPlane, pl ? [...pl.n, pl.d] : [0, 0, 0, 1]); gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform3fv(U.uEye, eye);
    gl.uniform3fv(U.uKey, add(add(back, up, .75), right, -.55)); gl.uniform3fv(U.uFill, add(add(back, up, -.35), right, 1.3));
    gl.uniform4fv(U.uBeat, S.beat); gl.uniform1i(U.uMode, S.mode); gl.uniform1f(U.uTime, S.t); gl.uniform1f(U.uDark, S.dark ? 1 : 0); gl.uniform3fv(U.uAha, S.aha);
    gl.uniform3fv(U.uRegShow, REG.map(k => S.show[k] ? 1 : 0)); gl.uniform3fv(U.uRegHi, REG.map(k => S.hi === k ? 1 : 0)); gl.uniform3fv(U.uRegGhost, REG.map(k => S.ghost[k] ? 1 : 0));
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST);
    gl.uniform1i(U.uCap, 0); gl.uniform1i(U.uPass, pass);
    for (const p of list) if (solid(p)) { bind(p); draw(p); }
    if (pl) {
      const nn = pl.n, u0 = Math.abs(nn[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = add(u0, nn, -dot(u0, nn)); const l = Math.hypot(...u); u = u.map(x => x / l); const v = [nn[1] * u[2] - nn[2] * u[1], nn[2] * u[0] - nn[0] * u[2], nn[0] * u[1] - nn[1] * u[0]];
      gl.uniform3fv(U.uCapO, nn.map(x => x * pl.d)); gl.uniform3fv(U.uCapU, u); gl.uniform3fv(U.uCapV, v); gl.uniform3fv(U.uCapN, nn);
      gl.enable(gl.STENCIL_TEST);
      for (const p of [...list].sort((a, b) => (b.kind === 3) - (a.kind === 3))) {
        if (!solid(p) || p.kind === 5) continue; bind(p);
        gl.clear(gl.STENCIL_BUFFER_BIT); gl.uniform1i(U.uCap, 0); gl.uniform1i(U.uPass, 1); gl.colorMask(false, false, false, false); gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
        gl.stencilFunc(gl.ALWAYS, 0, 255); gl.stencilOpSeparate(gl.FRONT, gl.KEEP, gl.KEEP, gl.DECR_WRAP); gl.stencilOpSeparate(gl.BACK, gl.KEEP, gl.KEEP, gl.INCR_WRAP); draw(p);
        gl.colorMask(true, true, true, true); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.uniform1i(U.uCap, 1); gl.uniform1i(U.uPass, pass); gl.stencilFunc(gl.NOTEQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
        gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.disable(gl.STENCIL_TEST); gl.uniform1i(U.uCap, 0); gl.uniform1i(U.uPass, pass);
    }
    if (pass === 0) {
      const g = list.filter(ghosted); if (g.length) {
        gl.enable(gl.CULL_FACE); gl.uniform1i(U.uPass, 3); gl.colorMask(false, false, false, false); for (const p of g) { bind(p); draw(p); }
        gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); for (const p of g) { bind(p); draw(p); }
        gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      }
    }
  }
  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    camera(W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(...S.bg, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); scene(0); pick = null;
  }
  function idmap() { // id + depth for every css pixel, read back once per still view
    if (pick) return pick; if (!W || !H) return null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    if (PW !== W || PH !== H) { PW = W; PH = H; gl.bindRenderbuffer(gl.RENDERBUFFER, ct); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, ct); gl.bindRenderbuffer(gl.RENDERBUFFER, ds); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, ds); }
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); scene(2);
    const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return pick = { b, W, H, at(x, y) { x |= 0; y = H - 1 - (y | 0); if (x < 0 || y < 0 || x >= W || y >= H) return null; const i = (y * W + x) * 4; return b[i] ? { k: keyOf[b[i]], z: b[i + 1] / 255 + b[i + 2] / 65025 + b[i + 3] / 16581375 } : null; } };
  }
  function project(p, moved = true) { const q = moved ? beatField(p, S.beat) : p, m = VP, w = m[3] * q[0] + m[7] * q[1] + m[11] * q[2] + m[15]; return [(m[0] * q[0] + m[4] * q[1] + m[8] * q[2] + m[12]) / w * .5 * W + W / 2, H / 2 - (m[1] * q[0] + m[5] * q[1] + m[9] * q[2] + m[13]) / w * .5 * H, ((m[2] * q[0] + m[6] * q[1] + m[10] * q[2] + m[14]) / w + 1) / 2]; }
  function unproject(x, y) { // point on the visible surface under a css pixel
    const h = idmap()?.at(x, y); if (!h) return null; const { dist } = S.cam, asp = W / H, d = dist * Math.max(1, .92 / asp), nr = d - 16 > 1 ? d - 16 : 1, fr = d + 16, z = 2 * fr * nr / (fr + nr - (h.z * 2 - 1) * (fr - nr)), t = Math.tan(FOV / 2);
    return add(add(add(eye, back, -z), right, (x / W * 2 - 1) * t * asp * z), up, (1 - y / H * 2) * t * z);
  }
  return { S, F, render, idmap, project, unproject, keyOf, idOf, cm, dot, add, lost: () => gl.isContextLost() };
};
