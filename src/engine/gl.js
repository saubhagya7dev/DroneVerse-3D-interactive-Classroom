  // src/gl.js
  var Node = class {
    constructor(name = "", geo = null, mat2 = null) {
      this.name = name;
      this.children = [];
      this.parent = null;
      this.pos = [0, 0, 0];
      this.rot = [0, 0, 0];
      this.scl = [1, 1, 1];
      this.off = [0, 0, 0];
      this.roff = [0, 0, 0];
      this.q = null;
      this.visible = true;
      this.geo = geo;
      this.mat = mat2;
      this.local = m4.ident();
      this.world = m4.ident();
      this.fade = 1;
      this.hl = null;
      this.pickId = 0;
      this.clip = false;
      this.cast = true;
      this.recv = true;
      this.order = 0;
      this.ud = {};
    }
    add(...cs) {
      for (const c of cs) {
        if (!c) continue;
        c.parent = this;
        this.children.push(c);
      }
      return this;
    }
    remove(c) {
      const i = this.children.indexOf(c);
      if (i >= 0) {
        this.children.splice(i, 1);
        c.parent = null;
      }
    }
    at(x, y, z) {
      this.pos = [x, y, z];
      return this;
    }
    rx(a) {
      this.rot[0] = a;
      return this;
    }
    ry(a) {
      this.rot[1] = a;
      return this;
    }
    rz(a) {
      this.rot[2] = a;
      return this;
    }
    update(pw) {
      let q = quat.fromEuler(this.rot[0] + this.roff[0], this.rot[1] + this.roff[1], this.rot[2] + this.roff[2]);
      if (this.q) q = quat.mul(this.q, q);
      m4.compose(this.local, [this.pos[0] + this.off[0], this.pos[1] + this.off[1], this.pos[2] + this.off[2]], q, this.scl);
      if (pw) m4.mul(this.world, pw, this.local);
      else this.world.set(this.local);
      for (const c of this.children) c.update(this.world);
    }
    traverse(fn) {
      if (fn(this) === false) return;
      for (const c of this.children) c.traverse(fn);
    }
    wp(p = [0, 0, 0]) {
      return m4.point(this.world, p);
    }
    find(name) {
      let r = null;
      this.traverse((n) => {
        if (!r && n.name === name) r = n;
      });
      return r;
    }
  };
  function mat(o = {}) {
    return Object.assign({ color: [0.8, 0.8, 0.8], metal: 0, rough: 0.5, opacity: 1, emis: [0, 0, 0], clear: 0, env: 1, map: null, mr: null, bump: null, bumpS: 0.02, side: false, unlit: false, decal: false, transparent: false, depthWrite: true, cut: [0.42, 0.09, 0.05] }, o);
  }
  var VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU;
