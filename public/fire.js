// The fire behind the page: a real fluid simulation (heat, velocity, pressure) on the GPU, shown as a lattice of points.
// - Anything set as the obstacle (a door) is solid: flames run around it and never enter it.
// - The pointer pushes the air and leaves a trail of heat; the points near it swell a little.
// Fire(canvas) returns null when the browser cannot run it: the CSS keeps a plain glow in that case.
function Fire(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (
    !gl ||
    (!gl.getExtension("EXT_color_buffer_float") &&
      !gl.getExtension("EXT_color_buffer_half_float"))
  )
    return null;

  const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec2 px; uniform float asp, t, dt; uniform vec4 ob;
float box(vec2 p){ vec2 c=(ob.xy+ob.zw)*.5, h=(ob.zw-ob.xy)*.5; vec2 d=(abs(p-c)-h)*vec2(asp,1.); return length(max(d,0.))+min(max(d.x,d.y),0.); }
bool solid(vec2 p){ return p.x>ob.x&&p.x<ob.z&&p.y>ob.y&&p.y<ob.w; }
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return noise(p)*.55+noise(p*2.1+7.)*.3+noise(p*4.3+19.)*.15; }
`;
  const QUAD =
    HEAD +
    `out vec2 uv; void main(){ uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(uv*2.-1.,0,1); }`;
  const F = (body) => HEAD + "in vec2 uv; out vec4 o;\n" + body;
  const RAMP = `
vec3 ramp(float h){
  vec3 c=mix(vec3(.30,.15,.10),vec3(.42,.07,.03),smoothstep(.02,.2,h));
  c=mix(c,vec3(.80,.19,.07),smoothstep(.16,.42,h));
  c=mix(c,vec3(1.,.47,.12),smoothstep(.38,.66,h));
  c=mix(c,vec3(1.,.78,.42),smoothstep(.62,.88,h));
  return mix(c,vec3(1.,.95,.84),smoothstep(.86,1.08,h));
}`;

  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const u = {};
    for (
      let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1;
      i >= 0;
      i--
    ) {
      const n = gl.getActiveUniform(p, i).name;
      u[n] = gl.getUniformLocation(p, n);
    }
    return { p, u };
  };

  let P;
  try {
    P = {
      // Heat: carried by the air, cools as it rises, lit at the floor and along the edges of the door.
      heat: program(
        QUAD,
        F(`uniform sampler2D H,V; uniform float src,edge; uniform vec4 mp; uniform float mh;
void main(){
  if(solid(uv)){ o=vec4(0); return; }
  vec2 v=texture(V,uv).xy, c=uv-dt*v/vec2(asp,1.);
  float h=solid(c)?0.:texture(H,c).r;
  float cool=fbm(uv*vec2(asp,1.)*7.+vec2(0.,-t*1.6));
  h=max(0.,h-dt*(.08+1.6*cool*cool+.28*h+.45*uv.y*uv.y));
  float n=fbm(vec2(uv.x*asp*15.+sin(t*.23)*.6,t*2.6)), m=fbm(vec2(uv.x*asp*3.4-t*.2,t*.8+4.));
  float bed=smoothstep(.05,.0,uv.y)*smoothstep(.45,.72,n*.72+m*.38)*1.04*src;
  float d=box(uv), k=fbm(vec2((uv.x*asp+uv.y)*7.,uv.y*3.-t*1.7));
  float lick=smoothstep(.034,.0,d)*step(0.,d)*smoothstep(.40,.72,k*max(1.,edge))*min(1.1,edge)*smoothstep(-.1,.35,uv.y);
  h=max(h,min(1.12,max(bed,lick)));
  vec2 q=(uv-mp.xy)*vec2(asp,1.);
  h+=mh*exp(-dot(q,q)/.0016)*dt;
  o=vec4(min(h,1.2),0,0,1);
}`),
      ),
      curl: program(
        QUAD,
        F(`uniform sampler2D V;
void main(){ float r=texture(V,uv+vec2(px.x,0)).y-texture(V,uv-vec2(px.x,0)).y-texture(V,uv+vec2(0,px.y)).x+texture(V,uv-vec2(0,px.y)).x; o=vec4(r*.5,0,0,1); }`),
      ),
      vel: program(
        QUAD,
        F(`uniform sampler2D H,V,C; uniform vec4 mp; uniform float gust;
