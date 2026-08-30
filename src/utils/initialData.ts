import { Subject, Flashcard, ErrorLogItem, TestRecord } from "../types";

export const DEFAULT_SUBJECT_SETS: Record<string, Subject[]> = {
  class9: [
    { id: "math_9", name: "Mathematics", code: "MA", totalChapters: 15 },
    { id: "science_9", name: "Science", code: "SC", totalChapters: 15 },
    { id: "sst_9", name: "Social Science", code: "SS", totalChapters: 20 },
    { id: "english_9", name: "English", code: "EN", totalChapters: 10 },
    { id: "hindi_9", name: "Hindi", code: "HI", totalChapters: 10 }
  ],
  class10: [
    { id: "math_10", name: "Mathematics", code: "MA", totalChapters: 15 },
    { id: "science_10", name: "Science", code: "SC", totalChapters: 16 },
    { id: "sst_10", name: "Social Science", code: "SS", totalChapters: 20 },
    { id: "english_10", name: "English", code: "EN", totalChapters: 10 },
    { id: "hindi_10", name: "Hindi", code: "HI", totalChapters: 10 }
  ],
  class11_PCM: [
    { id: "physics_11", name: "Physics", code: "PH", totalChapters: 15 },
    { id: "chemistry_11", name: "Chemistry", code: "CH", totalChapters: 14 },
    { id: "math_11", name: "Mathematics", code: "MA", totalChapters: 16 },
    { id: "english_11", name: "English", code: "EN", totalChapters: 10 }
  ],
  class11_General: [
    { id: "math_11", name: "Mathematics", code: "MA", totalChapters: 16 },
    { id: "accounts_11", name: "Accountancy", code: "AC", totalChapters: 12 },
    { id: "eco_11", name: "Economics", code: "EC", totalChapters: 12 },
    { id: "english_11", name: "English", code: "EN", totalChapters: 10 }
  ],
  class12_PCM: [
    { id: "physics_12", name: "Physics", code: "PH", totalChapters: 14 },
    { id: "chemistry_12", name: "Chemistry", code: "CH", totalChapters: 10 },
    { id: "math_12", name: "Mathematics", code: "MA", totalChapters: 13 },
    { id: "english_12", name: "English", code: "EN", totalChapters: 10 }
  ],
  class12_General: [
    { id: "math_12", name: "Mathematics", code: "MA", totalChapters: 13 },
    { id: "accounts_12", name: "Accountancy", code: "AC", totalChapters: 12 },
    { id: "eco_12", name: "Economics", code: "EC", totalChapters: 12 },
    { id: "english_12", name: "English", code: "EN", totalChapters: 10 }
  ]
};

export const CHAPTER_MAP: Record<string, string[]> = {
  math_9: ["Number Systems", "Polynomials", "Coordinate Geometry", "Linear Equations", "Lines and Angles", "Triangles", "Quadrilaterals", "Circles", "Heron's Formula", "Surface Areas and Volumes", "Statistics"],
  science_9: ["Matter in Our Surroundings", "Is Matter Around Us Pure", "Atoms and Molecules", "Structure of the Atom", "The Fundamental Unit of Life", "Tissues", "Motion", "Force and Laws of Motion", "Gravitation", "Work and Energy", "Sound", "Improvement in Food Resources"],
  sst_9: ["The French Revolution", "Socialism in Europe", "Nazism", "India - Size and Location", "Physical Features of India", "Drainage", "Climate", "What is Democracy?", "Constitutional Design", "Electoral Politics", "The Story of Village Palampur", "People as Resource", "Poverty as a Challenge"],
  english_9: ["Beehive Prose", "Beehive Poetry", "Moments Supplementary", "Grammar & Writing"],
  hindi_9: ["गद्य (Prose)", "काव्य (Poetry)", "कृतिका (Supplementary)", "व्याकरण (Grammar)"],

  math_10: ["Real Numbers", "Polynomials", "Pair of Linear Equations", "Quadratic Equations", "Arithmetic Progressions", "Triangles", "Coordinate Geometry", "Introduction to Trigonometry", "Applications of Trigonometry", "Circles", "Areas Related to Circles", "Surface Areas and Volumes", "Statistics", "Probability"],
  science_10: ["Chemical Reactions and Equations", "Acids, Bases and Salts", "Metals and Non-metals", "Carbon and its Compounds", "Life Processes", "Control and Coordination", "How do Organisms Reproduce?", "Heredity", "Light Reflection and Refraction", "Human Eye and Colourful World", "Electricity", "Magnetic Effects of Electric Current", "Our Environment"],
  sst_10: ["The Rise of Nationalism in Europe", "Nationalism in India", "The Making of a Global World", "Resources and Development", "Water Resources", "Agriculture", "Minerals and Energy Resources", "Manufacturing Industries", "Power Sharing", "Federalism", "Political Parties", "Outcomes of Democracy", "Development", "Sectors of the Indian Economy"],
  english_10: ["First Flight Prose", "First Flight Poetry", "Footprints Without Feet", "Grammar & Writing"],
  hindi_10: ["गद्य (Prose)", "काव्य (Poetry)", "कृतिका (Supplementary)", "व्याकरण (Grammar)"],

  physics_11: ["Physical World & Measurement", "Kinematics", "Laws of Motion", "Work, Energy & Power", "Motion of System of Particles", "Gravitation", "Properties of Bulk Matter", "Thermodynamics", "Behavior of Perfect Gases", "Oscillations & Waves"],
  chemistry_11: ["Some Basic Concepts", "Structure of Atom", "Classification of Elements", "Chemical Bonding", "Thermodynamics", "Equilibrium", "Redox Reactions", "Organic Chemistry Basic Principles", "Hydrocarbons"],
  math_11: ["Sets", "Relations & Functions", "Trigonometric Functions", "Complex Numbers", "Linear Inequalities", "Permutations & Combinations", "Binomial Theorem", "Sequences & Series", "Straight Lines", "Conic Sections", "Introduction to 3D", "Limits & Derivatives", "Statistics", "Probability"],
  english_11: ["Hornbill Prose", "Hornbill Poetry", "Snapshots", "Writing Skills"],
  accounts_11: ["Introduction to Accounting", "Theory Base of Accounting", "Recording of Transactions", "Bank Reconciliation", "Depreciation", "Trial Balance", "Financial Statements"],
  eco_11: ["Introduction to Microeconomics", "Consumer Equilibrium", "Producer Behavior", "Forms of Market", "Statistics for Economics"],

  physics_12: ["Electric Charges & Fields", "Electrostatic Potential", "Current Electricity", "Moving Charges & Magnetism", "Magnetism & Matter", "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves", "Ray Optics", "Wave Optics", "Dual Nature of Radiation", "Atoms", "Nuclei", "Semiconductor Electronics"],
  chemistry_12: ["Solutions", "Electrochemistry", "Chemical Kinetics", "d & f Block Elements", "Coordination Compounds", "Haloalkanes & Haloarenes", "Alcohols, Phenols & Ethers", "Aldehydes, Ketones & Carboxylic Acids", "Amines", "Biomolecules"],
  math_12: ["Relations & Functions", "Inverse Trigonometric Functions", "Matrices", "Determinants", "Continuity & Differentiability", "Application of Derivatives", "Integrals", "Application of Integrals", "Differential Equations", "Vector Algebra", "Three Dimensional Geometry", "Linear Programming", "Probability"],
  english_12: ["Flamingo Prose", "Flamingo Poetry", "Vistas", "Writing Skills"],
  accounts_12: ["Partnership Fundamentals", "Goodwill", "Reconstitution of Partnership", "Dissolution of Partnership", "Share Capital", "Issue of Debentures", "Financial Statements of a Company", "Cash Flow Statement"],
  eco_12: ["National Income", "Money & Banking", "Determination of Income", "Government Budget", "Balance of Payments", "Indian Economy on the Eve of Independence", "Economic Reforms"]
};

