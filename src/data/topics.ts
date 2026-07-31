import { SubjectName, FormGrade } from '../types';

export const TOPICS_DATA: Record<SubjectName, Record<FormGrade, string[]>> = {
  Physics: {
    "Form 1": [
      "Introduction to physics",
      "Measurement I",
      "Force",
      "Pressure",
      "Particulate nature of matter",
      "Thermal expansion",
      "Magnetism"
    ],
    "Form 2": [
      "Measurement II",
      "Turning effect of forces",
      "Equilibrium and centre of gravity",
      "Reflection at plane surfaces",
      "Linear motion",
      "Refraction of light",
      "Reflection at curved surfaces"
    ],
    "Form 3": [
      "Waves I",
      "Thermal expansion II",
      "Linear motion II",
      "Newton's laws of motion",
      "Work, energy, power and machines",
      "Current electricity I",
      "Waves II (sound)"
    ],
    "Form 4": [
      "Electromagnetic spectrum",
      "Electrostatics II",
      "Cathode rays",
      "Photoelectric effect",
      "X-rays",
      "Radioactivity",
      "Current electricity II",
      "Electromagnetic induction",
      "Mains electricity"
    ]
  },
  Mathematics: {
    "Form 1": [
      "Natural numbers",
      "Factors and divisibility tests",
      "Integers",
      "Fractions",
      "Decimals",
      "Squares and square roots",
      "Algebraic expressions",
      "Rates, ratio, proportion and percentage",
      "Length, area, volume and capacity"
    ],
    "Form 2": [
      "Cubes and cube roots",
      "Indices and logarithms",
      "Gradient and equations of straight lines",
      "Reflection",
      "Rotation",
      "Similarity and enlargement",
      "Trigonometry I",
      "Vectors I"
    ],
    "Form 3": [
      "Quadratic expressions and equations",
      "Approximation and errors",
      "Trigonometry II",
      "Surds",
      "Further logarithms",
      "Linear inequalities",
      "Statistics I",
      "Angle properties of a circle",
      "Vectors II"
    ],
    "Form 4": [
      "Matrices",
      "Formulae and variations",
      "Sequences and series",
      "Vectors III",
      "Binomial expansion",
      "Probability",
      "Compound proportions and rates of work",
      "Graphical methods",
      "Calculus (area approximation)"
    ]
  },
  Chemistry: {
    "Form 1": [
      "Introduction to chemistry",
      "Simple classification of substances",
      "Simple chemical extraction",
      "Water and hydrogen",
      "Air and combustion",
      "Structure of the atom",
      "Elements, compounds and mixtures"
    ],
    "Form 2": [
      "Acids, bases and salts",
      "Effects of heat on substances",
      "Chemical families — periodic table",
      "Structure and bonding",
      "Salts",
      "Safety in the chemistry laboratory"
    ],
    "Form 3": [
      "Gas laws",
      "Acid rain",
      "Water hardness",
      "Organic chemistry I",
      "Sulphur and its compounds",
      "Nitrogen and its compounds",
      "Energy changes"
    ],
    "Form 4": [
      "Electrochemistry",
      "Metals",
      "Radioactivity",
      "Organic chemistry II",
      "Silicon and its compounds",
      "Iron and steel"
    ]
  },
  Biology: {
    "Form 1": [
      "Introduction to biology",
      "Classification I",
      "Cell structure and organisation",
      "Cell physiology",
      "Support and movement",
      "Nutrition in plants and animals",
      "Gaseous exchange"
    ],
    "Form 2": [
      "Classification II",
      "Transport in plants and animals",
      "Respiration",
      "Excretion",
      "Reproduction in plants",
      "Growth and development",
      "Coordination and response"
    ],
    "Form 3": [
      "Genetics",
      "Evolution",
      "Ecology",
      "Population studies",
      "Diseases and disease control",
      "Human reproduction"
    ],
    "Form 4": [
      "Growth and germination",
      "Genetics II (patterns of inheritance)",
      "Evolution II",
      "Ecology II",
      "Conservation of environment",
      "Human respiratory and circulatory systems"
    ]
  },
  English: {
    "Form 1": [
      "Parts of speech",
      "Composition writing",
      "Reading comprehension",
      "Oral skills",
      "Poetry appreciation",
      "Functional writing",
      "Introduction to the novel"
    ],
    "Form 2": [
      "Tenses and sentence structure",
      "Set book study",
      "Formal and informal letters",
      "Report writing",
      "Debate and public speaking",
      "Poetry analysis"
    ],
    "Form 3": [
      "Complex sentence structures",
      "Guided composition",
      "Novel and play study",
      "Oral literature",
      "Speech writing",
      "Précis writing"
    ],
    "Form 4": [
      "Grammar review and editing skills",
      "Novel and play analysis (set books)",
      "Advanced composition",
      "Article writing",
      "Literary criticism",
      "Interview and oral skills"
    ]
  },
  Kiswahili: {
    "Form 1": [
      "Sarufi ya msingi",
      "Insha za maelezo",
      "Ufahamu",
      "Mazungumzo",
      "Ushairi wa awali",
      "Uandishi wa barua"
    ],
    "Form 2": [
      "Sarufi — ngeli za nomino",
      "Riwaya teule",
      "Insha za kubuni",
      "Methali na nahau",
      "Utungaji wa mashairi"
    ],
    "Form 3": [
      "Sarufi ya kina",
      "Tamthilia teule",
      "Insha za kisemi",
      "Fasihi simulizi",
      "Uchambuzi wa ushairi"
    ],
    "Form 4": [
      "Mapitio ya sarufi",
      "Riwaya na tamthilia teule (KCSE)",
      "Uandishi wa kina",
      "Uhakiki wa fasihi",
      "Mazoezi ya mahojiano"
    ]
  },
  Geography: {
    "Form 1": [
      "The earth and the solar system",
      "Weather",
      "Statistical methods I",
      "Rocks",
      "Photography and field studies",
      "Landforms"
    ],
    "Form 2": [
      "Volcanicity",
      "Water masses",
      "Vegetation",
      "Fishing",
      "Population",
      "Settlement"
    ],
    "Form 3": [
      "Climate",
      "Agriculture",
      "Energy",
      "Manufacturing industries",
      "Statistical methods II",
      "Transport and communication"
    ],
    "Form 4": [
      "Trade",
      "Wildlife and tourism",
      "Forestry",
      "Environmental management",
      "Regional and international cooperation",
      "Surveying"
    ]
  },
  "History and Government": {
    "Form 1": [
      "Meaning and importance of history",
      "Origin and evolution of man",
      "Early civilizations",
      "Peopling of Kenya",
      "Development of agriculture"
    ],
    "Form 2": [
      "Pre-colonial social and political organisation",
      "Trade in East Africa",
      "Colonization of Kenya",
      "Colonial administration",
      "African resistance to colonial rule"
    ],
    "Form 3": [
      "African nationalism",
      "Constitutional developments",
      "Independence struggles in Africa",
      "Formation of political parties",
      "Sources of law"
    ],
    "Form 4": [
      "The Kenyan constitution",
      "Citizenship",
      "National institutions",
      "Public administration in Kenya",
      "International relations and organisations"
    ]
  }
};