void main(){
  if(solid(uv)){ o=vec4(0); return; }
  vec2 c=uv-dt*texture(V,uv).xy/vec2(asp,1.);
  vec2 v=texture(V,c).xy*(1.-1.7*dt);
  float h=texture(H,uv).r;
  float w=texture(C,uv).r;
  vec2 g=vec2(abs(texture(C,uv+vec2(0,px.y)).r)-abs(texture(C,uv-vec2(0,px.y)).r),abs(texture(C,uv+vec2(px.x,0)).r)-abs(texture(C,uv-vec2(px.x,0)).r));
  g/=length(g)+1e-4;
  v+=dt*w*48.*vec2(g.x,-g.y);
  v.y+=dt*h*1.95;
  float a=fbm(uv*vec2(asp,1.)*6.5+vec2(t*.3,-t*2.6))-.5, b=fbm(uv*vec2(asp,1.)*5.+vec2(31.-t*.2,-t*2.2))-.5;
  v+=dt*vec2(a*15.,b*7.)*smoothstep(0.,.35,h);
  vec2 q=(uv-mp.xy)*vec2(asp,1.);
  v+=mp.zw*exp(-dot(q,q)/.006)*dt*22.;
  vec2 r=(uv-vec2((ob.x+ob.z)*.5,.3))*vec2(asp,1.);
  v+=dt*gust*24.*normalize(r+1e-4)*exp(-max(box(uv),0.)*2.2);
  if(uv.y<px.y*2.) v.y=max(v.y,0.);
  o=vec4(clamp(v,-1.5,1.5),0,1);
}`),
      ),
      div: program(
        QUAD,
        F(`uniform sampler2D V;
vec2 at(vec2 p){ return solid(p)?vec2(0):texture(V,p).xy; }
void main(){ o=vec4(.5*(at(uv+vec2(px.x,0)).x-at(uv-vec2(px.x,0)).x+at(uv+vec2(0,px.y)).y-at(uv-vec2(0,px.y)).y),0,0,1); }`),
      ),
      pres: program(
        QUAD,
        F(`uniform sampler2D A,D;
float at(vec2 p,float c){ return solid(p)?c:texture(A,p).r; }
void main(){ float c=texture(A,uv).r; o=vec4((at(uv+vec2(px.x,0),c)+at(uv-vec2(px.x,0),c)+at(uv+vec2(0,px.y),c)+at(uv-vec2(0,px.y),c)-texture(D,uv).r)*.25,0,0,1); }`),
      ),
      grad: program(
        QUAD,
        F(`uniform sampler2D A,V;
float at(vec2 p,float c){ return solid(p)?c:texture(A,p).r; }
void main(){ if(solid(uv)){o=vec4(0);return;} float c=texture(A,uv).r;
  o=vec4(texture(V,uv).xy-.5*vec2(at(uv+vec2(px.x,0),c)-at(uv-vec2(px.x,0),c),at(uv+vec2(0,px.y),c)-at(uv-vec2(0,px.y),c)),0,1); }`),
      ),
      // A soft light under the points, so the fire also lights the air.
      glow: program(
        QUAD,
        F(
          `uniform sampler2D H; uniform float dim;` +
            RAMP +
            `
void main(){ float s=0.; for(int i=0;i<12;i++){ float a=float(i)*2.4, r=.012+.0075*float(i); s+=texture(H,uv+r*vec2(cos(a)/asp,sin(a))).r; }
  s/=12.; o=vec4(vec3(.0314,.0196,.0157)+ramp(s)*smoothstep(.02,.9,s)*.34*dim+(hash(uv*917.+t)-.5)*.006,1); }`,
        ),
      ),
      dots: program(
        HEAD +
          `uniform sampler2D H,V; uniform vec2 grid,tilt,mouse; uniform float cell,dim,cold; out vec3 col; out float al;` +
          RAMP +
          `
void main(){
  float i=float(gl_VertexID); vec2 g=vec2(mod(i,grid.x),floor(i/grid.x)); vec2 uv=(g+.5)/grid;
  float h=texture(H,uv).r; vec2 v=texture(V,uv).xy;
  vec2 q=(uv-mouse)*vec2(asp,1.); float lens=exp(-dot(q,q)/.013);
  vec2 p=uv+v*vec2(1./asp,1.)*.011*smoothstep(.05,.5,h);
  p-=q/vec2(asp,1.)*lens*-.10;
  float z=h*.075+lens*.02; p=(p-.5)*(1.+z)+.5+tilt*(z*.55);
  float e=smoothstep(.03,.95,h);
  gl_PointSize=cell*(.15+.70*e+lens*.16);
  col=ramp(max(h,lens*.30)); al=dim*mix(cold+lens*.6,1.,smoothstep(.03,.28,h));
  if(solid(uv)) al=0.;
  gl_Position=vec4(p*2.-1.,0,1);
}`,
        `#version 300 es
