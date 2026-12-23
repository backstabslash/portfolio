/* Low-poly penguin, built in code. Vertex: position, face normal, face centre, material. */
const penguinModel = (() => {
  const rng = (s) => () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) | 0;
    return ((s ^ (s >>> 13)) >>> 0) / 4294967296;
  };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    nrm = (a) => {
      const l = Math.hypot(...a) || 1;
      return a.map((v) => v / l);
    };
  function tri(o, a, b, c, m, ref) {
    let n = nrm(cross(sub(b, a), sub(c, a)));
    const g = [0, 1, 2].map((i) => (a[i] + b[i] + c[i]) / 3);
    if (ref && dot(n, sub(g, ref)) < 0) {
      n = n.map((v) => -v);
      [b, c] = [c, b];
    }
    const mat = typeof m === 'function' ? m(g, n) : m;
    for (const p of [a, b, c]) o.push(...p, ...n, ...g, mat);
  }
  /* rings are [y, rx, rz, z offset]; every other ring is turned half a step, which gives the facets */
  function loft(o, rings, N, m, { jit = 0, seed = 1, cap = [0, 0], ref = [0, 1, 0] } = {}) {
    const r = rng(seed);
    const R = rings.map(([y, rx, rz, z = 0], k) =>
      Array.from({ length: N }, (_, i) => {
        const a = ((i + (k % 2) * 0.5) / N) * Math.PI * 2 + Math.PI / 2,
          q = 1 + (r() - 0.5) * jit;
        return [Math.cos(a) * rx * q, y + (r() - 0.5) * jit * 0.35, Math.sin(a) * rz * q + z];
      }),
    );
    for (let k = 0; k < R.length - 1; k++)
      for (let i = 0; i < N; i++) {
        const A = R[k],
          B = R[k + 1],
          j = (i + 1) % N,
          mid = [0, (rings[k][0] + rings[k + 1][0]) / 2, 0];
        if (k % 2) {
          tri(o, A[i], A[j], B[j], m, mid);
          tri(o, A[i], B[j], B[i], m, mid);
        } else {
          tri(o, A[i], A[j], B[i], m, mid);
          tri(o, A[j], B[j], B[i], m, mid);
        }
      }
    const e = (ring, y) => {
      for (let i = 0; i < N; i++)
        tri(
          o,
          ring[i],
          ring[(i + 1) % N],
          [0, y, rings[ring === R[0] ? 0 : R.length - 1][3] || 0],
          m,
          ref,
        );
    };
    e(R[0], cap[0]);
    e(R[R.length - 1], cap[1]);
    return o;
  }
  function hull(o, P, m) {
    const c = [0, 1, 2].map((i) => P.reduce((s, p) => s + p[i], 0) / P.length);
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++)
        for (let k = j + 1; k < P.length; k++) {
          const n = cross(sub(P[j], P[i]), sub(P[k], P[i]));
          let a = 0,
            b = 0;
          for (let l = 0; l < P.length; l++)
            if (l !== i && l !== j && l !== k) {
              const d = dot(n, sub(P[l], P[i]));
              d > 1e-9 ? a++ : b++;
            }
          if (!a || !b) tri(o, P[i], P[j], P[k], m, c);
        }
    return o;
  }
  const boulder = (seed, n, [x, y, z], [rx, ry, rz]) => {
    const r = rng(seed),
      P = [];
    for (let i = 0; i < n; i++) {
      const v = 1 - (2 * (i + 0.5)) / n,
        a = i * 2.39996 + r() * 0.9,
        s = Math.sqrt(1 - v * v),
        q = 0.84 + r() * 0.3;
      P.push([
        x + Math.cos(a) * s * rx * q,
        y + Math.max(-0.82, Math.min(0.86, v)) * ry * q,
        z + Math.sin(a) * s * rz * q,
      ]);
    }
    return P;
  };
  const xf = (o, f) => {
    const q = [];
    for (let i = 0; i < o.length; i += 30) {
      const v = [0, 10, 20].map((k) => f([o[i + k], o[i + k + 1], o[i + k + 2]]));
      let n = nrm(cross(sub(v[1], v[0]), sub(v[2], v[0])));
      const g = [0, 1, 2].map((a) => (v[0][a] + v[1][a] + v[2][a]) / 3),
        w = [o[i + 3], o[i + 4], o[i + 5]],
        e = 1e-3,
        b = f([o[i + 6], o[i + 7], o[i + 8]]),
        d = f([o[i + 6] + w[0] * e, o[i + 7] + w[1] * e, o[i + 8] + w[2] * e]);
      if (dot(n, sub(d, b)) < 0) n = n.map((x) => -x);
      for (const p of v) q.push(...p, ...n, ...g, o[i + 9]);
    }
    return q;
  };
  const cone = (o, x, y, z, r, h, N, m, tx = 0, tz = 0, ph = 0) => {
    for (let i = 0; i < N; i++) {
      const p = (k) => [
        x + Math.cos((k / N) * 6.2832 + ph) * r,
        y,
        z + Math.sin((k / N) * 6.2832 + ph) * r,
      ];
      tri(o, p(i), p(i + 1), [x + tx, y + h, z + tz], m, [x, y, z]);
      tri(o, p(i), p(i + 1), [x, y, z], m, [x, y + h, z]);
    }
  };

  /* few vertices, but normals are averaged, so light rolls over the edges and only the outline stays chunky */
  const soft = (o, hard = 0) => {
    const K = (x, y, z) =>
        Math.round(x * 400) + ',' + Math.round(y * 400) + ',' + Math.round(z * 400),
      A = {};
    for (let i = 0; i < o.length; i += 10) {
      const k = K(o[i], o[i + 1], o[i + 2]),
        a = A[k] || (A[k] = [0, 0, 0]);
      for (let c = 0; c < 3; c++) a[c] += o[i + 3 + c];
    }
    for (let i = 0; i < o.length; i += 10) {
      const n = nrm(A[K(o[i], o[i + 1], o[i + 2])]);
      for (let c = 0; c < 3; c++) {
        o[i + 6 + c] = o[i + c];
        o[i + 3 + c] = n[c] * (1 - hard) + o[i + 3 + c] * hard;
      }
    }
    return o;
  };
  function build() {
    const N = 9,
      body = [],
      head = [],
      P = {};
    let b = [];
    loft(
      b,
      [
        [0.07, 0.36, 0.32],
        [0.24, 0.6, 0.52],
        [0.52, 0.71, 0.62],
        [0.84, 0.64, 0.55],
        [1.14, 0.44, 0.4],
      ],
      N,
      0,
      { cap: [0.02, 1.25], ref: [0, 0.6, 0] },
    );
    body.push(...soft(b));
    b = [];
    loft(
      b,
      [
        [1.0, 0.38, 0.36],
        [1.17, 0.68, 0.58],
        [1.43, 0.85, 0.72],
        [1.72, 0.83, 0.7],
        [1.98, 0.62, 0.52],
        [2.12, 0.32, 0.27],
      ],
      N,
      1,
      { cap: [0.95, 2.17], ref: [0, 1.55, 0] },
    );
    head.push(...soft(b));
    /* beak: wide, blunt, closed */
    b = [];
    {
      const z = 0.6,
        L = [-0.23, 1.44, z],
        R = [0.23, 1.44, z],
        U = [0, 1.6, z + 0.06],
        D = [0, 1.32, z + 0.03],
        T1 = [-0.085, 1.455, 1.0],
        T2 = [0.085, 1.455, 1.0],
        C = [0, 1.45, z - 0.1];
      for (const t of [
        [L, U, T1],
        [U, T2, T1],
        [U, R, T2],
        [L, T1, D],
        [T1, T2, D],
        [T2, R, D],
      ])
        tri(b, ...t, 4, C);
    }
    head.push(...soft(b, 0.25));
    for (const s of [-1, 1]) {
      let f = [];
      loft(
        f,
        [
          [0.02, 0.09, 0.09],
          [-0.2, 0.17, 0.11],
          [-0.46, 0.17, 0.1],
          [-0.68, 0.08, 0.06],
        ],
        6,
        2,
        { cap: [0.08, -0.74], ref: [0, -0.3, 0] },
      );
      body.push(
        ...soft(
          xf(f, ([x, y, z]) => {
            const a = s * 0.72;
            return [
              s * 0.5 + x * Math.cos(a) - y * Math.sin(a),
              1.0 + x * Math.sin(a) + y * Math.cos(a),
              z + 0.04,
            ];
          }),
        ),
      );
      f = [];
      loft(
        f,
        [
          [0, 0.17, 0.23],
          [0.07, 0.18, 0.24],
          [0.14, 0.09, 0.12],
        ],
        7,
        3,
        { cap: [0, 0.16], ref: [0, 0.07, 0] },
      );
      body.push(...soft(xf(f, ([x, y, z]) => [s * 0.29 + x + z * 0.22 * s, y, z + 0.34])));
    }
    P.body = body;
    P.head = head;
    return P;
  }
  function rocks() {
    const R = (seed, n, c, q) => soft(hull([], boulder(seed, n, c, q), 6), 0.3);
    const S = [
        R(11, 15, [0, 0.2, 0], [0.42, 0.25, 0.37]),
        R(29, 12, [0.04, 0.55, 0.02], [0.31, 0.18, 0.28]),
        R(43, 11, [-0.03, 0.81, 0.01], [0.22, 0.13, 0.2]),
      ],
      TOP = [
        [0, 0.4, 0, 1],
        [0.04, 0.7, 0.02, 0.9],
        [-0.03, 0.91, 0.01, 0.8],
      ];
    const o = [];
    cone(o, 0, -0.04, 0, 0.022, 0.2, 5, 7, 0.015, 0);
    const leaf = (s, l, u, w) => {
      const b = [0.012, 0.12, 0],
        m = (t) => [0.012 + s * l * t, 0.12 + u * Math.sin(t * 1.9), 0.05 * Math.sin(t * 3.1)],
        a = m(0.45),
        t = m(1),
        e = m(0.8);
      const up = (p, k) => [p[0] - s * w * 0.35 * k, p[1] + w * k, p[2] - 0.03 * k],
        dn = (p, k) => [p[0] + s * w * 0.35 * k, p[1] - w * k * 0.8, p[2] + 0.04 * k];
      const q = [];
      const c = [a[0], a[1] - 0.4, -1];
      tri(q, b, up(a, 1), dn(a, 1), 7, c);
      tri(q, up(a, 1), dn(a, 1), up(e, 0.72), 7, c);
      tri(q, dn(a, 1), up(e, 0.72), dn(e, 0.72), 7, c);
      tri(q, up(e, 0.72), dn(e, 0.72), t, 7, c);
      o.push(...soft(q));
    };
    leaf(-1, 0.29, 0.15, 0.085);
    leaf(1, 0.24, 0.19, 0.075);
    return { S, G: { sprout: o }, TOP };
  }
  return { build, rocks };
})();