uniform mat4 uM, uVP, uSM; uniform mat3 uNM;
out vec3 vW; out vec3 vN; out vec2 vU; out vec4 vS;
void main(){ vec4 w=uM*vec4(aP,1.); vW=w.xyz; vN=uNM*aN; vU=aU; vS=uSM*w; gl_Position=uVP*w; }`;
  var FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vW; in vec3 vN; in vec2 vU; in vec4 vS;
uniform vec3 uCam, uColor, uEmis, uHL, uSunDir, uSunCol, uCut;
uniform float uMetal, uRough, uOpac, uClear, uEnvI, uBumpS, uExpo, uShTex;
uniform int uF; uniform vec4 uClip;
uniform sampler2D uMap, uMR, uBump; uniform sampler2DShadow uSh;
out vec4 frag;
const float PI=3.14159265;
float capL(vec3 r, vec3 d, float a0, float tr){ float s=dot(r,d); float e0=cos(min(a0+tr,3.1)); float e1=cos(max(a0-tr,0.)); return smoothstep(e0,e1,s)*(a0*a0)/(a0*a0+tr*tr*0.9); }
vec3 env(vec3 r, float ro){
  float y=r.y; float tr=ro*ro*1.5+0.02;
  vec3 c=mix(vec3(0.42,0.41,0.40), vec3(0.86,0.87,0.89), smoothstep(-0.35,0.25,y));
  c=mix(c, vec3(0.97,0.98,1.0), smoothstep(0.25,0.95,y)*0.7);
  c += capL(r, normalize(vec3(-0.25,0.92,0.30)), 0.42, tr)*2.6;
  c += capL(r, normalize(vec3(0.85,0.35,-0.40)), 0.30, tr)*1.5;
  c += capL(r, normalize(vec3(-0.80,0.25,-0.55)), 0.22, tr)*1.1;
  c += capL(r, normalize(vec3(0.2,0.15,0.98)), 0.26, tr)*0.9;
  c *= 1.0-0.45*smoothstep(-0.05,-0.35,y)*(1.0-ro*0.6);
  return c;
}
vec3 irr(vec3 n){ return mix(vec3(0.46,0.45,0.44), vec3(0.92,0.93,0.95), n.y*0.5+0.5) + 0.25*max(dot(n,normalize(vec3(-0.25,0.92,0.3))),0.); }
vec2 brdf(float ro, float nv){ const vec4 c0=vec4(-1.,-0.0275,-0.572,0.022); const vec4 c1=vec4(1.,0.0425,1.04,-0.04); vec4 r=ro*c0+c1; float a=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y; return vec2(-1.04,1.04)*a+r.zw; }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.); }
vec3 outc(vec3 c){ return pow(aces(c*uExpo), vec3(1./2.2)); }
vec3 perturb(vec3 p, vec3 n, float h){ vec3 dx=dFdx(p), dy=dFdy(p); vec3 r1=cross(dy,n), r2=cross(n,dx); float det=dot(dx,r1); float hx=dFdx(h), hy=dFdy(h); vec3 g=sign(det)*(hx*r1+hy*r2); return normalize(abs(det)*n-g); }
float shadow(){ vec3 p=vS.xyz/vS.w*0.5+0.5; if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.) return 1.; float s=0.; for(int x=0;x<4;x++) for(int y=0;y<4;y++) s+=texture(uSh, vec3(p.xy+(vec2(float(x),float(y))-1.5)*uShTex*1.2, p.z-0.0009)); return s/16.; }
void main(){
  bool clip=(uF&16)!=0;
  if(clip && dot(vec4(vW,1.),uClip)>0.) discard;
  vec3 n=normalize(vN);
  if(!gl_FrontFacing){ if(clip){ frag=vec4(outc(uCut*1.4),1.); return; } n=-n; }
  vec4 base=vec4(uColor,uOpac);
  if((uF&1)!=0){ vec4 t=texture(uMap,vU); base.rgb*=pow(t.rgb,vec3(2.2)); base.a*=t.a; }
  if(base.a<0.004) discard;
  float ro=uRough, me=uMetal;
  if((uF&2)!=0){ vec4 m=texture(uMR,vU); ro*=m.g; me*=m.b; }
  ro=clamp(ro,0.03,1.);
  if((uF&4)!=0) n=perturb(vW,n,texture(uBump,vU).r*uBumpS);
  if((uF&32)!=0){ frag=vec4(outc(base.rgb+uEmis+uHL),base.a); return; }
  vec3 v=normalize(uCam-vW); float nv=max(dot(n,v),1e-4);
  vec3 f0=mix(vec3(0.04),base.rgb,me); vec3 dif=base.rgb*(1.-me);
  vec3 r=reflect(-v,n); vec2 ab=brdf(ro,nv);
  vec3 col=(dif*irr(n)*0.85 + env(r,ro)*(f0*ab.x+ab.y))*uEnvI;
  float sh=((uF&8)!=0)?shadow():1.;
  vec3 l=uSunDir; vec3 h=normalize(l+v); float nl=max(dot(n,l),0.), nh=max(dot(n,h),0.), vh=max(dot(v,h),0.);
  float a=ro*ro, a2=a*a; float d=nh*nh*(a2-1.)+1.; float D=a2/(PI*d*d);
  float k=(ro+1.)*(ro+1.)/8.; float Gv=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k));
  vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
  col += (dif/PI*(1.-F) + D*Gv*F/(4.*nl*nv+1e-4))*uSunCol*nl*sh;
  col *= mix(0.55,1.,sh)*0.35+0.65;
  if(uClear>0.){ float fc=0.04+0.96*pow(1.-nv,5.); col=col*(1.-uClear*fc)+env(r,0.06)*fc*uClear*uEnvI; }
  col+=uEmis+uHL;
  frag=vec4(outc(col),base.a);
}`;
  var VS_D = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uM, uVP; void main(){ gl_Position=uVP*uM*vec4(aP,1.); }`;
  var FS_D = `#version 300 es
