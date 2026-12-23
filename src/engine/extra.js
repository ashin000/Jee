import { topic, problem as q, fmt as f, sup, sub } from './core.js'
export const extraPhysics = [
  topic(
    'Gravitation',
    'gravity|gravitational force|gravitational field|orbital speed|satellite|escape velocity',
    ({ int }, d) => {
      const a = int(2, 12),
        b = int(2, 12),
        r = int(2, 10),
        g = (10 * a) / (b * b)
      if (!d)
        return q(
          `Planet X has ${a} times Earth's mass and ${b} times Earth's radius. Take Earth’s surface gravity as 10 m/s². Find the surface gravity of X in m/s². Ignore rotation.`,
          g,
          'Use the inverse-square law at the surface.',
          [
            'The surface field is GM/R².',
            `Relative to Earth the factor is ${a}/${b}², giving g ≈ ${f(g)} m/s².`,
          ],
        )
      const ratio = Math.sqrt(r ** 3 / a),
        speed = Math.sqrt(a / r)
      if (d === 1)
        return q(
          `The surface gravitational acceleration of a spherical planet is ${b * 2} m/s². A satellite orbits at height ${r - 1} times the planet’s radius above the surface. What is its gravitational acceleration in m/s²?`,
          (2 * b) / r ** 2,
          'Measure distance from the centre of the planet.',
          [
            `The orbital radius is R + ${r - 1}R = ${r}R.`,
            `g′ = g/${r}² = ${b * 2}/${r * r} ≈ ${f((2 * b) / r ** 2)} m/s².`,
          ],
        )
      return q(
        `Two satellites have circular orbits around different spherical planets. The second planet has ${a} times the first planet's mass and the second orbital radius is ${r} times the first. Find the ratio of second to first ${d === 2 ? 'orbital period' : 'orbital speed'}. Neglect satellite masses.`,
        d === 2 ? ratio : speed,
        'Equate gravitational force to centripetal force.',
        [
          'GMm/R² = mv²/R, hence v = √(GM/R).',
          d === 2
            ? `Since T = 2πR/v, T₂/T₁ = √(${r}³/${a}) ≈ ${f(ratio)}.`
            : `The speed ratio is √(${a}/${r}) ≈ ${f(speed)}.`,
        ],
      )
    },
  ),
  topic(
    'Magnetism',
    'magnetic field|magnetism and matter|moving charges|lorentz force|magnetic force|magnetic effects of current',
    ({ int }, d) => {
      const m = int(1, 10),
        b = int(2, 18),
        k = int(2, 10),
        v = int(2, 20),
        u = int(1, 9)
      const r = (m * v) / (k * b),
        T = (2 * 3.14159 * m) / (k * b)
      return q(
        `A particle of mass ${m} mg and charge +${k} μC moves in a uniform magnetic field of ${b} T with speed component ${v} m/s perpendicular to the field${d > 1 ? ` and ${u} m/s parallel to it` : ' and zero parallel component'}. Ignore all other forces. Find the ${['magnetic force magnitude in μN', 'circular orbit radius in metres', 'pitch of the helical path in metres', 'total path length in metres during one complete turn'][d]}. Use π = 3.14159 where needed.`,
        [k * v * b, r, u * T, Math.hypot(u, v) * T][d],
        'The perpendicular component gives the circular motion. The parallel velocity stays constant.',
        [
          'Use the component perpendicular to the magnetic field in the Lorentz force formula.',
          `F = qv⊥B = ${k} × ${v} × ${b} = ${k * v * b} μN.`,
          ...(d === 1 ? [`r = mv⊥/(qB) ≈ ${f(r)} m, since 1 mg = 10⁻⁶ kg.`] : []),
          ...(d >= 2
            ? [
                `The period is T = 2πm/(qB) ≈ ${f(T)} s.`,
                d === 2
                  ? `Pitch = v∥T ≈ ${f(u * T)} m.`
                  : `Distance = T√(${u}² + ${v}²) ≈ ${f(T * Math.hypot(u, v))} m.`,
              ]
            : []),
        ],
      )
    },
  ),
  topic('Electromagnetic Induction', 'induction|emi|lenz law|faradays law|flux', ({ int }, d) => {
    const n = int(2, 30) * 10,
      a = int(1, 10) * 10,
      b = int(2, 10),
      t = int(2, 20),
      r = int(2, 20),
      E = (n * a * b) / 10 / t
    return q(
      `A ${n}-turn coil has area ${a} cm² per turn and resistance ${r} Ω. A uniform magnetic field normal to it rises linearly from 0 to ${b} T in ${t} ms. Ignore self-inductance. Find the ${['induced emf magnitude in V', 'induced current magnitude in A', 'magnitude of charge flowing in mC during the change', 'heat produced in mJ during the change'][d]}.`,
      [E, E / r, (E * t) / r, (E * E * t) / r][d],
      'Apply Faraday’s law using area in square metres and time in seconds.',
      [
        `Flux change per turn = AΔB = ${a * b} × 10⁻⁴ Wb.`,
        `|ε| = NΔΦ/Δt = ${n * a * b}/${10 * t} V ≈ ${f(E)} V.`,
        ...[
          [],
          [`I = |ε|/R ≈ ${f(E / r)} A.`],
          [`Charge in mC = (|ε|/R) × ${t} ≈ ${f((E * t) / r)}.`],
          [`Heat in mJ = (ε²/R) × ${t} ≈ ${f((E * E * t) / r)}.`],
        ][d],
      ],
    )
  }),
  topic(
    'Waves',
    'wave motion|standing wave|sound waves|vibrating strings|wave on a string|standing waves|wave',
    ({ int }, d) => {
      const a = int(2, 20),
        n = int(2, 8),
        speed = int(3, 16) * 10,
        v = speed / (a / 5),
        k = int(2, 5)
      return q(
        `A string ${a / 10} m long is fixed at both ends. Transverse waves travel at ${speed} m/s. ${d >= 2 ? `The tension is multiplied by ${k * k} with no change in length or linear mass density. ` : ''}Find the frequency in Hz of the ${!d ? 'fundamental' : d === 3 ? `overtone numbered ${n}` : `harmonic numbered ${n}`}${d >= 2 ? ' after this change' : ''}.`,
        v * (!d ? 1 : n + Number(d === 3)) * (d >= 2 ? k : 1),
        'For a string with two fixed ends, L = nλ/2.',
        [
          `Original fundamental = v/(2L) = ${speed}/${a / 5} Hz.`,
          ...(d >= 2 ? [`Speed scales as √T, so the fundamental is multiplied by ${k}.`] : []),
          !d
            ? `The frequency is approximately ${f(v)} Hz.`
            : `Harmonic number ${n + Number(d === 3)} gives ${f(v * (n + Number(d === 3)) * (d >= 2 ? k : 1))} Hz to two decimals.`,
        ],
      )
    },
  ),
]
export const extraChemistry = [
  topic(
    'Redox Reactions',
    'redox|oxidation number|oxidation state|reduction|oxidation',
    ({ int, pick }, d) => {
      const n = int(1, 12),
        m = int(1, 6),
        [oxidant, product, count] = pick([
          ['MnO₄⁻', 'Mn²⁺', 5],
          ['Cr₂O₇²⁻', 'Cr³⁺', 6],
        ])
      if (!d)
        return q(
          `In acid, ${oxidant} is reduced to ${product}. How many moles of electrons are required for ${n} mol of ${oxidant}?`,
          count * n,
          'Balance changes in the oxidation numbers of the metal atoms.',
          [
            count === 5
              ? 'Mn goes from +7 to +2, gaining five electrons.'
              : 'Two chromium atoms go from +6 to +3, gaining six electrons in total.',
            `Electron amount = ${count} × ${n} = ${count * n} mol.`,
          ],
        )
      const Fe = count * n,
        extra = Fe + m
      return q(
        `In acidic solution, ${n} mmol of ${oxidant} reacts fully with ${extra} mmol of Fe²⁺ to form ${product} and Fe³⁺. Find the ${d === 1 ? 'amount of Fe²⁺ remaining in mmol' : d === 2 ? 'percentage of initial Fe²⁺ oxidised' : 'volume in mL of 0.05 M Ce⁴⁺ needed to oxidise the remaining Fe²⁺, given Ce⁴⁺ → Ce³⁺'}.`,
        d === 1 ? m : d === 2 ? (100 * Fe) / extra : 20 * m,
        'Match electrons lost by Fe²⁺ to electrons gained by the oxidant.',
        [
          `One ${oxidant} takes ${count} electrons. Each Fe²⁺ loses one, so ${Fe} mmol of Fe²⁺ react.`,
          `Amount left = ${extra} − ${Fe} = ${m} mmol.`,
          ...[
            [],
            [],
            [`Percentage oxidised = 100 × ${Fe}/${extra} ≈ ${f((100 * Fe) / extra)}%.`],
            [`The second reaction is 1:1. Volume = ${m}/0.05 = ${20 * m} mL.`],
          ][d],
        ],
      )
    },
  ),
  topic(
    'Coordination Compounds',
    'coordination|coordination chemistry|ligands|coordination number|complex ions',
    ({ int, pick }, d) => {
      const [ion, k, charge, metal] = pick([
        ['[Co(NH₃)₆]Cl₃', 6, 3, 'Co'],
        ['[Co(NH₃)₅Cl]Cl₂', 5, 2, 'Co'],
        ['[Co(NH₃)₄Cl₂]Cl', 4, 1, 'Co'],
        ['[Cr(H₂O)₆]Cl₃', 6, 3, 'Cr'],
        ['[Cr(H₂O)₅Cl]Cl₂', 5, 2, 'Cr'],
      ])
      const n = int(2, 25)
      return q(
        `A sample contains ${n} mmol of ${ion}. Assume complete dissociation of counterions and no ligand exchange. Find the ${['amount of free chloride in mmol', 'total amount of ions in solution in mmol', 'mass of AgCl precipitated in mg by excess AgNO₃ (M = 143.5 g/mol)', 'sum of the amounts in mmol of all neutral ligands bound to ' + metal + ' and free chloride'][d]}.`,
        [n * charge, n * (1 + charge), n * charge * 143.5, n * (k + charge)][d],
        'Only chloride outside the coordination sphere dissociates.',
        [
          `Each formula unit gives one complex cation and ${charge} chloride ion${charge === 1 ? '' : 's'}.`,
          `There are ${n * charge} mmol of free chloride.`,
          ...[
            [],
            [`Including ${n} mmol of cations gives ${n * (charge + 1)} mmol of ions.`],
            [`Ag⁺ and Cl⁻ react 1:1. AgCl mass = ${n * charge} × 143.5 = ${143.5 * n * charge} mg.`],
            [
              `There are ${n * k} mmol of bound neutral ligands, giving a sum of ${n * (k + charge)} mmol.`,
            ],
          ][d],
        ],
      )
    },
  ),
  topic(
    'Periodic Table',
    'periodicity|periodic classification|periodic properties|periodic law|periodic trends',
    ({ int }, d) => {
      const period = int(2, 3),
        group = int(13, 18),
        z = group + (period === 2 ? -8 : 0),
        n = int(2, 12)
      return q(
        `A neutral p-block element is in period ${period} and group ${group} (groups numbered 1–18). For ${n} atoms of this element, find the total number of ${['valence electrons', 'electrons in the outer p subshell', 'electrons in all filled inner shells', 'electrons occupying p subshells across all shells'][d]}.`,
        n * [group - 10, group - 12, z - (group - 10), group - 12 + (period === 3 ? 6 : 0)][d],
        'For these groups, the outer configuration is ns²npˣ with x = group number − 12.',
        [
          `The outer shell has ${group - 10} electrons, including ${group - 12} p electrons. There are ${period === 3 ? 10 : 2} inner-shell electrons.`,
          ...(d === 3
            ? [
                period === 3
                  ? 'The filled 2p subshell adds six p electrons per atom.'
                  : 'No inner p subshell is occupied.',
              ]
            : []),
          `Multiply the required count per atom by ${n} to get ${n * [group - 10, group - 12, z - (group - 10), group - 12 + (period === 3 ? 6 : 0)][d]}.`,
        ],
      )
    },
  ),
]
export const extraMaths = [
  topic('Binomial Theorem', 'binomial|binomial expansion|binomial coefficients', ({ int }, d) => {
    const n = int(5, 11),
      k = int(1, n - 1),
      a = int(2, 5)
    let choose = 1
    for (let i = 1; i <= k; i++) choose = (choose * (n + 1 - i)) / i
    const p = n - 2 * k
    if (d < 2)
      return q(
        `Find the coefficient of x${k > 1 ? sup(k) : ''} in (1 + ${d ? a : ''}x)${sup(n)}.`,
        choose * (d ? a ** k : 1),
        'Choose the factors that contribute a power of x.',
        [
          `Choose ${k} factors from ${n}, giving C(${n},${k}) = ${choose}.`,
          `The required coefficient is ${choose} × ${d ? a : 1}^${k} = ${choose * (d ? a ** k : 1)}.`,
        ],
      )
    const b = d === 2 ? a : -a
    return q(
      `Find the coefficient of ${p === 0 ? 'the constant term' : `x^(${p})`} in (x ${d === 2 ? '+' : '−'} ${a}/x)${sup(n)}.`,
      choose * b ** k,
      'Selecting the reciprocal term decreases the power of x by two.',
      [
        `Taking r reciprocal terms gives exponent ${n} − 2r.`,
        `Equate this to ${p}. Thus r = ${k}.`,
        `Coefficient = C(${n},${k}) × (${b})^${k} = ${choose * b ** k}.`,
      ],
    )
  }),
  topic(
    'Statistics',
    'mean|variance|standard deviation|statistics and probability|statistical',
    ({ int }, d) => {
      const a = int(2, 20),
        b = int(2, 10),
        k = int(2, 8),
        variance = 2 * b * b
      return q(
        `The data are ${[0, 1, 2, 3, 4].map((n) => a + n * b).join(', ')}. ${d >= 2 ? `Transform each value x to ${k}x + ${a}. ` : ''}Find the ${['mean', 'population variance', 'new population standard deviation', 'new population variance'][d]}.`,
        [a + 2 * b, variance, k * Math.sqrt(variance), k * k * variance][d],
        'The values are equally spaced about the middle observation.',
        [
          `The mean of the original five values is ${a + 2 * b}.`,
          d
            ? `The deviations are −${2 * b}, −${b}, 0, ${b}, ${2 * b}, so the original variance is ${10 * b * b}/5 = ${variance}.`
            : `Check by dividing the sum ${5 * (a + 2 * b)} by 5.`,
          ...(d >= 2
            ? [
                d === 2
                  ? `The shift does not affect spread. Standard deviation = ${k}√${variance} ≈ ${f(k * Math.sqrt(variance))}.`
                  : `The shift does not affect spread. Variance = ${k}² × ${variance} = ${k * k * variance}.`,
              ]
            : []),
        ],
      )
    },
  ),
  topic(
    'Differential Equations',
    'differential equation|odes|ode|separable equations',
    ({ int }, d) => {
      const a = int(2, 8),
        b = int(2, 10),
        n = int(2, 5),
        m = int(2, 5)
      if (d < 2)
        return q(
          `Given dy/dx = ${a * n}x${n > 2 ? sup(n - 1) : ''} and y(${d ? 1 : 0}) = ${b}, find y(${m}).`,
          a * m ** n + b - (d ? a : 0),
          'Integrate the power of x, then determine the integration constant.',
          [
            `Integration gives y = ${a}x${sup(n)} + C.`,
            `The initial value gives C = ${b - (d ? a : 0)}. At x = ${m}, y = ${a * m ** n + b - (d ? a : 0)}.`,
          ],
        )
      const h = d === 2 ? 0 : a
      return q(
        `For x > 0, x(dy/dx) = ${n}(y${h ? ' − ' + h : ''}) with y(1) = ${b + h}. Find y(${m}).`,
        b * m ** n + h,
        'Separate the variables after subtracting the constant shift from y.',
        [
          `Set u = y${h ? ' − ' + h : ''}. Then du/u = ${n} dx/x.`,
          `Integrating and using u(1) = ${b} gives u = ${b}x${sup(n)}.`,
          `At x = ${m}, y = ${b * m ** n + h}.`,
        ],
      )
    },
  ),
  topic('Conic Sections', 'parabola|conics|conic|parabolas|focus and directrix', ({ int }, d) => {
    const a = int(2, 16),
      t = int(2, 10),
      x = a * t * t,
      y = 2 * a * t
    return q(
      `The point P = (${x}, ${y}) lies on the parabola y² = ${4 * a}x with focus S. Find the ${['x-coordinate of S', 'length of PS', 'distance between the origin and the x-intercept of the tangent at P', 'area of the triangle formed by the coordinate axes and the tangent at P'][d]}.`,
      [a, x + a, x, (x * a * t) / 2][d],
      'Compare the equation with y² = 4ax. The tangent at (at², 2at) is ty = x + at².',
      [
        `Here a = ${a}, so S = (${a}, 0).`,
        d === 0
          ? `Thus the x-coordinate is ${a}.`
          : d === 1
            ? `The directrix is x = −${a}. By definition PS = ${x} + ${a} = ${x + a}.`
            : `The parameter t = ${y}/${2 * a} = ${t}. The tangent ${t}y = x + ${x} has x-intercept −${x} and y-intercept ${a * t}.`,
        ...(d >= 2
          ? [
              d === 2
                ? `Its x-intercept is ${x} units from the origin.`
                : `Area = ${x} × ${a * t}/2 = ${(x * a * t) / 2}.`,
            ]
          : []),
      ],
    )
  }),
]
export const extraVariants = {
  'Rotational Motion'({ int, pick }, d, alternate) {
    const m = int(2, 12) * 2,
      r = int(1, 5),
      w = int(2, 10),
      t = int(2, 9)
    if (alternate) {
      const a = int(2, 10),
        I = (m * r * r) / 2,
        v = w + a * t
      return q(
        `A solid disc of mass ${m} kg and radius ${r} m starts at ${w} rad/s. A constant net torque of ${I * a} N·m acts in the direction of rotation for ${t} s about its central axis normal to its plane. Find the ${d < 2 ? 'final angular speed in rad/s' : 'work done by the torque in J'}.`,
        d < 2 ? v : (I * (v * v - w * w)) / 2,
        'Compute the angular acceleration from the net torque.',
        [
          `I = MR²/2 = ${I} kg·m², so α = τ/I = ${a} rad/s².`,
          `Final speed = ${w} + ${a} × ${t} = ${v} rad/s.`,
          ...(d >= 2 ? [`Work = ΔK = I(ω₂² − ω₁²)/2 = ${(I * (v * v - w * w)) / 2} J.`] : []),
        ],
      )
    }
    const [body, k] = pick([
      ['uniform solid cylinder', 0.5],
      ['thin hoop', 1],
      ['uniform solid sphere', 0.4],
    ])
    const E = (m * w * w * (1 + k)) / 2
    return q(
      `A ${body} of mass ${m} kg rolls without slipping at ${w} m/s. Its moment of inertia about its central rolling axis is ${k === 1 ? '' : k}MR². ${d < 2 ? 'Find its total kinetic energy in J.' : 'It rolls up a rough incline without slipping or energy loss. Find the vertical height gained in metres before it stops. Take g = 10 m/s².'}`,
      d < 2 ? E : E / (10 * m),
      'Both the motion of the centre and rotation contribute to the energy.',
      [
        `Rolling gives ω = v/R. Translational energy = Mv²/2 = ${(m * w * w) / 2} J.`,
        `Rotational energy = Iω²/2 = ${f((k * m * w * w) / 2)} J, giving total energy ${f(E)} J.`,
        ...(d >= 2 ? [`At the turning point Mgh = ${f(E)} J, so h ≈ ${f(E / (10 * m))} m.`] : []),
      ],
    )
  },
  'Definite Integrals'({ int }, d, alternate) {
    const a = int(2, 10),
      b = int(2, 8),
      n = int(1, 5)
    if (alternate) {
      const odd = 2 * n + 1
      return q(
        `Evaluate the integral of ${a}x${sup(odd)} + ${b}x² from −${n} to ${n}.`,
        (2 * b * n ** 3) / 3,
        'Separate odd and even terms over the symmetric interval.',
        [
          `The integral of x${sup(odd)} vanishes by odd symmetry.`,
          `Double the integral of ${b}x² over [0, ${n}]. The result is ${2 * b * n ** 3}/3 ≈ ${f((2 * b * n ** 3) / 3)}.`,
        ],
      )
    }
    const h = d < 2 ? 2 : 3,
      end = a * a + b,
      ans = (end ** h - b ** h) / h
    return q(
      `Evaluate the integral of 2x(x² + ${b})${h === 3 ? '²' : ''} from x = 0 to x = ${a}.`,
      ans,
      'Choose u so that du equals the factor 2x dx.',
      [
        `With u = x² + ${b}, the bounds become ${b} and ${end}.`,
        `The antiderivative is u${sup(h)}/${h}. The difference at the bounds is ${f(ans)} to two decimals.`,
      ],
    )
  },
  'Chemical Bonding'({ int }, d, alternate) {
    const n = int(3, 12),
      m = int(2, 10),
      k = int(1, Math.floor(n / 2))
    if (alternate)
      return q(
        `A saturated hydrocarbon has ${n} carbon atoms and exactly one ring. How many σ bonds are present in ${m} molecules?`,
        3 * n * m,
        'Closing one carbon ring removes two hydrogens from the open-chain alkane.',
        [
          `A monocyclic alkane has formula CₙH₂ₙ. There are ${2 * n} C–H bonds and ${n} C–C bonds per molecule.`,
          `Multiply ${3 * n} by ${m} to obtain ${3 * n * m} σ bonds.`,
        ],
      )
    const h = 2 * n + 2 - 2 * k
    return q(
      `An open-chain hydrocarbon C${sub(n)}H${sub(h)} contains no triple bonds. Determine the number of ${d < 2 ? 'π bonds' : 'sp² carbon atoms, assuming no two double bonds share a carbon atom'} per molecule.`,
      d < 2 ? k : 2 * k,
      'Compare the number of hydrogen atoms with the corresponding saturated hydrocarbon.',
      [
        `The saturated chain would have ${2 * n + 2} H atoms. The deficit is ${2 * k}.`,
        `Each double bond accounts for two missing hydrogens, giving ${k} π bonds.`,
        ...(d >= 2 ? [`Each double bond uses two separate sp² atoms, giving ${2 * k}.`] : []),
      ],
    )
  },
}
