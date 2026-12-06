(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SheetLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var G = 9.80665;
  // vars: [symbol, meaning, unit]; calc: result symbol + function of the inputs in the same order as vars (result excluded)
  var F = [
    { id: 'v-uat', topic: 'kinematics', name: 'Final speed, constant acceleration', formula: 'v = u + a t', out: ['v', 'final speed', 'm/s'], ins: [['u', 'initial speed', 'm/s'], ['a', 'acceleration', 'm/s²'], ['t', 'time', 's']], fn: function (u, a, t) { return u + a * t; } },
    { id: 's-ut', topic: 'kinematics', name: 'Displacement, constant acceleration', formula: 's = u t + ½ a t²', out: ['s', 'displacement', 'm'], ins: [['u', 'initial speed', 'm/s'], ['t', 'time', 's'], ['a', 'acceleration', 'm/s²']], fn: function (u, t, a) { return u * t + 0.5 * a * t * t; } },
    { id: 'v2', topic: 'kinematics', name: 'Speed from displacement', formula: 'v² = u² + 2 a s', out: ['v²', 'final speed squared', 'm²/s²'], ins: [['u', 'initial speed', 'm/s'], ['a', 'acceleration', 'm/s²'], ['s', 'displacement', 'm']], fn: function (u, a, s) { return u * u + 2 * a * s; } },
    { id: 'F-ma', topic: 'dynamics', name: "Newton's second law", formula: 'F = m a', out: ['F', 'resultant force', 'N'], ins: [['m', 'mass', 'kg'], ['a', 'acceleration', 'm/s²']], fn: function (m, a) { return m * a; } },
    { id: 'W-mg', topic: 'dynamics', name: 'Weight', formula: 'W = m g', out: ['W', 'weight', 'N'], ins: [['m', 'mass', 'kg'], ['g', 'gravitational field strength', 'N/kg']], fn: function (m, g) { return m * g; } },
    { id: 'p-mv', topic: 'dynamics', name: 'Momentum', formula: 'p = m v', out: ['p', 'momentum', 'kg·m/s'], ins: [['m', 'mass', 'kg'], ['v', 'velocity', 'm/s']], fn: function (m, v) { return m * v; } },
    { id: 'imp', topic: 'dynamics', name: 'Impulse', formula: 'F Δt = Δp', out: ['Δp', 'change of momentum', 'kg·m/s'], ins: [['F', 'force', 'N'], ['Δt', 'time interval', 's']], fn: function (F, dt) { return F * dt; } },
    { id: 'W-Fd', topic: 'energy', name: 'Work done', formula: 'W = F d cos θ', out: ['W', 'work', 'J'], ins: [['F', 'force', 'N'], ['d', 'displacement', 'm'], ['θ', 'angle between force and displacement', '°']], fn: function (F, d, th) { return F * d * Math.cos(th * Math.PI / 180); } },
    { id: 'KE', topic: 'energy', name: 'Kinetic energy', formula: 'KE = ½ m v²', out: ['KE', 'kinetic energy', 'J'], ins: [['m', 'mass', 'kg'], ['v', 'speed', 'm/s']], fn: function (m, v) { return 0.5 * m * v * v; } },
    { id: 'GPE', topic: 'energy', name: 'Gravitational potential energy', formula: 'GPE = m g h', out: ['GPE', 'potential energy', 'J'], ins: [['m', 'mass', 'kg'], ['g', 'gravitational field strength', 'N/kg'], ['h', 'height', 'm']], fn: function (m, g, h) { return m * g * h; } },
    { id: 'P-Wt', topic: 'energy', name: 'Power', formula: 'P = W / t', out: ['P', 'power', 'W'], ins: [['W', 'work or energy', 'J'], ['t', 'time', 's']], fn: function (W, t) { return W / t; } },
    { id: 'P-Fv', topic: 'energy', name: 'Power from force and speed', formula: 'P = F v', out: ['P', 'power', 'W'], ins: [['F', 'force', 'N'], ['v', 'speed', 'm/s']], fn: function (F, v) { return F * v; } },
    { id: 'ac', topic: 'circular', name: 'Centripetal acceleration', formula: 'a = v² / r', out: ['a', 'centripetal acceleration', 'm/s²'], ins: [['v', 'speed', 'm/s'], ['r', 'radius', 'm']], fn: function (v, r) { return v * v / r; } },
    { id: 'Fc', topic: 'circular', name: 'Centripetal force', formula: 'F = m v² / r', out: ['F', 'centripetal force', 'N'], ins: [['m', 'mass', 'kg'], ['v', 'speed', 'm/s'], ['r', 'radius', 'm']], fn: function (m, v, r) { return m * v * v / r; } },
    { id: 'grav', topic: 'gravitation', name: "Newton's law of gravitation", formula: 'F = G m₁ m₂ / r²', out: ['F', 'gravitational force', 'N'], ins: [['m₁', 'first mass', 'kg'], ['m₂', 'second mass', 'kg'], ['r', 'distance between centres', 'm']], fn: function (a, b, r) { return 6.6743e-11 * a * b / (r * r); } },
    { id: 'Q-mcT', topic: 'heat', name: 'Heat to change temperature', formula: 'Q = m c ΔT', out: ['Q', 'heat energy', 'J'], ins: [['m', 'mass', 'kg'], ['c', 'specific heat capacity', 'J/(kg·K)'], ['ΔT', 'temperature change', 'K']], fn: function (m, c, dT) { return m * c * dT; } },
    { id: 'Q-mL', topic: 'heat', name: 'Heat for a change of state', formula: 'Q = m L', out: ['Q', 'heat energy', 'J'], ins: [['m', 'mass', 'kg'], ['L', 'latent heat', 'J/kg']], fn: function (m, L) { return m * L; } },
    { id: 'gas', topic: 'heat', name: 'Ideal gas law', formula: 'P V = n R T', out: ['P', 'pressure', 'Pa'], ins: [['n', 'amount of gas', 'mol'], ['T', 'temperature', 'K'], ['V', 'volume', 'm³']], fn: function (n, T, V) { return n * 8.314462618 * T / V; } },
    { id: 'P-rho', topic: 'fluids', name: 'Pressure at depth', formula: 'P = ρ g h', out: ['P', 'pressure', 'Pa'], ins: [['ρ', 'density', 'kg/m³'], ['g', 'gravitational field strength', 'N/kg'], ['h', 'depth', 'm']], fn: function (r, g, h) { return r * g * h; } },
    { id: 'P-FA', topic: 'fluids', name: 'Pressure', formula: 'P = F / A', out: ['P', 'pressure', 'Pa'], ins: [['F', 'force', 'N'], ['A', 'area', 'm²']], fn: function (F, A) { return F / A; } },
    { id: 'Ohm', topic: 'electricity', name: "Ohm's law", formula: 'V = I R', out: ['V', 'potential difference', 'V'], ins: [['I', 'current', 'A'], ['R', 'resistance', 'Ω']], fn: function (I, R) { return I * R; } },
    { id: 'Pe', topic: 'electricity', name: 'Electric power', formula: 'P = V I', out: ['P', 'power', 'W'], ins: [['V', 'potential difference', 'V'], ['I', 'current', 'A']], fn: function (V, I) { return V * I; } },
    { id: 'Q-It', topic: 'electricity', name: 'Charge', formula: 'Q = I t', out: ['Q', 'charge', 'C'], ins: [['I', 'current', 'A'], ['t', 'time', 's']], fn: function (I, t) { return I * t; } },
    { id: 'Rs', topic: 'electricity', name: 'Resistors in series', formula: 'R = R₁ + R₂', out: ['R', 'total resistance', 'Ω'], ins: [['R₁', 'first resistance', 'Ω'], ['R₂', 'second resistance', 'Ω']], fn: function (a, b) { return a + b; } },
    { id: 'Rp', topic: 'electricity', name: 'Two resistors in parallel', formula: '1/R = 1/R₁ + 1/R₂', out: ['R', 'total resistance', 'Ω'], ins: [['R₁', 'first resistance', 'Ω'], ['R₂', 'second resistance', 'Ω']], fn: function (a, b) { return 1 / (1 / a + 1 / b); } },
    { id: 'Coul', topic: 'electricity', name: "Coulomb's law", formula: 'F = k q₁ q₂ / r²', out: ['F', 'electric force', 'N'], ins: [['q₁', 'first charge', 'C'], ['q₂', 'second charge', 'C'], ['r', 'distance', 'm']], fn: function (a, b, r) { return 8.9875517923e9 * a * b / (r * r); } },
    { id: 'wave', topic: 'waves', name: 'Wave speed', formula: 'v = f λ', out: ['v', 'wave speed', 'm/s'], ins: [['f', 'frequency', 'Hz'], ['λ', 'wavelength', 'm']], fn: function (f, l) { return f * l; } },
    { id: 'T-f', topic: 'waves', name: 'Period and frequency', formula: 'T = 1 / f', out: ['T', 'period', 's'], ins: [['f', 'frequency', 'Hz']], fn: function (f) { return 1 / f; } },
    { id: 'pend', topic: 'waves', name: 'Simple pendulum period', formula: 'T = 2π √(L / g)', out: ['T', 'period', 's'], ins: [['L', 'length', 'm'], ['g', 'gravitational field strength', 'N/kg']], fn: function (L, g) { return 2 * Math.PI * Math.sqrt(L / g); } },
    { id: 'snell', topic: 'optics', name: "Snell's law (angle of refraction)", formula: 'n₁ sin θ₁ = n₂ sin θ₂', out: ['θ₂', 'angle of refraction', '°'], ins: [['n₁', 'first refractive index', ''], ['θ₁', 'angle of incidence', '°'], ['n₂', 'second refractive index', '']], fn: function (n1, t1, n2) { return Math.asin(n1 * Math.sin(t1 * Math.PI / 180) / n2) * 180 / Math.PI; } },
    { id: 'lens', topic: 'optics', name: 'Thin lens (image distance)', formula: '1/f = 1/u + 1/v', out: ['v', 'image distance', 'm'], ins: [['f', 'focal length', 'm'], ['u', 'object distance', 'm']], fn: function (f, u) { return 1 / (1 / f - 1 / u); } },
    { id: 'photon', topic: 'modern', name: 'Photon energy', formula: 'E = h f', out: ['E', 'photon energy', 'J'], ins: [['f', 'frequency', 'Hz']], fn: function (f) { return 6.62607015e-34 * f; } },
    { id: 'emc', topic: 'modern', name: 'Mass-energy', formula: 'E = m c²', out: ['E', 'energy', 'J'], ins: [['m', 'mass', 'kg']], fn: function (m) { return m * 299792458 * 299792458; } },
    { id: 'decay', topic: 'modern', name: 'Half-life decay', formula: 'N = N₀ (½)^(t / T½)', out: ['N', 'amount left', ''], ins: [['N₀', 'starting amount', ''], ['t', 'time', 's'], ['T½', 'half-life', 's']], fn: function (n0, t, T) { return n0 * Math.pow(0.5, t / T); } }
  ];
  function topics() { var s = {}, o = []; F.forEach(function (f) { if (!s[f.topic]) { s[f.topic] = 1; o.push(f.topic); } }); return o; }
  function norm(s) { return String(s).toLowerCase(); }
  function search(q, topic) {
    var pool = F.filter(function (f) { return !topic || topic === 'all' || f.topic === topic; });
    q = norm(q).trim();
    if (!q) return pool;
    var terms = q.split(/\s+/);
    return pool.filter(function (f) {
      var hay = norm(f.name + ' ' + f.formula + ' ' + f.topic + ' ' + f.out.join(' ') + ' ' + f.ins.map(function (i) { return i.join(' '); }).join(' '));
      return terms.every(function (t) { return hay.indexOf(t) >= 0; });
    });
  }
  function byId(id) { for (var i = 0; i < F.length; i++) if (F[i].id === id) return F[i]; return null; }
  function compute(id, values) {
    var f = byId(id);
    if (!f) return { ok: false, reason: 'Unknown formula.' };
    if (values.length !== f.ins.length || !values.every(function (v) { return typeof v === 'number' && isFinite(v); })) return { ok: false, reason: 'Enter all ' + f.ins.length + ' values as numbers.' };
    var v = f.fn.apply(null, values);
    if (!isFinite(v)) return { ok: false, reason: 'These values give no real answer (check for zero or an impossible angle).' };
    return { ok: true, value: v, unit: f.out[2], symbol: f.out[0], what: f.out[1] };
  }
  // seeded RNG
  function rng(seed) { var s = Math.imul(seed >>> 0 || 1, 2654435761) >>> 0; s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // quiz: 'formula' (name -> formula) or 'unit' (quantity -> unit)
  function question(seed, kind, topic) {
    var r = rng(seed), pool = F.filter(function (f) { return !topic || topic === 'all' || f.topic === topic; });
    if (pool.length < 4) pool = F;
    var f = pool[Math.floor(r() * pool.length)], options, prompt, correct;
    if (kind === 'unit') {
      var withUnit = F.filter(function (g) { return g.out[2] !== ''; });
      f = withUnit.indexOf(f) >= 0 ? f : withUnit[Math.floor(r() * withUnit.length)];
      correct = f.out[2]; prompt = 'What is the SI unit of ' + f.out[1] + ' (' + f.out[0] + ') in ' + f.name.toLowerCase() + '?';
      var wrongs = {}; withUnit.forEach(function (g) { if (g.out[2] !== correct) wrongs[g.out[2]] = 1; });
      options = shuffle(Object.keys(wrongs), r).slice(0, 3).concat([correct]);
    } else {
      correct = f.formula; prompt = 'Which formula is "' + f.name + '"?';
      var others = F.filter(function (g) { return g.formula !== correct; }).map(function (g) { return g.formula; });
      options = shuffle(others, r).slice(0, 3).concat([correct]);
    }
    options = shuffle(options, r);
    return { prompt: prompt, options: options, answer: options.indexOf(correct), id: f.id, topic: f.topic };
  }
  return { FORMULAS: F, topics: topics, search: search, byId: byId, compute: compute, question: question, G: G };
});