precision mediump float; out vec4 f; void main(){ f=vec4(1.); }`;
  var FS_P = `#version 300 es
precision highp float; uniform vec4 uId; uniform int uF; uniform vec4 uClip; in vec3 vW; out vec4 f; void main(){ if((uF&16)!=0 && dot(vec4(vW,1.),uClip)>0.) discard; f=uId; }`;
  var VS_P = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uM, uVP; out vec3 vW; void main(){ vec4 w=uM*vec4(aP,1.); vW=w.xyz; gl_Position=uVP*w; }`;
  var Renderer = class {
    constructor(canvas2) {
      this.canvas = canvas2;
      const gl = canvas2.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
      if (!gl) throw new Error("WebGL2 not available");
      this.gl = gl;
      this.aniso = gl.getExtension("EXT_texture_filter_anisotropic");
      this.prog = this.mk(VS, FS);
      this.progD = this.mk(VS_D, FS_D);
      this.progP = this.mk(VS_P, FS_P);
      this.shadowSize = 1024;
      this.shadowOn = false;
      this.initShadow();
      this.pickFB = null;
      this.pickW = 0;
      this.pickH = 0;
      this.sunDir = v3.norm([-0.35, 1, 0.45]);
      this.sunCol = [2.2, 2.15, 2.05];
      this.expo = 1;
      this.envI = 1;
      this.shadowBox = { c: [0, 0, 0], r: 700 };
      this.clip = null;
      this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      this.stats = { draws: 0 };
      this.white = this.texFromData(new Uint8Array([255, 255, 255, 255]), 1, 1);
      this.nm = new Float32Array(9);
      this.vp = m4.ident();
      this.view = m4.ident();
      this.proj = m4.ident();
      this.sm = m4.ident();
    }
    mk(vs, fs) {
      const gl = this.gl;
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const sh = gl.createShader(t);
        gl.shaderSource(sh, s);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
        gl.attachShader(p, sh);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const info = gl.getActiveUniform(p, i);
        u[info.name] = gl.getUniformLocation(p, info.name);
      }
      return { p, u };
    }
    initShadow() {
      const gl = this.gl;
      const s = this.shadowSize;
      this.shTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.shTex);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, s, s);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.shFB = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shFB);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    texFromData(data, w, h2) {
      const gl = this.gl;
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h2, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      return t;
    }
    tex(canvas2, opt = {}) {
      return { canvas: canvas2, repeat: opt.repeat ?? true, gl: null, dirty: true, mip: opt.mip ?? true };
    }
    bindTex(unit, t) {
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE0 + unit);
      if (!t) {
        gl.bindTexture(gl.TEXTURE_2D, this.white);
        return;
      }
      if (!t.gl || t.dirty) {
        if (!t.gl) t.gl = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t.gl);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.canvas);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        const wrap = t.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (t.mip) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        t.dirty = false;
      } else gl.bindTexture(gl.TEXTURE_2D, t.gl);
    }
    upload(geo) {
      const gl = this.gl;
      if (geo._gpu && !geo._dirty) return geo._gpu;
      let g = geo._gpu;
      if (!g) {
        g = { vao: gl.createVertexArray(), b: [gl.createBuffer(), gl.createBuffer(), gl.createBuffer(), gl.createBuffer()] };
      }
      gl.bindVertexArray(g.vao);
      const usage = geo.dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW;
      const arrs = [new Float32Array(geo.p), new Float32Array(geo.n), new Float32Array(geo.uv)];
      for (let k = 0; k < 3; k++) {
        gl.bindBuffer(gl.ARRAY_BUFFER, g.b[k]);
        gl.bufferData(gl.ARRAY_BUFFER, arrs[k], usage);
        gl.enableVertexAttribArray(k);
        gl.vertexAttribPointer(k, k === 2 ? 2 : 3, gl.FLOAT, false, 0, 0);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.b[3]);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(geo.i), usage);
      gl.bindVertexArray(null);
      g.count = geo.i.length;
      geo._gpu = g;
      geo._dirty = false;
      if (!geo.dynamic) {
      }
      return g;
    }
    resize() {
      const c = this.canvas;
      const w = Math.floor(c.clientWidth * this.pixelRatio), h2 = Math.floor(c.clientHeight * this.pixelRatio);
      if (c.width !== w || c.height !== h2) {
        c.width = w;
        c.height = h2;
      }
      return [w, h2];
    }
    collect(root) {
      const items = [];
      const walk = (n, fade, hl, pid, clip) => {
        if (!n.visible) return;
        const f = fade * n.fade;
        if (f < 3e-3) return;
        const h2 = n.hl || hl;
        const p = n.pickId || pid;
        const c = n.clip || clip;
        if (n.geo && n.mat) items.push({ n, f, h: h2, p, c });
        for (const ch of n.children) walk(ch, f, h2, p, c);
      };
      walk(root, 1, null, 0, false);
      return items;
    }
    setCam(cam2, aspect) {
      m4.perspective(this.proj, cam2.fov, aspect, cam2.near, cam2.far);
      m4.lookAt(this.view, cam2.eye, cam2.target, cam2.up || [0, 1, 0]);
      m4.mul(this.vp, this.proj, this.view);
    }
    render(root, cam2, opt = {}) {
      const gl = this.gl;
      let [w, h2] = this.resize();
      if (!opt.noUpdate) root.update(null);
      const vp = opt.viewport;
      this.setCam(cam2, vp ? vp[2] / vp[3] : w / h2);
      const items = this.collect(root);
      if (!vp) this.lastItems = items;
      const sb = this.shadowBox;
      const L = this.sunDir;
      const lv = m4.ident(), lp = m4.ident();
      m4.lookAt(lv, v3.add(sb.c, v3.scale(L, sb.r * 2)), sb.c, Math.abs(L[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0]);
      m4.ortho(lp, -sb.r, sb.r, -sb.r, sb.r, 1, sb.r * 4);
      const lvp = m4.ident();
      m4.mul(lvp, lp, lv);
      const bias = m4.ident();
      m4.mul(this.sm, bias, lvp);
      if (this.shadowOn && !opt.noShadow) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.shFB);
        gl.viewport(0, 0, this.shadowSize, this.shadowSize);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.colorMask(false, false, false, false);
        gl.disable(gl.CULL_FACE);
        gl.useProgram(this.progD.p);
        gl.uniformMatrix4fv(this.progD.u.uVP, false, lvp);
        for (const it of items) {
          if (!it.n.cast || it.f < 0.6 || it.n.mat.opacity < 0.5 || it.n.mat.unlit || it.n.mat.decal) continue;
          const g = this.upload(it.n.geo);
          gl.uniformMatrix4fv(this.progD.u.uM, false, it.n.world);
          gl.bindVertexArray(g.vao);
          gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_INT, 0);
        }
        gl.colorMask(true, true, true, true);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (vp) {
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(vp[0], vp[1], vp[2], vp[3]);
        gl.viewport(vp[0], vp[1], vp[2], vp[3]);
        const c = opt.clear || [0, 0, 0, 0];
        gl.clearColor(c[0], c[1], c[2], c[3]);
      } else {
        gl.viewport(0, 0, w, h2);
        gl.clearColor(0, 0, 0, 0);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      const P = this.prog;
      gl.useProgram(P.p);
      const u = P.u;
      gl.uniformMatrix4fv(u.uVP, false, this.vp);
      gl.uniformMatrix4fv(u.uSM, false, this.sm);
      gl.uniform3fv(u.uCam, cam2.eye);
      gl.uniform3fv(u.uSunDir, L);
      gl.uniform3fv(u.uSunCol, this.sunCol);
      gl.uniform1f(u.uExpo, this.expo);
      gl.uniform1f(u.uShTex, 1 / this.shadowSize);
      gl.uniform1i(u.uMap, 0);
      gl.uniform1i(u.uMR, 1);
      gl.uniform1i(u.uBump, 2);
      gl.uniform1i(u.uSh, 3);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.shTex);
      gl.uniform4fv(u.uClip, this.clip || [0, 0, 0, -1]);
      const opaque = [], trans = [];
      for (const it of items) {
        const m = it.n.mat;
        const op = m.opacity * it.f;
        it.op = op;
        if (op < 0.995 || m.transparent || m.decal) trans.push(it);
        else opaque.push(it);
      }
      opaque.sort((a, b) => (a.n.mat._id || 0) - (b.n.mat._id || 0));
      const ce = cam2.eye;
      for (const it of trans) {
        const wpos = [it.n.world[12], it.n.world[13], it.n.world[14]];
        it.d = v3.dist(wpos, ce) - (it.n.order || 0) * 1e3;
      }
      trans.sort((a, b) => b.d - a.d);
      this.stats.draws = 0;
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      for (const it of opaque) this.draw(it);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const it of trans) {
        gl.depthMask(it.n.mat.depthWrite && it.op > 0.9 && !it.n.mat.decal);
        this.draw(it);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      if (vp) {
        gl.disable(gl.SCISSOR_TEST);
      } else {
        this.vpMain = this.vp.slice();
      }
    }
    draw(it) {
      const gl = this.gl;
      const u = this.prog.u;
      const n = it.n;
      const m = n.mat;
      const g = this.upload(n.geo);
      gl.uniformMatrix4fv(u.uM, false, n.world);
      m4.normal3(this.nm, n.world);
      gl.uniformMatrix3fv(u.uNM, false, this.nm);
      gl.uniform3fv(u.uColor, m.color);
      gl.uniform1f(u.uMetal, m.metal);
      gl.uniform1f(u.uRough, m.rough);
      gl.uniform1f(u.uOpac, it.op);
      gl.uniform1f(u.uClear, m.clear);
      gl.uniform1f(u.uEnvI, m.env * this.envI);
      gl.uniform3fv(u.uEmis, m.emis);
      gl.uniform3fv(u.uHL, it.h || [0, 0, 0]);
      gl.uniform3fv(u.uCut, m.cut);
      let f = 0;
      if (m.map) {
        f |= 1;
        this.bindTex(0, m.map);
      }
      if (m.mr) {
        f |= 2;
        this.bindTex(1, m.mr);
      }
      if (m.bump) {
        f |= 4;
        this.bindTex(2, m.bump);
        gl.uniform1f(u.uBumpS, m.bumpS);
      }
      if (n.recv && this.shadowOn) f |= 8;
      if (it.c && this.clip) f |= 16;
      if (m.unlit) f |= 32;
      gl.uniform1i(u.uF, f);
      if (m.side || it.c && this.clip) gl.disable(gl.CULL_FACE);
      else {
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
      }
      if (m.decal) {
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(-2, -4);
      } else gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindVertexArray(g.vao);
      gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_INT, 0);
      this.stats.draws++;
    }
    // ID picking: renders item pickIds into offscreen buffer at scale s. Returns buffer.
    renderPick(scale = 0.5) {
      const gl = this.gl;
      const w = Math.max(1, Math.floor(this.canvas.width * scale)), h2 = Math.max(1, Math.floor(this.canvas.height * scale));
      if (!this.pickFB || this.pickW !== w || this.pickH !== h2) {
        if (this.pickFB) {
          gl.deleteFramebuffer(this.pickFB);
          gl.deleteTexture(this.pickTex);
          gl.deleteRenderbuffer(this.pickRB);
        }
        this.pickFB = gl.createFramebuffer();
        this.pickTex = gl.createTexture();
        this.pickRB = gl.createRenderbuffer();
        gl.bindTexture(gl.TEXTURE_2D, this.pickTex);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h2);
        gl.bindRenderbuffer(gl.RENDERBUFFER, this.pickRB);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h2);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.pickFB);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.pickTex, 0);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.pickRB);
        this.pickW = w;
        this.pickH = h2;
        this.pickBuf = new Uint8Array(w * h2 * 4);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.pickFB);
      gl.viewport(0, 0, w, h2);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      const P = this.progP;
      gl.useProgram(P.p);
      gl.uniformMatrix4fv(P.u.uVP, false, this.vpMain || this.vp);
      gl.uniform4fv(P.u.uClip, this.clip || [0, 0, 0, -1]);
      for (const it of this.lastItems || []) {
        if (it.op === void 0) continue;
        if (it.op < 0.25 || it.n.mat.decal || it.n.ud.nopick) continue;
        const id = it.p || 0;
        gl.uniform4f(P.u.uId, (id & 255) / 255, (id >> 8 & 255) / 255, (id >> 16 & 255) / 255, 1);
        gl.uniform1i(P.u.uF, it.c && this.clip ? 16 : 0);
        const g = this.upload(it.n.geo);
        gl.uniformMatrix4fv(P.u.uM, false, it.n.world);
        gl.bindVertexArray(g.vao);
        gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_INT, 0);
      }
      gl.readPixels(0, 0, w, h2, gl.RGBA, gl.UNSIGNED_BYTE, this.pickBuf);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.pickScale = scale;
      return this.pickBuf;
    }
    pickAt(cssX, cssY) {
      if (!this.pickBuf) return 0;
      const s = this.pickScale * this.pixelRatio;
      const x = Math.floor(cssX * s), y = this.pickH - 1 - Math.floor(cssY * s);
      if (x < 0 || y < 0 || x >= this.pickW || y >= this.pickH) return 0;
      const i = (y * this.pickW + x) * 4;
      const b = this.pickBuf;
      return b[i] | b[i + 1] << 8 | b[i + 2] << 16;
    }
    project(p, cssW, cssH) {
      const m = this.vpMain || this.vp;
      const x = p[0], y = p[1], z = p[2];
      const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
      const cx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / cw, cy = (m[1] * x + m[5] * y + m[9] * z + m[13]) / cw;
      return { x: (cx * 0.5 + 0.5) * cssW, y: (1 - (cy * 0.5 + 0.5)) * cssH, behind: cw <= 0, z: cw };
    }
    ray(cssX, cssY, cssW, cssH) {
      const inv = m4.ident();
      m4.invert(inv, this.vpMain || this.vp);
      const nx = cssX / cssW * 2 - 1, ny = 1 - cssY / cssH * 2;
      const a = m4.point(inv, [nx, ny, -1]), b = m4.point(inv, [nx, ny, 1]);
      return { o: a, d: v3.norm(v3.sub(b, a)) };
    }
  };
  var matId = 1;
  function M(o) {
    const m = mat(o);
    m._id = matId++;
    return m;
  }

