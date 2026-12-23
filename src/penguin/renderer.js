/* Two passes: the mesh into a texture of height, tone and material, then the line drawing from that texture. */
function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;
  const sh = (t, s) => {
    const x = gl.createShader(t);
    gl.shaderSource(x, s);
    gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x));
    return x;
  };
  const prog = (f) => {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name;
      u[n] = gl.getUniformLocation(p, n);
    }
    return { p, u };
  };
  const ln = prog(FS_LINES);
  const sc = (() => {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS_M));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS_M));
    gl.linkProgram(p);
    const u = {};
    for (const n of ['uM', 'uPan', 'uZoom', 'uAsp', 'uBlink', 'uThird', 'uYaw'])
      u[n] = gl.getUniformLocation(p, n);
    return { p, u, a: ['p', 'n', 'g', 'm'].map((n) => gl.getAttribLocation(p, n)) };
  })();
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const up = (d) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
    [3, 3, 3, 1].forEach((n, i) => {
      if (sc.a[i] < 0) return;
      gl.enableVertexAttribArray(sc.a[i]);
      gl.vertexAttribPointer(sc.a[i], n, gl.FLOAT, false, 40, [0, 12, 24, 36][i]);
    });
    return { v, n: d.length / 10 };
  };
  const P = ((m) => ({ body: up(m.body), head: up(m.head) }))(penguinModel.build()),
    RK = penguinModel.rocks(),
    ST = RK.S.map(up),
    GR = {};
  for (const k in RK.G) GR[k] = up(RK.G[k]);
  const mul = (a, b) => {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++)
        for (let r = 0; r < 4; r++)
          for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
      return o;
    },
    tr = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]),
    sc3 = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]),
    rx = (a) => {
      const c = Math.cos(a),
        s = Math.sin(a);
      return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
    },
    ry = (a) => {
      const c = Math.cos(a),
        s = Math.sin(a);
      return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
    },
    rz = (a) => {
      const c = Math.cos(a),
        s = Math.sin(a);
      return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    },
    M = (...a) => a.reduce(mul);
  const hf =
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  const target = () => {
    const t = gl.createTexture(),
      f = gl.createFramebuffer();
    return { t, f, w: 0 };
  };
  const T = [target(), target()];
  const size = (t, w, h) => {
    if (t.w === w && t.h === h) return;
    t.w = w;
    t.h = h;
    gl.bindTexture(gl.TEXTURE_2D, t.t);
    hf
      ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
      : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0);
  };
  const set = (u, o) => {
    for (const k in o) {
      const v = o[k],
        l = u[k];
      if (l === undefined) continue;
      Array.isArray(v) ? gl['uniform' + v.length + 'f'](l, ...v) : gl.uniform1f(l, v);
    }
  };
  return {
    gl,
    scene(i, w, h, o) {
      const t = T[i];
      size(t, w, h);
      if (!t.d) t.d = gl.createRenderbuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
      if (t.dw !== w || t.dh !== h) {
        t.dw = w;
        t.dh = h;
        gl.bindRenderbuffer(gl.RENDERBUFFER, t.d);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, t.d);
      }
      gl.viewport(0, 0, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(sc.p);
      gl.uniform2f(sc.u.uPan, ...o.uPan);
      gl.uniform1f(sc.u.uZoom, o.uZoom);
      gl.uniform1f(sc.u.uAsp, w / h);
      gl.uniform1f(sc.u.uBlink, o.uBlink);
      gl.uniform1f(sc.u.uThird, o.uThird);
      gl.uniform1f(sc.u.uYaw, o.uFlip > 0.5 ? -o.uYaw : o.uYaw);
      const draw = (b, m) => {
        if (!b.n) return;
        gl.bindVertexArray(b.v);
        gl.uniformMatrix4fv(sc.u.uM, false, m);
        gl.drawArrays(gl.TRIANGLES, 0, b.n);
      };
      for (let k = 0; k <= (o.uTwin > 0.5 ? 1 : 0); k++) {
        const B = M(tr(k * o.uGap, 0, -k * 1.5), tr(0, 0, 0)),
          Hd = M(B, tr(0, 1.1, 0), rz(-o.uTilt), rx(o.uPitch), ry(o.uYaw), tr(0, -1.1, 0));
        draw(
          P.body,
          M(B, sc3(1 + 0.006 * Math.sin(o.uT * 1.3), 1, 1 + 0.006 * Math.sin(o.uT * 1.3))),
        );
        draw(P.head, o.uFlip > 0.5 ? M(Hd, tr(0, 1.57, 0), rz(Math.PI), tr(0, -1.57, 0)) : Hd);
        const Rk = M(Hd, tr(0, 2.09 + o.uLift, 0), rz(0.05 - o.uSlip));
        for (let q = 0; q < o.uStones; q++) draw(ST[q], Rk);
        const tp = RK.TOP[o.uStones - 1],
          f = tp[3];
        draw(GR.sprout, M(Rk, tr(tp[0], tp[1], tp[2]), sc3(f * 0.72, f * 0.72, f * 0.72)));
      }
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(quad);
    },
    lines(o, same) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(ln.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, T[0].t);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, T[same ? 0 : 1].t);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(ln.u.uA, 0);
      gl.uniform1i(ln.u.uB, 1);
      set(ln.u, { uRes: [canvas.width, canvas.height], ...o });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