precision highp float; in vec3 col; in float al; out vec4 o;
void main(){ float r=length(gl_PointCoord-.5); float a=al*smoothstep(.5,.36,r); if(a<.004) discard; o=vec4(col*a,a); }`,
      ),
      sparks: program(
        HEAD +
          `uniform float dim,src,dpr; out vec3 col; out float al;` +
          RAMP +
          `
void main(){
  float i=float(gl_VertexID), s=hash(vec2(i,3.1)), r=hash(vec2(i,9.7)), life=2.2+3.4*r, k=(t+s*20.)/life, n=floor(k), f=fract(k);
  float x=hash(vec2(i,n)); vec2 p=vec2(x,-.02+f*(.55+.6*s));
  p.x+=(sin(f*9.+i)*.018+(noise(vec2(i,f*3.+t*.3))-.5)*.12*f)/asp;
  float b=(1.-f)*smoothstep(0.,.06,f)*(.55+.45*sin(t*17.+i*3.));
  al=solid(p)?0.:b*dim*src; col=ramp(.62+.35*(1.-f)); gl_PointSize=dpr*(1.6+2.6*r*(1.-f)); gl_Position=vec4(p*2.-1.,0,1);
}`,
        `#version 300 es
precision highp float; in vec3 col; in float al; out vec4 o;
void main(){ float r=length(gl_PointCoord-.5); float a=al*smoothstep(.5,.2,r); o=vec4(col*a,a); }`,
      ),
    };
  } catch (e) {
    console.warn("Feu indisponible :", e.message);
    return null;
  }

  gl.bindVertexArray(gl.createVertexArray());
  let NX = 0,
    NY = 0,
    W = 0,
    H = 0,
    dpr = 1,
    cell = 9,
    tex = {},
    quality = 2,
    T = 40;
  const target = (fmt, inner) => {
    const id = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, id);
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, NX, NY, 0, fmt, gl.HALF_FLOAT, null);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      id,
      0,
    );
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { id, fb };
  };
  const pair = () => ({
    a: target(gl.RGBA, gl.RGBA16F),
    b: target(gl.RGBA, gl.RGBA16F),
    swap() {
      [this.a, this.b] = [this.b, this.a];
    },
  });

  // What the page asks for. Values are eased, so a section never switches the fire on or off abruptly.
  const state = { src: 1, edge: 1, dim: 1, cold: 0.5 },
    goal = { src: 1, edge: 1, dim: 1, cold: 0.5 };
  let ob = [2, 2, 3, 3],
    mouse = [-1, -1],
    mv = [0, 0],
    heat = 0,
    gust = 0,
    tilt = [0, 0],
    tiltGoal = [0, 0];

  const use = (q, tx, un) => {
    gl.useProgram(q.p);
    gl.uniform2f(q.u.px, 1 / NX, 1 / NY);
    gl.uniform1f(q.u.asp, W / H);
    gl.uniform1f(q.u.t, T);
    gl.uniform4f(q.u.ob, ...ob);
    let n = 0;
    for (const k in tx) {
      gl.activeTexture(gl.TEXTURE0 + n);
      gl.bindTexture(gl.TEXTURE_2D, tx[k].id);
      gl.uniform1i(q.u[k], n++);
    }
    for (const k in un) {
      const v = un[k];
      Array.isArray(v)
        ? gl["uniform" + v.length + "f"](q.u[k], ...v)
        : gl.uniform1f(q.u[k], v);
    }
  };
  const pass = (q, to, tx, un) => {
    use(q, tx, un);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const step = (dt) => {
    T += dt;
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, NX, NY);
    const mp = [mouse[0], mouse[1], mv[0], mv[1]];
    pass(P.curl, tex.c, { V: tex.v.a });
    pass(
      P.vel,
      tex.v.b,
      { H: tex.h.a, V: tex.v.a, C: tex.c },
      { dt, mp, gust },
    );
    tex.v.swap();
    pass(P.div, tex.d, { V: tex.v.a });
    for (let i = [8, 12, 18][quality]; i--;) {
      pass(P.pres, tex.p.b, { A: tex.p.a, D: tex.d });
      tex.p.swap();
    }
    pass(P.grad, tex.v.b, { A: tex.p.a, V: tex.v.a });
    tex.v.swap();
    pass(
      P.heat,
      tex.h.b,
      { H: tex.h.a, V: tex.v.a },
      { dt, src: state.src, edge: state.edge, mp, mh: heat },
    );
    tex.h.swap();
    mv[0] *= 0.82;
    mv[1] *= 0.82;
    heat *= 0.86;
    gust *= 0.93;
  };

  const draw = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    use(P.glow, { H: tex.h.a }, { dim: state.dim });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const g = [Math.ceil(W / cell), Math.ceil(H / cell)];
    use(
      P.dots,
      { H: tex.h.a, V: tex.v.a },
      {
        grid: g,
        tilt,
        mouse,
        cell: cell * dpr,
        dim: state.dim,
        cold: state.cold,
      },
    );
    gl.drawArrays(gl.POINTS, 0, g[0] * g[1]);
    gl.blendFunc(gl.ONE, gl.ONE);
    use(P.sparks, {}, { dim: state.dim, src: state.src, dpr });
    gl.drawArrays(gl.POINTS, 0, W < 700 ? 70 : 170);
  };

  const resize = () => {
    W = canvas.clientWidth || innerWidth;
    H = canvas.clientHeight || innerHeight;
    dpr = Math.min(devicePixelRatio || 1, [1, 1.25, 2][quality]);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    cell = W < 700 ? 6 : W > 1700 ? 8 : 7;
    const ny = W < 700 ? 170 : 160,
      nx = Math.max(64, Math.min(340, Math.round((ny * W) / H)));
    if (nx === NX && ny === NY) return;
    if (NX)
      for (const k of ["h", "v", "p", "c", "d"])
        for (const x of tex[k].a ? [tex[k].a, tex[k].b] : [tex[k]]) {
          gl.deleteTexture(x.id);
          gl.deleteFramebuffer(x.fb);
        }
    NX = nx;
    NY = ny;
    tex = {
      h: pair(),
      v: pair(),
      p: pair(),
      c: target(gl.RGBA, gl.RGBA16F),
      d: target(gl.RGBA, gl.RGBA16F),
    };
  };
  const warm = (n) => {
    for (let i = 0; i < n; i++) step(1 / 50);
  };

  let slow = 0,
    seen = 0;
  return {
    goal,
    resize,
    warm,
    draw,
    clear() {
      for (const k of ["h", "v"])
        for (const x of [tex[k].a, tex[k].b]) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, x.fb);
          gl.clearColor(0, 0, 0, 1);
          gl.clear(gl.COLOR_BUFFER_BIT);
        }
    },
    snap() {
      Object.assign(state, goal);
    },
    // The solid rectangle, in CSS pixels from the top left of the screen; null for none.
    obstacle(r) {
      ob = r
        ? [r.left / W, 1 - r.bottom / H, r.right / W, 1 - r.top / H]
        : [2, 2, 3, 3];
    },
    pointer(x, y, dx, dy, hot) {
      mouse = [x / W, 1 - y / H];
      mv = [
        Math.max(-2, Math.min(2, mv[0] + (dx / H) * 9)),
        Math.max(-2, Math.min(2, mv[1] - (dy / H) * 9)),
      ];
      if (hot) heat = Math.min(9, heat + Math.hypot(dx, dy) * 0.16);
      tiltGoal = [x / W - 0.5, 0.5 - y / H];
    },
    // The air pushed out by the door as it opens, 0 to 1.
    gust(k) {
      gust = Math.max(gust, Math.min(1, k));
    },
    leave() {
      mouse = [-1, -1];
    },
    frame(dt) {
      for (const k in state)
        state[k] += (goal[k] - state[k]) * Math.min(1, dt * 2.6);
      for (const i of [0, 1]) tilt[i] += (tiltGoal[i] - tilt[i]) * 0.05;
      step(Math.min(dt, 1 / 40));
      draw();
      // On a slow graphics chip, lower the resolution rather than the fluidity.
      if (++seen > 30) {
        slow += dt > 1 / 38 ? 1 : -0.6;
        if (slow < 0) slow = 0;
        if (slow > 45 && quality) {
          quality--;
          slow = 0;
          seen = 0;
          resize();
        }
      }
    },
  };
}
