import { topic, problem as q, fmt as f } from './core.js'

export const physics = [
  topic(
    'Kinematics',
    'motion in a straight line|uniform acceleration|free fall|velocity|linear motion|kinematics in one dimension|1d motion',
    ({ int }, d) => {
      const u = int(2, 18),
        a = int(1, 7),
        t = int(2, 10),
        s = u * t + (a * t * t) / 2
      const stem = `A particle starts at ${u} m/s and accelerates uniformly at ${a} m/s² along its motion.`
      if (!d)
        return q(
          `${stem} Find its speed after ${t} s, in m/s.`,
          u + a * t,
          'How much speed is gained every second?',
          ['With constant acceleration, v = u + at.', `v = ${u} + ${a} × ${t} = ${u + a * t} m/s.`],
          [a * t, s, u * t],
        )
      if (d === 1)
        return q(
          `${stem} What distance does it cover during the ${t}${t === 2 ? 'nd' : t === 3 ? 'rd' : 'th'} second, in metres?`,
          u + a * (t - 0.5),
          'Subtract the positions at t and t − 1.',
          [
            'The position relative to the start is s(t) = ut + at²/2.',
            `s(${t}) − s(${t - 1}) = ${s} − ${u * (t - 1) + (a * (t - 1) ** 2) / 2} = ${u + a * (t - 0.5)} m.`,
          ],
          [s, u + a * t, a * t],
        )
      const b = int(2, 8),
        v = u + a * t,
        stop = (v * v) / (2 * b)
      return q(
        `${stem} After travelling ${s} m it brakes at a constant ${b} m/s² until it stops. Find the ${d > 2 ? 'total elapsed time in seconds' : 'total distance from the start in metres'}.`,
        d > 2 ? t + v / b : s + stop,
        'Split the motion at the instant braking starts.',
        [
          `At braking, v² = u² + 2as = ${v * v}, so v = ${v} m/s.`,
          d > 2
            ? `Acceleration time = (${v} − ${u})/${a} = ${t} s. Braking time = ${v}/${b} s.`
            : `The braking distance is v²/(2b) = ${v * v}/${2 * b} m.`,
          d > 2
            ? `Total time = ${t} + ${v}/${b} ≈ ${f(t + v / b)} s.`
            : `Total distance = ${s} + ${v * v}/${2 * b} ≈ ${f(s + stop)} m.`,
        ],
        [d > 2 ? v / b : stop, d > 2 ? t : s],
      )
    },
  ),

  topic(
    'Projectile Motion',
    'projectiles|projectile|motion in a plane|2d motion|range of projectile',
    ({ int }, d) => {
      const x = int(6, 32),
        y = int(2, 12) * 5,
        t = y / 5,
        R = x * t,
        h = (y * y) / 20
      const stem = `A projectile leaves level ground with velocity components ${x} m/s horizontally and ${y} m/s upwards. Ignore drag and use g = 10 m/s².`
      if (!d)
        return q(
          `${stem} Find the maximum height in metres.`,
          h,
          'At the top, the vertical speed is zero.',
          ['Use vᵧ² = uᵧ² − 2gh.', `h = ${y}²/20 = ${h} m.`],
          [2 * h, R, (x * x) / 20],
        )
      if (d === 1)
        return q(
          `${stem} Find the horizontal range in metres.`,
          R,
          'Use the vertical component to get the flight time.',
          [
            `Solving y(t) = ${y}t − 5t² = 0 gives the non-zero flight time ${t} s.`,
            `Range = ${x} × ${t} = ${R} m.`,
          ],
          [h, R / 2, 2 * R],
        )
      const k = d === 2 ? 0.5 : 0.6
      return q(
        `${stem} How far apart horizontally, in metres, are the two points where its height is ${f(h * (1 - k * k))} m?`,
        R * k,
        'Find the two times at the specified height. The trajectory is symmetric about its highest point.',
        [
          `Maximum height H = ${y}²/20 = ${h} m. Write the height as H − 5(t − ${y / 10})².`,
          `The time difference is 2√[(H − ${f(h * (1 - k * k))})/5] = ${f(t * k)} s.`,
          `Multiply by the horizontal speed ${x} m/s to obtain ${f(R * k)} m.`,
        ],
        [R, (R * k) / 2, h],
      )
    },
  ),

  topic(
    'Laws of Motion',
    'newton|nlm|friction|force and motion|forces|force|laws of motion|pulleys|pulley',
    ({ int }, d) => {
      const m = int(2, 14),
        n = int(2, 12),
        k = d ? int(1, 5) : 0,
        a = int(1, 8),
        F = m * (a + k)
      if (d <= 1)
        return q(
          `A ${m} kg block slides to the right on a ${d ? `horizontal surface with kinetic friction coefficient ${k / 10}` : 'smooth horizontal surface'}. A force of ${F} N acts to the right. Find the acceleration in m/s². Take g = 10 m/s².`,
          a,
          'Draw the free-body diagram and resolve along the motion.',
          [
            `The normal reaction is ${10 * m} N. Kinetic friction = ${k * m} N.`,
            `a = (F − friction)/m = (${F} − ${k * m})/${m} = ${a} m/s².`,
          ],
          [F, F / m, a + k * 2],
        )
      const M = n + m,
        acc = (10 * M - m * k) / (m + M)
      return q(
        `A ${m} kg block on a horizontal table (μₖ = ${k / 10}) is connected to a hanging ${M} kg mass by a light inextensible string over a smooth, massless pulley. The hanging mass is moving down. Find the ${d > 2 ? 'tension in N' : 'acceleration in m/s²'}. Use g = 10 m/s².`,
        d > 2 ? M * (10 - acc) : acc,
        'For the combined system the two tensions cancel.',
        [
          `The driving force is ${10 * M} − ${m * k} = ${10 * M - m * k} N.`,
          `Divide by ${m + M} kg to get a = ${10 * M - m * k}/${m + M} m/s² ≈ ${f(acc)} m/s².`,
          ...(d > 2 ? [`On the hanging mass, T = ${M}(10 − a) ≈ ${f(M * (10 - acc))} N.`] : []),
        ],
      )
    },
  ),

  topic(
    'Work, Energy & Power',
    'work energy and power|work and energy|work energy|power|kinetic energy|conservation of energy|work done|spring energy|potential energy',
    ({ int }, d) => {
      const m = int(2, 16),
        v = int(2, 13),
        s = int(2, 10),
        k = int(1, 4),
        E = (m * v * v) / 2
      if (!d)
        return q(
          `A ${m} kg body moves at ${v} m/s. What is its kinetic energy in joules?`,
          E,
          'Kinetic energy is proportional to the square of speed.',
          ['K = mv²/2.', `K = ${m} × ${v}²/2 = ${E} J.`],
          [E * 2, m * v, E / 2],
        )
      if (d === 1)
        return q(
          `A ${m} kg trolley starts from rest. Its motor brings it to ${v} m/s in ${s} s on a level frictionless track. What average power does the motor deliver, in W?`,
          E / s,
          'Relate work to the change in kinetic energy.',
          [
            `Work done = ΔK = ${m} × ${v}²/2 = ${E} J.`,
            `Average power = work/time = ${E}/${s} ≈ ${f(E / s)} W.`,
          ],
          [E, (2 * E) / s, (m * v) / s],
        )
      const h = s + k,
        length = s,
        e = 10 * m * h - m * k * s,
        spring = int(2, 12) * 100
      return q(
        `A ${m} kg block starts from rest and descends a smooth ramp through a vertical height of ${h} m. It crosses a ${length} m horizontal rough strip (μₖ = ${k / 10}) and reaches a smooth track${d > 2 ? ` with a spring of stiffness ${spring} N/m` : ''}. Find its ${d > 2 ? 'maximum spring compression in cm' : 'speed just after the strip in m/s'}. Take g = 10 m/s².`,
        d > 2 ? 100 * Math.sqrt((2 * e) / spring) : Math.sqrt((2 * e) / m),
        'Subtract the energy lost to friction before using conservation of energy.',
        [
          `The initial energy is mgh = ${10 * m * h} J. Friction dissipates μmgs = ${m * k * s} J.`,
          `Remaining energy = ${e} J.`,
          d > 2
            ? `Set kx²/2 = ${e}. Then x = 100√(${2 * e}/${spring}) ≈ ${f(100 * Math.sqrt((2 * e) / spring))} cm.`
            : `v = √(2K/m) = √(${2 * e}/${m}) ≈ ${f(Math.sqrt((2 * e) / m))} m/s.`,
        ],
      )
    },
  ),

  topic(
    'Rotational Motion',
    'rotation|rotational dynamics|rotational mechanics|torque|moment of inertia|rolling|angular momentum|circular motion',
    ({ int }, d) => {
      const m = int(2, 12) * 2,
        r = int(1, 6),
        a = int(2, 12),
        I = (m * r * r) / 2,
        w = int(2, 16)
      if (!d)
        return q(
          `Find the moment of inertia in kg·m² of a uniform solid disc of mass ${m} kg and radius ${r} m about its central axis perpendicular to its plane.`,
          I,
          'For a disc, the mass is distributed throughout the radius.',
          ['The moment of inertia about this axis is MR²/2.', `I = ${m} × ${r}²/2 = ${I} kg·m².`],
          [2 * I, I / 2, m * r],
        )
      if (d === 1)
        return q(
          `A tangential force of ${a} N acts at the rim of a uniform solid disc of mass ${m} kg and radius ${r} m. It turns about a fixed frictionless central axle normal to the disc. Find its angular acceleration in rad/s².`,
          (a * r) / I,
          'First find the torque about the axle.',
          [
            `Torque τ = FR = ${a * r} N·m. The disc has I = MR²/2 = ${I} kg·m².`,
            `α = τ/I = ${a * r}/${I} ≈ ${f((a * r) / I)} rad/s².`,
          ],
          [a / I, (a * r) / (2 * I), (2 * a * r) / I],
        )
      const newI = I + a * r * r,
        v = (I * w) / newI,
        loss = (I * w * w - newI * v * v) / 2
      return q(
        `A uniform ${m} kg disc of radius ${r} m rotates at ${w} rad/s about its frictionless vertical symmetry axis. A ${a} kg lump of clay falls vertically onto its rim and sticks. Find the ${d === 2 ? 'final angular speed in rad/s' : 'rotational energy lost in joules'}.`,
        d === 2 ? v : loss,
        'Angular momentum about the axle is conserved during impact.',
        [
          `I₁ = MR²/2 = ${I} kg·m². Including the clay, I₂ = ${I} + ${a * r * r} = ${newI} kg·m².`,
          `I₁ω₁ = I₂ω₂ gives ω₂ = ${I * w}/${newI} ≈ ${f(v)} rad/s.`,
          ...(d > 2 ? [`Loss = (I₁ω₁² − I₂ω₂²)/2 ≈ ${f(loss)} J.`] : []),
        ],
      )
    },
  ),

  topic(
    'Electrostatics',
    'coulomb|electric field|electric potential|charges|electric charges|electric force',
    ({ int }, d) => {
      const a = int(1, 9),
        b = int(1, 9),
        r = int(1, 8),
        L = r * 10
      if (!d)
        return q(
          `Two charges of ${a} μC and ${b} μC are ${L} cm apart in vacuum. Take k = 9 × 10⁹ N·m²/C². Find the force magnitude in N.`,
          (0.9 * a * b) / (r * r),
          'Convert the distance to metres and both charges to coulombs.',
          [
            `Coulomb’s law gives F = kq₁q₂/r² with r = ${L / 100} m.`,
            `F = (9 × 10⁹)(${a * b} × 10⁻¹²)/${L / 100}² ≈ ${f((0.9 * a * b) / (r * r))} N.`,
          ],
        )
      if (d === 1)
        return q(
          `Charges +${a} μC and −${b} μC are separated by ${2 * r} m in vacuum. For k = 9 × 10⁹ N·m²/C², what is the field magnitude at the midpoint in N/C?`,
          (9000 * (a + b)) / r ** 2,
          'Check the directions of the two fields at the midpoint.',
          [
            `Both fields point towards the negative charge. Each charge is ${r} m from the midpoint.`,
            `E = 9000(${a} + ${b})/${r}² ≈ ${f((9000 * (a + b)) / r ** 2)} N/C.`,
          ],
        )
      const c = a + b
      return q(
        `Point charges +${a * a} μC and ${d > 2 ? '−' : '+'}${c * c} μC are ${L} cm apart in vacuum. Find the distance from the smaller charge to the point on their line where the net field vanishes, in cm.`,
        (L * a) / (d > 2 ? b : a + c),
        'Locate the region where the fields oppose. Distances there are proportional to square roots of the charge magnitudes.',
        [
          d > 2
            ? 'For opposite signs, the null point lies outside on the side of the smaller charge.'
            : 'For like signs, the null point is between the charges.',
          `Equating field magnitudes gives x/(${d > 2 ? `${L} + x` : `${L} − x`}) = ${a}/${c}.`,
          `Solving gives x = ${L * a}/${d > 2 ? b : a + c} ≈ ${f((L * a) / (d > 2 ? b : a + c))} cm.`,
        ],
      )
    },
  ),

  topic(
    'Current Electricity',
    'electricity|resistor|resistance|ohm|kirchhoff|circuits|current electric|electrical circuits',
    ({ int }, d) => {
      const a = int(2, 12),
        b = int(2, 12),
        c = int(1, 10),
        v = int(4, 30),
        parallel = (a * b) / (a + b)
      if (!d)
        return q(
          `Resistors of ${a} Ω and ${b} Ω are connected in series across ${v} V. Find the current in amperes.`,
          v / (a + b),
          'Add series resistances before applying Ohm’s law.',
          [`R = ${a} + ${b} = ${a + b} Ω.`, `I = V/R = ${v}/${a + b} ≈ ${f(v / (a + b))} A.`],
        )
      const total = c + parallel,
        i = v / total,
        branch = (i * b) / (a + b)
      return q(
        `A ${c} Ω resistor is in series with a parallel pair of ${a} Ω and ${b} Ω resistors across an ideal ${v} V supply. Find the ${d === 1 ? 'total current in A' : d === 2 ? `current in the ${a} Ω branch in A` : `power in the ${a} Ω branch in W`}.`,
        d === 1 ? i : d === 2 ? branch : branch * branch * a,
        'Reduce the parallel pair first. Both branches have equal voltage.',
        [
          `Rₚ = ${a * b}/${a + b} Ω, so R = ${c} + ${a * b}/${a + b} Ω.`,
          `I = ${v}/R ≈ ${f(i)} A.`,
          ...(d >= 2 ? [`By current division, I₁ = I × ${b}/${a + b} ≈ ${f(branch)} A.`] : []),
          ...(d > 2 ? [`Power = I₁² × ${a} ≈ ${f(branch * branch * a)} W.`] : []),
        ],
      )
    },
  ),

  topic('Capacitance', 'capacitors|capacitor|capacitances', ({ int }, d) => {
    const a = int(2, 14),
      b = int(2, 10),
      v = int(3, 20),
      C = (a * b) / (a + b),
      V = (a * v) / (a + b)
    if (d < 2)
      return q(
        `Capacitors of ${a} μF and ${b} μF are connected in ${d ? 'series' : 'parallel'} across ${v} V. Find the total charge drawn from the supply in μC. Both are initially uncharged.`,
        (d ? C : a + b) * v,
        'Determine the equivalent capacitance, then use Q = CV.',
        [
          d
            ? `In series, C = C₁C₂/(C₁ + C₂) = ${a * b}/${a + b} μF.`
            : `In parallel, C = C₁ + C₂ = ${a + b} μF.`,
          `Q = C × ${v} ≈ ${f((d ? C : a + b) * v)} μC.`,
        ],
      )
    const loss = (a * v * v - (a + b) * V * V) / 2
    return q(
      `A ${a} μF capacitor is charged to ${v} V and disconnected from the supply. It is then connected in parallel to an uncharged ${b} μF capacitor via resistive wires. After equilibrium, find the ${d === 2 ? 'common voltage in V' : 'energy dissipated in μJ'}.`,
      d === 2 ? V : loss,
      'Total charge is conserved. The final voltages are equal.',
      [
        `Initial charge = ${a * v} μC. Total capacitance = ${a + b} μF.`,
        `V = ${a * v}/${a + b} ≈ ${f(V)} V.`,
        ...(d > 2 ? [`Energy lost = [${a} × ${v}² − ${a + b} × V²]/2 ≈ ${f(loss)} μJ.`] : []),
      ],
    )
  }),

  topic('Ray Optics', 'optics|convex lens|thin lens|lenses|lens|geometrical optics', ({ int }, d) => {
    const F = int(4, 20),
      a = F + int(2, 24),
      h = int(2, 10),
      b = (F * a) / (a - F)
    if (d < 2)
      return q(
        `An object of height ${h} cm is placed ${a} cm in front of a thin convex lens of focal length ${F} cm in air. Find the ${d ? 'magnitude of the image height' : 'distance of the image from the lens'} in cm.`,
        d ? (h * b) / a : b,
        'Use u < 0 for a real object in the Cartesian sign convention.',
        [
          `1/v = 1/f + 1/u = 1/${F} − 1/${a}.`,
          `v = ${F * a}/${a - F} ≈ ${f(b)} cm.`,
          ...(d ? [`Image height magnitude = ${h}v/${a} ≈ ${f((h * b) / a)} cm.`] : []),
        ],
      )
    const L = a + a + int(3, 28),
      z = L - a
    return q(
      `An object and screen are fixed ${L} cm apart. A thin converging lens forms a sharp image on the screen at two positions separated by ${z - a} cm. Find the ${d === 2 ? 'focal length in cm' : 'ratio of the larger to smaller image height magnitudes'}.`,
      d === 2 ? (a * z) / L : (z / a) ** 2,
      'At the two positions, the object and image distances interchange.',
      [
        `Let distances be u and v in magnitude. Their sum is ${L} and difference is ${z - a} cm.`,
        `Solving gives ${a} cm and ${z} cm.`,
        d === 2
          ? `f = uv/(u + v) = ${a * z}/${L} ≈ ${f((a * z) / L)} cm.`
          : `The magnifications are ${z}/${a} and ${a}/${z}. Their ratio is (${z}/${a})² ≈ ${f((z / a) ** 2)}.`,
      ],
    )
  }),

  topic(
    'Oscillations',
    'simple harmonic motion|shm|harmonic motion|oscillation|spring mass',
    ({ int }, d) => {
      const A = int(3, 18) * 2,
        w = int(2, 14),
        x = int(1, A - 1),
        m = int(1, 9),
        v = w * Math.sqrt(A * A - x * x)
      const stem = `A ${m} kg mass executes SHM with amplitude ${A} cm and angular frequency ${w} rad/s.`
      if (!d)
        return q(
          `${stem} Find the maximum speed in cm/s.`,
          w * A,
          'Maximum speed occurs at the mean position.',
          ['In SHM, vₘₐₓ = ωA.', `vₘₐₓ = ${w} × ${A} = ${w * A} cm/s.`],
        )
      return q(
        `${stem} At displacement ${x} cm from equilibrium, find the ${d === 1 ? 'speed in cm/s' : d === 2 ? 'kinetic energy in mJ' : 'ratio of kinetic energy to potential energy, taking potential energy as zero at equilibrium'}.`,
        d === 1 ? v : d === 2 ? (m * v * v) / 20 : (A * A - x * x) / (x * x),
        'Apply energy conservation with spring constant k = mω².',
        [
          `v² = ω²(A² − x²) = ${w}²(${A}² − ${x}²) = ${w * w * (A * A - x * x)} cm²/s².`,
          d === 1
            ? `Speed = √(v²) ≈ ${f(v)} cm/s.`
            : d === 2
              ? `Converting cm² to m² and J to mJ, K = mv²/20 ≈ ${f((m * v * v) / 20)} mJ.`
              : `K/U = (A² − x²)/x² = ${A * A - x * x}/${x * x} ≈ ${f((A * A - x * x) / (x * x))}.`,
        ],
      )
    },
  ),

  topic(
    'Thermodynamics',
    'thermal physics|thermodynamic|first law|ideal gas|heat engine|heat and work',
    ({ int }, d) => {
      const p = int(2, 12),
        v = int(2, 12),
        v2 = v + int(2, 12),
        work = p * (v2 - v),
        heat = int(4, 20) * 10 + work
      if (!d)
        return q(
          `An ideal gas absorbs ${heat} J as heat and does ${work} J of work. Find the increase in internal energy in J.`,
          heat - work,
          'Use the first law with work done by the gas positive.',
          ['ΔU = Q − W.', `ΔU = ${heat} − ${work} = ${heat - work} J.`],
          [heat + work, heat, work],
        )
      if (d === 1)
        return q(
          `An ideal gas expands at constant pressure ${p} kPa from ${v} L to ${v2} L and absorbs ${heat} J of heat. Find ΔU in J.`,
          heat - work,
          'One kPa·L equals one joule.',
          [
            `Work done = pΔV = ${p} × ${v2 - v} = ${work} J.`,
            `ΔU = Q − W = ${heat} − ${work} = ${heat - work} J.`,
          ],
          [heat + work, heat, work],
        )
      const p2 = p + int(2, 9),
        w = ((p + p2) * (v2 - v)) / 2,
        delta = 1.5 * (p2 * v2 - p * v)
      return q(
        `A fixed amount of monatomic ideal gas follows a straight line on a p–V diagram from (${v} L, ${p} kPa) to (${v2} L, ${p2} kPa). Find the ${d > 2 ? 'total heat supplied in J' : 'work done by the gas in J'}.`,
        d > 2 ? w + delta : w,
        'Area under the line equals work. For a monatomic ideal gas, U = 3pV/2.',
        [
          `Average pressure is ${(p + p2) / 2} kPa. The volume change is ${v2 - v} L.`,
          `W = pₐᵥΔV = ${w} J.`,
          ...(d > 2
            ? [`ΔU = 1.5(${p2 * v2} − ${p * v}) = ${delta} J. Thus Q = ΔU + W = ${delta + w} J.`]
            : []),
        ],
      )
    },
  ),

  topic(
    'Modern Physics',
    'photoelectric effect|photoelectric|photons|photon|dual nature|work function',
    ({ int }, d) => {
      const l = int(12, 39) * 10,
        phi = int(12, 28) / 10,
        E = 1240 / l,
        k = E - phi
      if (!d)
        return q(
          `Light has wavelength ${l} nm. With hc = 1240 eV·nm, find the energy per photon in eV.`,
          E,
          'Photon energy varies inversely with wavelength.',
          ['E = hc/λ.', `E = 1240/${l} ≈ ${f(E)} eV.`],
        )
      if (d === 1)
        return q(
          `Light of wavelength ${l} nm strikes a metal with work function ${phi} eV. Find the stopping potential in V. Use hc = 1240 eV·nm.`,
          k,
          'Subtract the work function from the photon energy.',
          [
            `Photon energy is 1240/${l} eV.`,
            `Kₘₐₓ = (1240/${l} − ${phi}) eV. The stopping potential is therefore ${f(k)} V to two decimals.`,
          ],
        )
      const next = l - int(2, 8) * 10
      return q(
        `In a photoelectric experiment the wavelength changes from ${l} nm to ${next} nm for the same metal. Emission occurs at both wavelengths. Use hc = 1240 eV·nm. Find the increase in ${d > 2 ? 'maximum kinetic energy in meV' : 'stopping potential in V'}.`,
        (1240 / next - E) * (d > 2 ? 1000 : 1),
        'Take the difference of Einstein’s photoelectric equations.',
        [
          'Kₘₐₓ = hc/λ − φ. The work function cancels in the difference.',
          `ΔK = 1240(1/${next} − 1/${l}) eV.`,
          d > 2
            ? `In meV, multiply by 1000 to get ${f((1240 / next - E) * 1000)}.`
            : `Since eΔV = ΔK, the increase is about ${f(1240 / next - E)} V.`,
        ],
      )
    },
  ),
]