export const INITIAL_FORMULAS: Record<string, string[]> = {
  physics_12: [
    "Coulomb's Law: F = (1 / 4πε₀) · (|q₁q₂| / r²)",
    "Electric Field: E = F / q = (1 / 4πε₀) · (q / r²)",
    "Gauss's Law: ∮ E · dA = q_enclosed / ε₀",
    "Capacitance: C = Q / V = ε₀A / d (Parallel Plate)",
    "Ohm's Law: V = IR, Current Density: J = σE = nevd",
    "Biot-Savart Law: dB = (μ₀ / 4π) · (I dl × r̂) / r²",
    "Faraday's Law: ε = -dΦ_B / dt",
    "Photoelectric Equation: E = hν = W₀ + KE_max = hν₀ + ½mv²_max",
    "de Broglie Wavelength: λ = h / p = h / (mv)",
  ],
  math_12: [
    "Derivative of sin(x) = cos(x), cos(x) = -sin(x), tan(x) = sec²(x)",
    "Integration by Parts: ∫ u v dx = u ∫ v dx - ∫ (u' ∫ v dx) dx",
    "Matrix Inverse: A⁻¹ = (1 / |A|) · adj(A)",
    "Dot Product: a · b = |a||b| cos(θ), Cross Product: |a × b| = |a||b| sin(θ)",
    "Bayes' Theorem: P(A|B) = [P(B|A) · P(A)] / P(B)",
  ],
  chemistry_12: [
    "Raoult's Law: P_A = P°_A · x_A",
    "Nernst Equation: E_cell = E°_cell - (0.0591 / n) · log(Q) at 298K",
    "Arrhenius Equation: k = A · e^(-E_a / RT)",
    "First Order Kinetics: k = (2.303 / t) · log([A]₀ / [A]), t_1/2 = 0.693 / k",
    "Osmotic Pressure: π = CRT = (n / V)RT",
  ],
  science_10: [
    "Mirror Formula: 1/f = 1/v + 1/u, Magnification: m = -v/u = h'/h",
    "Lens Formula: 1/f = 1/v - 1/u, Magnification: m = v/u = h'/h",
    "Ohm's Law: V = IR, Electrical Power: P = VI = I²R = V² / R",
    "Joule's Law of Heating: H = I²Rt",
    "Resistors in Series: R_eq = R₁ + R₂ + ..., Parallel: 1/R_eq = 1/R₁ + 1/R₂ + ...",
  ],
  math_10: [
    "Quadratic Formula: x = (-b ± √(b² - 4ac)) / (2a)",
    "AP nth Term: a_n = a + (n - 1)d, Sum: S_n = (n/2)[2a + (n - 1)d]",
    "Distance Formula: d = √((x₂ - x₁)² + (y₂ - y₁)²)",
    "Trigonometric Identity: sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ",
    "Sphere Volume: (4/3)πr³, Cylinder Volume: πr²h, Cone Volume: (1/3)πr²h",
  ]
};
export const INITIAL_FLASHCARDS: Flashcard[] = [];
export const INITIAL_ERRORS: ErrorLogItem[] = [];
export const INITIAL_DAILY_TARGETS: import('../types').DailyTargets = {
  mockTests: { target: 3, completed: 0, claimed: false },
  descriptiveTests: { target: 2, completed: 0, claimed: false },
  date: new Date().toISOString().split('T')[0]
};
export const INITIAL_TESTS: TestRecord[] = [];
