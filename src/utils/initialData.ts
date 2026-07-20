import { Subject, Flashcard, ErrorLogItem, StudyTask, TestRecord } from "../types";

export const DEFAULT_SUBJECT_SETS = {
  PCM: [
    { id: "physics", name: "Physics", code: "PH", totalChapters: 15 },
    { id: "chemistry", name: "Chemistry", code: "CH", totalChapters: 11 },
    { id: "math", name: "Mathematics", code: "MA", totalChapters: 14 },
    { id: "english", name: "English", code: "EN", totalChapters: 4 },
    { id: "hindi", name: "Hindi", code: "HI", totalChapters: 4 }
  ] as Subject[],
  General: [
    { id: "math", name: "Mathematics", code: "MA", totalChapters: 12 },
    { id: "science", name: "Science", code: "SC", totalChapters: 14 },
    { id: "sst", name: "Social Science", code: "SS", totalChapters: 16 },
    { id: "english", name: "English", code: "EN", totalChapters: 8 },
    { id: "hindi", name: "Hindi", code: "HI", totalChapters: 8 }
  ] as Subject[]
};

export const CHAPTER_MAP: Record<string, string[]> = {
  physics: ["Electric Charges & Fields", "Electrostatic Potential", "Current Electricity", "Moving Charges & Magnetism", "Magnetism & Matter", "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves", "Ray Optics", "Wave Optics", "Dual Nature of Radiation", "Atoms", "Nuclei", "Semiconductor Electronics", "Communication Systems"],
  chemistry: ["Solutions", "Electrochemistry", "Chemical Kinetics", "d & f Block Elements", "Coordination Compounds", "Haloalkanes & Haloarenes", "Alcohols, Phenols & Ethers", "Aldehydes, Ketones & Carboxylic Acids", "Amines", "Biomolecules", "Polymers"],
  math: ["Relations & Functions", "Inverse Trigonometric Functions", "Matrices", "Determinants", "Continuity & Differentiability", "Application of Derivatives", "Integrals", "Application of Integrals", "Differential Equations", "Vector Algebra", "Three Dimensional Geometry", "Linear Programming", "Probability", "Statistics"],
  english: ["Flamingo: Prose & Poetry", "Vistas: Supplementary Reader", "Reading Comprehension & Unseen Passage", "Creative Writing & Posters"],
  hindi: ["गद्य खण्ड (Prose)", "काव्य खण्ड (Poetry)", "व्याकरण एवं पत्र लेखन", "अपठित गद्यांश"],
  science: ["Chemical Reactions & Equations", "Acids, Bases & Salts", "Metals & Non-metals", "Carbon & its Compounds", "Life Processes", "Control & Coordination", "How do Organisms Reproduce?", "Heredity & Evolution", "Light Reflection & Refraction", "The Human Eye & Colorful World", "Electricity", "Magnetic Effects of Electric Current", "Our Environment", "Sustainable Management of Resources"],
  sst: ["The Rise of Nationalism in Europe", "Nationalism in India", "The Making of a Global World", "Resources & Development", "Forest & Wildlife Resources", "Water Resources", "Agriculture", "Minerals & Energy Resources", "Manufacturing Industries", "Power Sharing", "Federalism", "Gender, Religion & Caste", "Political Parties", "Outcomes of Democracy", "Development", "Sectors of the Indian Economy"]
};

