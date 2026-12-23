import { topic, problem as q, fmt as f, sup } from './core.js'

const choose = (n, k) => {
  let result = 1
  for (let i = 1; i <= k; i++) result = (result * (n + 1 - i)) / i
  return result
}

export const maths = [
  topic(
    'Quadratic Equations',
    'quadratic|quadratics|roots of equation|polynomials|quadratic equation',
    ({ int }, d) => {
      const a = int(1, 13),
        b = a + int(1, 9),
        s = a + b,
        p = a * b
      const expr = ['α + β', 'α² + β²', 'α³ + β³', 'α²/β + β²/α'][d],
        cube = s ** 3 - 3 * s * p
      return q(
        `If α and β are the roots of x² − ${s}x + ${p} = 0, find ${expr}.`,
        [s, s * s - 2 * p, cube, cube / p][d],
        'Use the sum and product of roots without solving for each root.',
        [
          'For Ax² + Bx + C = 0, the sum is −B/A and the product is C/A.',
          `Here α + β = ${s} and αβ = ${p}.`,
          ...(d === 1
            ? [`α² + β² = (α + β)² − 2αβ = ${s * s - 2 * p}.`]
            : d > 1
              ? [`α³ + β³ = (α + β)³ − 3αβ(α + β) = ${cube}.`]
              : []),
          ...(d > 2
            ? [
                `Use a common denominator. The result is (α³ + β³)/(αβ) = ${cube}/${p} ≈ ${f(cube / p)}.`,
              ]
            : []),
        ],
        [p, s * s, s * s - p],
      )
    },
  ),

  topic(
    'Definite Integrals',
    'integration|definite integration|integrals|integral|area under the curve|integrate|definite integral|integral calculus',
    ({ int }, d) => {
      const a = int(2, 10),
        n = int(2, 5),
        b = int(1, 8),
        c = int(1, 10)
      if (!d)
        return q(
          `Evaluate the definite integral of ${a}x${sup(n)} + ${c} from x = 0 to x = ${b}.`,
          (a * b ** (n + 1)) / (n + 1) + c * b,
          'Apply the power rule separately to each term.',
          [
            `An antiderivative is ${a}x${sup(n + 1)}/${n + 1} + ${c}x.`,
            `Subtracting its value at 0 from its value at ${b} gives ${a * b ** (n + 1)}/${n + 1} + ${c * b} ≈ ${f((a * b ** (n + 1)) / (n + 1) + c * b)}.`,
          ],
        )
      if (d === 1)
        return q(
          `Find the integral of |x − ${a}| from x = 0 to x = ${a + b}.`,
          (a * a + b * b) / 2,
          'Split the integral where the expression in the absolute value is zero.',
          [
            `On [0, ${a}], integrate ${a} − x. This gives ${(a * a) / 2}.`,
            `On [${a}, ${a + b}], integrate x − ${a}. This gives ${(b * b) / 2}.`,
            `The total area is ${(a * a + b * b) / 2}.`,
          ],
        )
      const L = a + b,
        power = d === 2 ? 0 : 2,
        result = L ** (power + 1) / (2 * (power + 1))
      return q(
        `For 0 ≤ x ≤ ${L}, let g(x) = x${sup(n)}/[x${sup(n)} + (${L} − x)${sup(n)}]. Find the integral of ${d === 2 ? 'g(x)' : `(x − ${L / 2})² g(x)`} from 0 to ${L}.`,
        d === 2 ? result : result / 4,
        `Replace x by ${L} − x and add the two integrals.`,
        [
          `By symmetry g(x) + g(${L} − x) = 1.`,
          d === 2
            ? `Thus twice the integral is the length ${L}. The result is ${L / 2}.`
            : `The weight (x − ${L / 2})² is unchanged by reflection. Twice the integral is the integral of this weight, ${L}³/12.`,
          ...(d > 2 ? [`Divide by 2 to get ${L}³/24 ≈ ${f(result / 4)}.`] : []),
        ],
      )
    },
  ),

  topic(
    'Differentiation',
    'derivative|derivatives|differential calculus|differentiate|application of derivatives|aod|differentiability|chain rule',
    ({ int }, d) => {
      const a = int(2, 8),
        b = int(1, 7),
        c = int(1, 4),
        n = int(2, 4),
        x = a * c + b
      if (!d)
        return q(
          `For f(x) = ${a}x${sup(n)} + ${b}x, find f′(${c}).`,
          a * n * c ** (n - 1) + b,
          'Differentiate each power, then substitute the value.',
          [
            `f′(x) = ${a * n}x${n > 2 ? sup(n - 1) : ''} + ${b}.`,
            `At x = ${c}, f′(x) = ${a * n * c ** (n - 1) + b}.`,
          ],
        )
      if (d === 1)
        return q(
          `If y = (${a}x + ${b})${sup(n)}, find dy/dx at x = ${c}.`,
          a * n * x ** (n - 1),
          'Use the chain rule, including the derivative of the inner expression.',
          [
            `dy/dx = ${a * n}(${a}x + ${b})${n > 2 ? sup(n - 1) : ''}.`,
            `Substituting x = ${c} gives ${a * n} × ${x}^${n - 1} = ${a * n * x ** (n - 1)}.`,
          ],
        )
      const z = a * c * c + b * c,
        dz = 2 * a * c + b,
        ans = (2 * a * z + b) * dz,
        second = 2 * a * (dz * dz + 2 * a * z + b)
      return q(
        `Let f(x) = ${a}x² + ${b}x and g(x) = f(f(x)). Evaluate g${d === 2 ? '′' : '″'}(${c}).`,
        d === 2 ? ans : second,
        'Apply the chain rule to the composition before substituting.',
        [
          `f′(x) = ${2 * a}x + ${b}. Thus f(${c}) = ${z} and f′(${c}) = ${dz}.`,
          `g′(x) = f′(f(x))f′(x), so g′(${c}) = ${2 * a * z + b} × ${dz} = ${ans}.`,
          ...(d > 2
            ? [
                `Differentiate the product. g″(${c}) = ${2 * a} × ${dz}² + ${2 * a * z + b} × ${2 * a} = ${second}.`,
              ]
            : []),
        ],
      )
    },
  ),

  topic('Limits', 'limit|continuity|limits and continuity|lhospital', ({ int }, d) => {
    const a = int(2, 15),
      b = int(2, 14)
    if (!d)
      return q(
        `Evaluate lim as x → ${a} of (x² − ${a * a})/(x − ${a}).`,
        2 * a,
        'Factor the difference of squares.',
        [`For x ≠ ${a}, cancel x − ${a} to leave x + ${a}.`, `Taking x → ${a} gives ${2 * a}.`],
      )
    if (d === 1)
      return q(
        `Evaluate lim as x → 0 of sin(${a}x)/tan(${b}x), with angles in radians.`,
        a / b,
        'Use the small-angle limits for sine and tangent.',
        [
          `sin(${a}x)/(${a}x) → 1 and tan(${b}x)/(${b}x) → 1.`,
          `The remaining factor is ${a}/${b} ≈ ${f(a / b)}.`,
        ],
      )
    const ans = d === 2 ? (a * a) / (2 * b) : a ** 3 / (6 * b)
    return q(
      `Evaluate lim as x → 0 of ${d === 2 ? `[1 − cos(${a}x)]/(${b}x²)` : `[${a}x − sin(${a}x)]/(${b}x³)`}. Use radians.`,
      ans,
      'Look for the first non-zero term in the expansion of the numerator.',
      [
        d === 2
          ? 'As z → 0, 1 − cos z has leading term z²/2.'
          : 'As z → 0, z − sin z has leading term z³/6.',
        `Substitute z = ${a}x and cancel the common power of x. The limit is ${d === 2 ? a ** 2 : a ** 3}/${d === 2 ? 2 * b : 6 * b} ≈ ${f(ans)}.`,
      ],
    )
  }),

  topic(
    'Probability',
    'conditional probability|probabilities|bayes|random selection|balls|probablity',
    ({ int }, d) => {
      const a = int(2, 14),
        b = int(2, 13),
        n = a + b,
        both = a * (a - 1),
        total = n * (n - 1),
        one = 2 * a * b
      if (!d)
        return q(
          `A bag contains ${a} red and ${b} blue balls. What is the probability, as a percentage, that one uniformly random draw is red?`,
          (100 * a) / n,
          'Count favourable balls and divide by the total.',
          [
            `There are ${n} balls with ${a} red.`,
            `Percentage = 100 × ${a}/${n} ≈ ${f((100 * a) / n)}%.`,
          ],
        )
      const denominator = d > 1 ? both + one : total,
        numerator = d > 2 ? one : both
      return q(
        `Two balls are drawn uniformly without replacement from a bag of ${a} red and ${b} blue balls. ${d > 1 ? 'Given that at least one is red, what' : 'What'} is the probability, as a percentage, that ${d > 2 ? 'exactly one is red' : 'both are red'}?`,
        (100 * numerator) / denominator,
        'Count ordered pairs. If there is a condition, restrict the sample space first.',
        [
          `There are ${total} ordered pairs, of which ${both} are red–red and ${one} contain one of each colour.`,
          ...(d > 1
            ? [
                `Exclude blue–blue pairs. The conditional sample space has ${denominator} ordered pairs.`,
              ]
            : []),
          `Percentage = 100 × ${numerator}/${denominator} ≈ ${f((100 * numerator) / denominator)}%.`,
        ],
      )
    },
  ),

  topic(
    'Matrices & Determinants',
    'matrix|matrices|determinants|determinant|linear algebra|adjoint|inverse matrix',
    ({ int }, d) => {
      const a = int(2, 10),
        b = int(1, 6),
        c = int(1, 6),
        e = int(2, 11),
        det = a * e - b * c,
        k = int(2, 6)
      const stem = `The two rows of A are (${a}, ${b}) and (${c}, ${e}).`
      const expr = [
        'det(A)',
        `det(${k}A)`,
        `det(A² + ${k}A)`,
        `det(A² + ${k}A + I), where I is the identity matrix`,
      ][d]
      const shifted = (a + k) * (e + k) - b * c,
        p = a + e + k,
        r = 1 - det
      return q(
        `${stem} Find ${expr}.`,
        [det, k * k * det, det * shifted, p * p * det + p * r * (a + e) + r * r][d],
        [
          'For a 2 × 2 matrix subtract the product of the off-diagonal entries from the product of the diagonal entries.',
          'Multiplying both rows by k scales the determinant by k².',
          'Factor the matrix expression, then multiply the determinants.',
          'Apply the Cayley–Hamilton identity for a 2 × 2 matrix.',
        ][d],
        [
          'For rows (a, b) and (c, d), the determinant is ad − bc.',
          `det(A) = ${a} × ${e} − ${b} × ${c} = ${det}.`,
          ...[
            [],
            [`Both rows are scaled. The determinant is ${k}² × (${det}) = ${k * k * det}.`],
            [
              `A² + ${k}A = A(A + ${k}I), with det(A + ${k}I) = ${shifted}.`,
              `The product of the determinants is ${det * shifted}.`,
            ],
            [
              `A² = tr(A)A − det(A)I. The expression becomes pA + rI with p = ${p}, r = ${r}.`,
              `det(pA + rI) = p²det(A) + pr tr(A) + r² = ${p * p * det + p * r * (a + e) + r * r}.`,
            ],
          ][d],
        ],
      )
    },
  ),
  topic(
    'Sequences & Series',
    'progressions|arithmetic progression|geometric progression|sequences|series|sequence|ap|gp|sequences and series',
    ({ int }, d) => {
      const a = int(2, 18),
        r = int(2, 9),
        n = int(5, 20),
        t = a + (n - 1) * r,
        s = (n * (a + t)) / 2
      if (d < 2)
        return q(
          `An arithmetic progression starts with ${a}, ${a + r}, ${a + 2 * r}, … . Find ${d ? `the sum of the first ${n} terms` : `term number ${n}`}.`,
          d ? s : t,
          'Find the common difference and then the last required term.',
          [
            `Common difference = ${r}.`,
            `Term ${n} = ${a} + ${n - 1} × ${r} = ${t}.`,
            ...(d ? [`Sum = ${n}(${a} + ${t})/2 = ${s}.`] : []),
          ],
        )
      const k = int(2, 5),
        u = a + (k - 1) * r,
        v = a + (k + 3) * r
      return q(
        `In an arithmetic progression, term ${k} is ${u} and term ${k + 4} is ${v}. Find the sum of ${d > 2 ? `terms ${n + 1} through ${2 * n} inclusive` : `the first ${n} terms`}.`,
        d > 2 ? s + n * n * r : s,
        'Subtract the two known terms to find the common difference.',
        [
          `d = (${v} − ${u})/4 = ${r}. The first term is ${u} − ${k - 1} × ${r} = ${a}.`,
          `Sₙ = n[2a + (n − 1)d]/2, so the first ${n} terms sum to ${s}.`,
          ...(d > 2
            ? [
                `The next ${n} terms each increase by ${n * r} over the corresponding earlier term. The sum is ${s + n * n * r}.`,
              ]
            : []),
        ],
      )
    },
  ),

  topic(
    'Permutations & Combinations',
    'permutations|permutation|combination|combinations|combinatorics|p and c|pnc|selection|counting',
    ({ int }, d) => {
      const a = int(4, 10),
        b = int(4, 11),
        m = int(2, 4),
        n = int(1, 3)
      if (!d)
        return q(
          `How many different committees of ${m} students can be selected from ${a + b} distinct students?`,
          choose(a + b, m),
          'The order of members does not matter.',
          [`Use C(n,r) = n!/[r!(n − r)!].`, `C(${a + b}, ${m}) = ${choose(a + b, m)}.`],
        )
      const ways = choose(a, m) * choose(b, n),
        fewer = choose(a - 2, m - 2) * choose(b, n)
      return q(
        `From ${a} juniors and ${b} seniors, select ${m} juniors and ${n} seniors for a committee. ${d === 2 ? 'Two specified juniors cannot both serve. ' : d === 3 ? 'Exactly one of two specified juniors must serve. ' : ''}How many committees are possible?`,
        d === 1 ? ways : d === 2 ? ways - fewer : 2 * choose(a - 2, m - 1) * choose(b, n),
        'Choose the juniors and seniors independently, accounting for restrictions.',
        [
          `The seniors can be chosen in C(${b}, ${n}) = ${choose(b, n)} ways.`,
          d < 3
            ? `Without restrictions, there are C(${a}, ${m}) × ${choose(b, n)} = ${ways} committees.`
            : `Pick one of the pair, then ${m - 1} of the remaining ${a - 2} juniors. Total = 2 × ${choose(a - 2, m - 1)} × ${choose(b, n)} = ${2 * choose(a - 2, m - 1) * choose(b, n)}.`,
          ...(d === 2
            ? [
                `Subtract ${fewer} committees containing both specified juniors. This leaves ${ways - fewer}.`,
              ]
            : []),
        ],
      )
    },
  ),

  topic(
    'Trigonometry',
    'trig|trigonometric functions|trigonometric equations|trigonometric identities|sine|cosine|sin|cos|tan',
    ({ int }, d) => {
      const a = int(1, 15),
        b = int(1, 14),
        h = a * a + b * b,
        s = (2 * a * b) / h,
        c = (b * b - a * a) / h
      return q(
        `For an acute angle θ, tan θ = ${a}/${b}. Evaluate ${['sin² θ', 'sin 2θ', 'cos 4θ', 'sin 4θ'][d]}.`,
        [(a * a) / h, s, c * c - s * s, 2 * s * c][d],
        'Construct a right triangle with the given ratio and use double-angle identities.',
        [
          'Use tan θ = opposite/adjacent to label a right triangle.',
          `The hypotenuse squared is ${h}. Thus sin² θ = ${a * a}/${h} ≈ ${f((a * a) / h)}.`,
          ...(d ? [`sin 2θ = 2sin θ cos θ = ${2 * a * b}/${h} ≈ ${f(s)}.`] : []),
          ...(d >= 2
            ? [
                `cos 2θ = cos² θ − sin² θ = ${b * b - a * a}/${h}.`,
                d === 2
                  ? `cos 4θ = cos² 2θ − sin² 2θ ≈ ${f(c * c - s * s)}.`
                  : `sin 4θ = 2 sin 2θ cos 2θ ≈ ${f(2 * s * c)}.`,
              ]
            : []),
        ],
      )
    },
  ),

  topic('Complex Numbers', 'complex number|complex|modulus|argand|imaginary numbers', ({ int }, d) => {
    const a = int(1, 10),
      b = int(1, 12),
      k = int(1, 8),
      h = a * a + b * b
    return q(
      `Let z = ${a} + ${b}i, where i² = −1. Find ${['|z|²', 'the real part of z²', `the imaginary part of (z + ${k})/z`, `the real part of (z + ${k})/z²`][d]}.`,
      [h, a * a - b * b, (-k * b) / h, a / h + (k * (a * a - b * b)) / h ** 2][d],
      'Write 1/z using the complex conjugate and squared modulus.',
      [
        'The product of z and its conjugate equals the sum of squares of its real and imaginary parts.',
        `Multiplying by the conjugate gives |z|² = ${a}² + ${b}² = ${h}.`,
        ...(d === 1 ? [`Expand z². Its real part is ${a * a} − ${b * b} = ${a * a - b * b}.`] : []),
        ...(d >= 2
          ? [
              `1/z = (${a} − ${b}i)/${h}.`,
              d === 2
                ? `The expression is 1 + ${k}/z. Its imaginary part is −${k * b}/${h} ≈ ${f((-k * b) / h)}.`
                : `In 1/z + ${k}/z² the real part is ${a}/${h} + (${k * (a * a - b * b)})/${h}² ≈ ${f(a / h + (k * (a * a - b * b)) / h ** 2)}.`,
            ]
          : []),
      ],
    )
  }),

  topic(
    'Coordinate Geometry',
    'straight lines|line equation|coordinate|circles|circle|distance formula|analytic geometry',
    ({ int }, d) => {
      const a = int(2, 8),
        b = int(1, 9),
        k = int(2, 9),
        r = int(2, 10),
        h = a * a + b * b
      if (!d)
        return q(
          `Find the squared distance between (${a}, ${b}) and (${a + k}, ${b + r}).`,
          k * k + r * r,
          'Use the horizontal and vertical differences.',
          [`Δx = ${k} and Δy = ${r}.`, `Distance squared = ${k}² + ${r}² = ${k * k + r * r}.`],
        )
      if (d === 1)
        return q(
          `Find the perpendicular distance from (${a}, ${b}) to the line ${a}x + ${b}y + ${k} = 0.`,
          (h + k) / Math.sqrt(h),
          'Divide the absolute line expression evaluated at the point by the length of the normal.',
          [
            `The numerator is |${a * a} + ${b * b} + ${k}| = ${h + k}.`,
            `Distance = ${h + k}/√${h} ≈ ${f((h + k) / Math.sqrt(h))}.`,
          ],
        )
      const R = r * r + k * k,
        L = 2 * Math.sqrt(R - (k * k) / h)
      return q(
        `The line ${a}x + ${b}y = ${k} intersects the circle x² + y² = ${R} at P and Q. Find the ${d === 2 ? 'length of chord PQ' : 'area of triangle OPQ, where O is the origin'}.`,
        d === 2 ? L : (L * k) / Math.sqrt(h) / 2,
        'The perpendicular from the centre bisects the chord.',
        [
          `The perpendicular distance from O to PQ is d = ${k}/√${h}.`,
          `PQ = 2√(${R} − d²) ≈ ${f(L)}.`,
          ...(d > 2 ? [`Area = PQ × d/2 ≈ ${f((L * k) / Math.sqrt(h) / 2)}.`] : []),
        ],
      )
    },
  ),

  topic('Vector Algebra', 'vectors|vector|dot product|cross product|3d geometry|3d', ({ int }, d) => {
    const a = int(2, 12),
      b = int(2, 10),
      c = int(1, 8),
      u = a * a + 1,
      v = b * b + c * c,
      dot = a * c + b,
      area = u * v - dot * dot
    return q(
      `Let u = (${a}, 1, 0) and v = (${c}, ${b}, 0). Find ${['u · v', '|u × v|', 'the squared length of the projection of v on u', 'the minimum value of |v − tu|² for real t'][d]}.`,
      [dot, Math.sqrt(area), (dot * dot) / u, area / u][d],
      'Calculate the dot product and the two squared lengths.',
      [
        'For the dot product, multiply corresponding components and add.',
        `u · v = ${a * c} + ${b} = ${dot}, |u|² = ${u}, |v|² = ${v}.`,
        ...[
          [],
          [`|u × v| = √(|u|²|v|² − (u · v)²) = √${area} = ${Math.sqrt(area)}.`],
          [
            `The projected length squared is (u · v)²/|u|² = ${dot * dot}/${u} ≈ ${f((dot * dot) / u)}.`,
          ],
          [
            `The minimum occurs when v − tu is perpendicular to u, so t = ${dot}/${u}.`,
            `The minimum is |v|² − (u · v)²/|u|² = ${area}/${u} ≈ ${f(area / u)}.`,
          ],
        ][d],
      ],
    )
  }),
]
