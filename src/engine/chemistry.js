import { topic, problem as q, fmt as f, sub } from './core.js'

export const chemistry = [
  topic(
    'Mole Concept',
    'mole|moles|stoichiometry|some basic concepts|limiting reagent|molar mass|avogadro',
    ({ int }, d) => {
      const a = int(2, 26),
        b = int(2, 24),
        n = Math.min(a, b / 3),
        y = int(6, 9) * 10
      if (!d)
        return q(
          `How many moles are present in ${a * 17} g of ammonia (molar mass 17 g/mol)?`,
          a,
          'Divide the mass by the mass of one mole.',
          ['n = mass / molar mass.', `n = ${a * 17}/17 = ${a} mol.`],
        )
      const mass = 34 * n
      return q(
        `For N₂ + 3H₂ → 2NH₃, ${a} mol of N₂ reacts with ${b} mol of H₂. ${d > 2 ? `The reaction gives ${y}% of the theoretical yield. ` : ''}How many ${d === 1 ? 'moles' : 'grams'} of ammonia are produced${d > 2 ? '' : ' at complete conversion of the limiting reagent'}? Use M(NH₃) = 17 g/mol.`,
        d === 1 ? 2 * n : d === 2 ? mass : (mass * y) / 100,
        'Compare moles divided by stoichiometric coefficients.',
        [
          `Reaction extent = min(${a}, ${b}/3) mol.`,
          `The theoretical yield of NH₃ is 2 × min(${a}, ${b}/3) ≈ ${f(2 * n)} mol.`,
          ...(d >= 2
            ? [`Multiplying the unrounded mole count by 17 gives ${f(mass)} g to two decimals.`]
            : []),
          ...(d > 2 ? [`Actual mass = theoretical mass × ${y}/100 ≈ ${f((mass * y) / 100)} g.`] : []),
        ],
      )
    },
  ),

  topic(
    'Atomic Structure',
    'structure of atom|bohr|hydrogen like|hydrogen spectrum|atomic spectra|atom structure',
    ({ int }, d) => {
      const z = int(1, 7),
        a = int(1, 4),
        b = a + int(1, 5),
        E = 13.6 * z * z,
        delta = E * (1 / a ** 2 - 1 / b ** 2)
      const stem = `A one-electron ion or atom has nuclear charge +${z}e. Use the Bohr model with the hydrogen ground-state energy −13.6 eV.`
      if (!d)
        return q(
          `${stem} Find the energy needed to ionise it from n = ${b}, in eV.`,
          E / b ** 2,
          'Ionisation takes the electron to n → ∞.',
          [
            `Eₙ = −13.6Z²/n² eV. The free electron has zero energy.`,
            `Energy required = 13.6 × ${z}²/${b}² ≈ ${f(E / b ** 2)} eV.`,
          ],
        )
      return q(
        `${stem} An electron drops from n = ${b} to n = ${a}. Find the ${d === 1 ? 'energy of the emitted photon in eV' : d === 2 ? 'wavelength in nm, using hc = 1240 eV·nm' : 'ratio of the photon energy to the energy required to ionise this species from n = ' + b}.`,
        d === 1 ? delta : d === 2 ? 1240 / delta : (delta * b * b) / E,
        'The photon carries the difference between the two level energies.',
        [
          'Eₙ = −13.6Z²/n² eV.',
          `Eγ = 13.6 × ${z}² × (1/${a}² − 1/${b}²) ≈ ${f(delta)} eV.`,
          ...(d === 2
            ? [`λ = hc/Eγ, so λ ≈ ${f(1240 / delta)} nm.`]
            : d > 2
              ? [
                  `Divide by 13.6 × ${z}²/${b}². The ratio is ${f((delta * b * b) / E)} to two decimals.`,
                ]
              : []),
        ],
      )
    },
  ),

  topic(
    'Chemical Bonding',
    'bonding|chemical bonds|sigma|pi bonds|hybridisation|hybridization|covalent bonds',
    ({ int }, d) => {
      const a = int(3, 24),
        k = int(1, 6),
        m = d > 1 ? int(2, 10) : 1,
        formula = `C${sub(a)}H${sub(2 * a)}`
      if (!d)
        return q(
          `An acyclic alkene with formula ${formula} contains one double bond. How many σ bonds are there per molecule?`,
          3 * a - 1,
          'Count one σ bond per pair of connected atoms.',
          [
            `The open carbon chain has ${a - 1} C–C σ bonds.`,
            `Add ${2 * a} C–H bonds for a total of ${3 * a - 1} σ bonds.`,
          ],
          [3 * a, 2 * a, 3 * a + 1],
        )
      const sigma = 3 * a - 1,
        pi = k + 2 * m
      return q(
        `A sample contains ${k} mol of an open-chain monoalkene ${formula} and ${m} mol of ethyne (C₂H₂). Find the ${d === 1 ? 'total amount of σ bonds in mol' : d === 2 ? 'ratio of total σ bonds to total π bonds' : 'total amount of σ bonds in mol after complete hydrogenation of both compounds'}.`,
        d === 1 ? k * sigma + 3 * m : d === 2 ? (k * sigma + 3 * m) / pi : k * (sigma + 2) + 5 * m,
        'A double bond has one σ and one π bond. A triple bond has one σ and two π bonds.',
        [
          `Each alkene has ${a - 1} C–C and ${2 * a} C–H σ bonds, plus one π bond. Ethyne has three σ and two π bonds.`,
          `Totals are ${k * sigma + 3 * m} mol σ and ${pi} mol π.`,
          ...(d === 2
            ? [`Ratio = ${k * sigma + 3 * m}/${pi} ≈ ${f((k * sigma + 3 * m) / pi)}.`]
            : d > 2
              ? [
                  `Each π bond replaced adds two C–H bonds. Total σ = ${k * sigma + 3 * m} + 2 × ${pi} = ${k * (sigma + 2) + 5 * m} mol.`,
                ]
              : []),
        ],
      )
    },
  ),

  topic(
    'Solutions',
    'molarity|molality|concentration|colligative properties|freezing point|dilution|solution chemistry',
    ({ int }, d) => {
      const a = int(2, 22),
        b = int(2, 15),
        v = int(2, 10),
        w = int(2, 10)
      if (!d)
        return q(
          `A solution contains ${a / 10} mol of glucose in ${v * 100} mL of solution. What is its molarity in mol/L?`,
          a / v,
          'Convert the final volume to litres.',
          [`Solution volume = ${v / 10} L.`, `M = n/V = ${a / 10}/${v / 10} ≈ ${f(a / v)} mol/L.`],
        )
      if (d === 1)
        return q(
          `Mix ${v * 100} mL of ${a / 10} M NaCl with ${w * 100} mL of ${b / 10} M NaCl. Assuming additive volumes, find the final NaCl concentration in mol/L.`,
          (a * v + b * w) / (10 * (v + w)),
          'Add the moles, then divide by the combined volume.',
          [
            `Total moles = ${(a * v) / 100} + ${(b * w) / 100} = ${(a * v + b * w) / 100} mol.`,
            `Total volume = ${(v + w) / 10} L. Molarity ≈ ${f((a * v + b * w) / (10 * (v + w)))} mol/L.`,
          ],
        )
      const alpha = int(1, 9) / 10,
        i = 1 + 2 * alpha,
        delta = (1.86 * i * a) / (v * 10)
      return q(
        `A dilute aqueous solution contains ${a / 100} mol of CaCl₂ dissolved in ${v * 100} g of water. Its degree of dissociation is ${f(100 * alpha)}%. Take Kf = 1.86 K·kg/mol and assume ideal behaviour. Find the ${d === 2 ? 'freezing point depression in K' : 'mass of glucose in g that would give the same freezing point depression in the same mass of water (M = 180 g/mol)'}.`,
        d === 2 ? delta : i * a * 1.8,
        'Each dissociating formula unit produces three ions.',
        [
          `The van ’t Hoff factor i = 1 + 2α = ${f(i)}.`,
          `ΔTf = iKf × ${a / 100}/${v / 10} ≈ ${f(delta)} K.`,
          ...(d > 2
            ? [
                `Glucose does not dissociate. Required mass = ${f(i)} × ${a / 100} × 180 = ${f(i * a * 1.8)} g.`,
              ]
            : []),
        ],
      )
    },
  ),

  topic(
    'Chemical Equilibrium',
    'equilibrium constant|equilibrium|kc|kp|law of mass action|gaseous equilibrium',
    ({ int }, d) => {
      const a = int(2, 14),
        b = int(2, 13),
        v = int(1, 5),
        x = int(1, a - 1),
        k = (4 * x * x) / (v * (a - x))
      if (!d)
        return q(
          `At equilibrium for A(g) ⇌ 2B(g), [A] = ${a / 10} M and [B] = ${b / 10} M. Find the numerical value of Kc.`,
          (b * b) / (10 * a),
          'The stoichiometric coefficient of B appears as an exponent.',
          ['Kc = [B]²/[A].', `Kc = ${b / 10}²/${a / 10} ≈ ${f((b * b) / (10 * a))}.`],
        )
      const temp = int(3, 7) * 100
      return q(
        `In a ${v} L vessel, ${a} mol of pure A(g) undergoes A(g) ⇌ 2B(g) at ${temp} K. At equilibrium the total amount of gas is ${a + x} mol. Find the numerical value of ${d === 1 ? 'the percentage of A dissociated' : d === 2 ? 'Kc' : 'Kp using R = 0.082 L·atm/(mol·K)'}. Assume ideal gases.`,
        d === 1 ? (x * 100) / a : d === 2 ? k : k * 0.082 * temp,
        'Each mole of A dissociated increases the total by one mole.',
        [
          `The increase is ${x} mol, so ${x} mol of A dissociated. At equilibrium n(A) = ${a - x} and n(B) = ${2 * x} mol.`,
          d === 1
            ? `Percent dissociation = 100 × ${x}/${a} ≈ ${f((100 * x) / a)}%.`
            : `Kc = (${2 * x}/${v})²/(${a - x}/${v}) ≈ ${f(k)}.`,
          ...(d > 2 ? [`Δn = 1. Thus Kp = Kc × RT ≈ ${f(k * 0.082 * temp)}.`] : []),
        ],
      )
    },
  ),
  topic(
    'Chemical Kinetics',
    'kinetics|first order|reaction rate|half life|rate constant',
    ({ int }, d) => {
      const t = int(2, 36),
        n = int(2, 6),
        a = int(1, 8) * 2 ** n
      if (!d)
        return q(
          `A first-order reaction has a half-life of ${t} min. Find its rate constant in units of 10⁻³ min⁻¹. Use ln 2 = 0.693.`,
          693 / t,
          'A first-order half-life is independent of concentration.',
          ['t½ = ln 2 / k.', `1000k = 693/${t} ≈ ${f(693 / t)}.`],
        )
      if (d === 1)
        return q(
          `A first-order decomposition starts with ${a} mmol of A and has a half-life of ${t} min. How many mmol of A remain after ${n * t} min?`,
          a / 2 ** n,
          'Count the elapsed half-lives.',
          [
            `The interval spans ${n * t}/${t} = ${n} half-lives.`,
            `Remaining amount = ${a}/2^${n} = ${a / 2 ** n} mmol.`,
          ],
        )
      const k = int(2, 5)
      return q(
        `In ${t * n} min, a first-order reaction reduces ${a} mmol of reactant to ${a / 2 ** n} mmol. The rate constant is then multiplied by ${k}. How many ${d === 2 ? 'more minutes are needed to consume 75% of the remaining reactant' : 'minutes in total from the start are required to reduce the remaining amount by a further factor of 8'}?`,
        d === 2 ? (2 * t) / k : t * n + (3 * t) / k,
        'A change in rate constant scales the half-life inversely.',
        [
          `The initial amount fell by a factor of ${2 ** n}, spanning ${n} half-lives. Each took ${t} min.`,
          `The new half-life is ${t}/${k} min.`,
          d === 2
            ? `A quarter remains after 2 half-lives, so the extra time is ${f((2 * t) / k)} min to two decimals.`
            : `Three further half-lives are needed. Total time = ${t * n} + ${3 * t}/${k} ≈ ${f(t * n + (3 * t) / k)} min.`,
        ],
      )
    },
  ),

  topic(
    'Electrochemistry',
    'electrolysis|faraday|electrode|electrochemical cell|electrochemical cells|electrolytic cell|electrolytic cells|galvanic cell|galvanic cells|fuel cell|fuel cells',
    ({ int }, d) => {
      const i = int(2, 20),
        t = int(1, 12) * 965,
        y = int(5, 9) / 10,
        n = (i * t) / 96500,
        m = n * 31.75
      if (!d)
        return q(
          `A current of ${i} A flows through a cell for ${t} s. How many moles of electrons pass through the circuit? Use F = 96500 C/mol.`,
          n,
          'Charge is current multiplied by time.',
          [`Q = It = ${i * t} C.`, `n = Q/F = ${i * t}/96500 = ${f(n)} mol.`],
        )
      return q(
        `A copper(II) sulphate solution is electrolysed for ${t} s at ${i} A. Copper deposition has ${d === 1 ? 100 : y * 100}% current efficiency. Find the ${d > 2 ? 'mass of Cu in g that fails to deposit compared with 100% efficiency' : 'mass of Cu deposited in g'}. Use M(Cu) = 63.5 g/mol, F = 96500 C/mol.`,
        d === 1 ? m : d === 2 ? m * y : m * (1 - y),
        'Cu²⁺ needs two electrons to give one atom of copper.',
        [
          `Moles of electrons = It/F = ${f(n)} mol.`,
          `Maximum mass = (${f(n)}/2) × 63.5 g.`,
          ...(d >= 2
            ? [
                `Multiply by ${d > 2 ? f(1 - y) : y} to get approximately ${f(d > 2 ? m * (1 - y) : m * y)} g.`,
              ]
            : [`This gives about ${f(m)} g.`]),
        ],
      )
    },
  ),

  topic(
    'Ionic Equilibrium',
    'ph|acid base|neutralisation|neutralization|strong acid|poh|ionic equilibria',
    ({ int }, d) => {
      const a = int(1, 30),
        v = int(2, 8),
        w = int(1, 5),
        b = int(1, 10),
        h = a * v,
        oh = b * w
      if (!d)
        return q(
          `An ideal dilute HCl solution has [H⁺] = ${a} × 10⁻⁴ M. Find its pH.`,
          4 - Math.log10(a),
          'pH is the negative base-10 logarithm of the hydrogen ion concentration.',
          [`pH = −log₁₀(${a} × 10⁻⁴).`, `pH = 4 − log₁₀(${a}) ≈ ${f(4 - Math.log10(a))}.`],
        )
      const total = v + w + (d > 1 ? 5 : 0),
        c = Math.abs(h - oh) / (1000 * total),
        ph = h === oh ? 7 : h > oh ? -Math.log10(c) : 14 + Math.log10(c)
      return q(
        `Mix ${v * 10} mL of ${a / 1000} M HCl and ${w * 10} mL of ${b / 1000} M NaOH${d > 1 ? ' with 50 mL of water' : ''} at 25 °C. Assume additive volumes, complete dissociation and pKw = 14. Find the ${d > 2 ? 'pOH' : 'pH'}.`,
        d > 2 ? 14 - ph : ph,
        'Neutralise equal moles of strong acid and base before finding the excess concentration.',
        [
          `H⁺ supplied = ${h * 10} μmol. OH⁻ supplied = ${oh * 10} μmol. Total volume = ${total * 10} mL.`,
          h === oh
            ? 'Equal amounts neutralise exactly. The solution has pH = pOH = 7.'
            : `Excess ${h > oh ? 'H⁺' : 'OH⁻'} concentration = ${Math.abs(h - oh)}/${total * 1000} M. Its negative base-10 logarithm is ${f(-Math.log10(c))} to two decimals.`,
          `Since pH + pOH = 14, pH ≈ ${f(ph)} and pOH ≈ ${f(14 - ph)}.`,
        ],
      )
    },
  ),

  topic(
    'Hydrocarbons',
    'organic chemistry|organic|alkanes|combustion|hydrocarbon|alkane|alkene|goc',
    ({ int }, d) => {
      const n = int(2, 24),
        k = int(2, 10),
        m = int(1, 8),
        o = (3 * n + 1) / 2
      if (!d)
        return q(
          `How many hydrogen atoms are there in one molecule of an acyclic saturated hydrocarbon with ${n} carbon atoms?`,
          2 * n + 2,
          'Use the general formula for an alkane.',
          [
            'The molecular formula is CₙH₂ₙ₊₂.',
            `There are 2 × ${n} + 2 = ${2 * n + 2} hydrogen atoms.`,
          ],
        )
      if (d === 1)
        return q(
          `How many moles of O₂ are needed to completely burn ${k} mol of the alkane C${sub(n)}H${sub(2 * n + 2)} to CO₂ and H₂O?`,
          k * o,
          'Balance carbon and hydrogen first.',
          [
            `One mole yields ${n} mol of CO₂ and ${n + 1} mol of H₂O.`,
            `This needs (2 × ${n} + ${n + 1})/2 mol O₂ per mole. Total O₂ = ${k * o} mol.`,
          ],
        )
      return q(
        `Burning ${k + m} mol of a mixture of methane and ethane completely yields ${k + 2 * m} mol of CO₂. Find the amount of ${d === 2 ? 'water produced' : 'oxygen consumed'} in mol.`,
        d === 2 ? 2 * k + 3 * m : 2 * k + 3.5 * m,
        'Each ethane molecule produces one more CO₂ molecule than methane.',
        [
          `Subtracting the mole count of the mixture from the CO₂ count gives ${m} mol ethane and ${k} mol methane.`,
          d === 2
            ? `Water produced = 2 × ${k} + 3 × ${m} = ${2 * k + 3 * m} mol.`
            : `O₂ required = 2 × ${k} + 3.5 × ${m} = ${2 * k + 3.5 * m} mol.`,
        ],
      )
    },
  ),

  topic(
    'Chemical Thermodynamics',
    'thermochemistry|enthalpy|gibbs|hess law|entropy|thermodynamics',
    ({ int }, d) => {
      const a = int(2, 12),
        b = int(3, 14),
        T = int(3, 12) * 100,
        H = a * 10,
        S = b * 10
      if (!d)
        return q(
          `A reaction at constant pressure releases ${a * b} kJ as ${a} mol of reactant are consumed. Only expansion work occurs. Find the signed enthalpy change per mol of reactant in kJ/mol.`,
          -b,
          'An exothermic process has a negative enthalpy change.',
          [
            `At constant pressure ΔH = qₚ = −${a * b} kJ.`,
            `Per mole this is −${a * b}/${a} = −${b} kJ/mol.`,
          ],
        )
      const G = H - (T * S) / 1000
      return q(
        `At ${T} K a reaction has ΔH° = ${H} kJ/mol and ${d > 1 ? `ΔG° = ${G} kJ/mol` : `ΔS° = ${S} J/(mol·K)`}. Assuming ΔH° and ΔS° are temperature independent, find ${d === 1 ? 'ΔG° in kJ/mol' : d === 2 ? 'the temperature in K where ΔG° = 0' : 'ΔG° in kJ/mol at twice the given temperature'}.`,
        d === 1 ? G : d === 2 ? (H * 1000) / S : 2 * G - H,
        'Use consistent energy units in the Gibbs equation.',
        [
          'ΔG° = ΔH° − TΔS°.',
          d === 1
            ? `ΔG° = ${H} − ${T} × ${S}/1000 = ${G} kJ/mol.`
            : `ΔS° = (${H} − (${G}))/${T} = ${S / 1000} kJ/(mol·K).`,
          ...(d === 2
            ? [`At equilibrium under standard conditions T = ΔH°/ΔS° ≈ ${f((H * 1000) / S)} K.`]
            : d > 2
              ? [`At ${T * 2} K, ΔG° = ${H} − ${2 * T} × ${S / 1000} = ${2 * G - H} kJ/mol.`]
              : []),
        ],
      )
    },
  ),
]