export const INITIAL_FORMULAS: Record<string, string[]> = {
  physics: [
    "Coulomb's Law: F = k * (q1 * q2) / r²",
    "Ohm's Law: V = I * R",
    "De Broglie Wavelength: λ = h / p = h / (m * v)",
    "Einstein's Photoelectric Equation: K_max = h * ν - Φ",
    "Refractive Index: n = c / v",
    "Lens Maker's Formula: 1/f = (n - 1) * (1/R1 - 1/R2)"
  ],
  chemistry: [
    "Molarity (M) = Moles of solute / Liters of solution",
    "Nernst Equation: E = E° - (RT/nF) * ln(Q)",
    "Arrhenius Equation: k = A * e^(-Ea / RT)",
    "pH = -log[H+]",
    "Ideal Gas Law: P * V = n * R * T"
  ],
  math: [
    "Euler's Formula: e^(i*θ) = cos(θ) + i*sin(θ)",
    "Quadratic Formula: x = [-b ± √(b² - 4ac)] / 2a",
    "Integration by Parts: ∫ u dv = u*v - ∫ v du",
    "Conditional Probability: P(A|B) = P(A ∩ B) / P(B)",
    "Derivative of sin(x) = cos(x); ∫ sin(x) dx = -cos(x) + C"
  ],
  english: [
    "Format of Formal Letter: Sender's Address -> Date -> Receiver's Address -> Subject -> Salutation -> Body -> Subscription",
    "Active Voice: Subject performs the action (e.g., 'The student solved the mock quiz.')",
    "Passive Voice: Subject receives the action (e.g., 'The mock quiz was solved by the student.')",
    "Precis Writing: A concise summary keeping precisely 1/3rd of the original word count."
  ],
  hindi: [
    "संधि (Join): दो समीपवर्ती वर्णों के मेल से होने वाले परिवर्तन को संधि कहते हैं।",
    "समास (Compound): दो या दो से अधिक शब्दों के मेल से बने नए सार्थक शब्द को समास कहते हैं।",
    "रस (Sentiments): काव्य को पढ़ने या सुनने से जिस आनंद की अनुभूति होती है, उसे रस कहते हैं।"
  ],
  science: [
    "Power of Lens: P = 1 / f (in meters) [Unit: Dioptre]",
    "Resistors in Series: Rs = R1 + R2 + R3",
    "Resistors in Parallel: 1/Rp = 1/R1 + 1/R2 + 1/R3",
    "Mirror Formula: 1/f = 1/v + 1/u",
    "Photosynthesis Equation: 6CO2 + 6H2O + Light -> C6H12O6 + 6O2"
  ],
  sst: [
    "Gross Domestic Product (GDP): Value of final goods and services produced in each sector in a year.",
    "Sustainable Development: Development that meets the needs of the present without compromising future generations.",
    "Rhythm of Seasons: Kharif (June-Oct), Rabi (Nov-April), Zaid (March-June)."
  ]
};

export const INITIAL_FLASHCARDS: Flashcard[] = [
  {
    id: "f1",
    subject: "physics",
    front: "What is the physical meaning of the Work-Energy Theorem?",
    back: "The change in kinetic energy of an object is equal to the net work done on it by all forces acting upon it. (W_net = ΔK)",
    known: 0
  },
  {
    id: "f2",
    subject: "chemistry",
    front: "Define Faraday's First Law of Electrolysis.",
    back: "The mass (m) of a substance altered at an electrode during electrolysis is directly proportional to the amount of electric charge (Q) passed. (m = z * Q)",
    known: 0
  },
  {
    id: "f3",
    subject: "math",
    front: "What is the condition for a matrix to be symmetric and skew-symmetric?",
    back: "A matrix A is symmetric if Aᵀ = A. It is skew-symmetric if Aᵀ = -A.",
    known: 0
  }
];

export const INITIAL_ERRORS: ErrorLogItem[] = [
  {
    id: "e1",
    subject: "physics",
    chapter: "Current Electricity",
    mistake: "Confused drift velocity directly with electric field without temperature consideration.",
    fix: "Drift velocity vd = (e * E / m) * τ. It directly depends on E and relaxation time τ, which changes with temp.",
    status: "Open"
  },
  {
    id: "e2",
    subject: "math",
    chapter: "Integrals",
    mistake: "Forgot to include '+ C' integration constant on indefinite integrals.",
    fix: "Indefinite integral represents a family of curves; always add '+ C' in answers or risk losing 0.5 marks.",
    status: "Fixed"
  }
];

export const INITIAL_TASKS: Record<string, StudyTask[]> = {
  today: [
    { subject: "physics", title: "Concept block: Ray Optics formula revision", time: "06:00 AM - 08:00 AM", status: "Pending" },
    { subject: "math", title: "Problem solving: Indefinite integrals practice questions", time: "04:00 PM - 06:00 PM", status: "Pending" },
    { subject: "focus", title: "Review weak items in error log", time: "Before bedtime", status: "Pending" }
  ]
};

export const INITIAL_TESTS: TestRecord[] = [
  { id: "t1", date: "2026-07-15", score: 85, subject: "physics", chapter: "Electric Charges & Fields", questionText: "Calculated dipole field at axial point" },
  { id: "t2", date: "2026-07-16", score: 90, subject: "math", chapter: "Matrices", questionText: "Inverse calculation quiz" },
  { id: "t3", date: "2026-07-17", score: 75, subject: "chemistry", chapter: "Solutions", questionText: "Colligative properties check" }
];
