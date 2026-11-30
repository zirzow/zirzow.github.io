const chapters = globalThis.biologyVocabDeck?.chapters ?? [
  {
    "title": "The Scientific Study of Life",
    "terms": [
      [
        "Hypothesis",
        "A testable explanation for an observation."
      ],
      [
        "Independent variable",
        "The factor a researcher changes or compares to test an explanation."
      ],
      [
        "Dependent variable",
        "The outcome a researcher measures in response to the factor being studied."
      ],
      [
        "Control group",
        "A comparison group used to help isolate the effect of the treatment."
      ],
      [
        "Scientific theory",
        "A broad explanation supported by many independent lines of evidence."
      ],
      [
        "Population",
        "Individuals of the same species living in the same area at the same time."
      ],
      [
        "Community",
        "The populations of different species that live and interact in an area."
      ],
      [
        "Ecosystem",
        "A community together with the nonliving environment it interacts with."
      ],
      [
        "Homeostasis",
        "Regulation that keeps internal conditions within a workable range."
      ],
      [
        "Prokaryote",
        "An organism whose cells lack a nucleus."
      ]
    ]
  },
  {
    "title": "The Chemistry of Life",
    "terms": [
      [
        "Isotope",
        "A form of an element with the usual proton number but a particular number of neutrons."
      ],
      [
        "Ion",
        "An atom or molecule with a net electrical charge."
      ],
      [
        "Covalent bond",
        "A bond in which atoms share electrons."
      ],
      [
        "Ionic bond",
        "Attraction between oppositely charged ions."
      ],
      [
        "Hydrogen bond",
        "An attraction between a partially positive hydrogen and an electronegative atom."
      ],
      [
        "Polarity",
        "An uneven distribution of electrical charge across a bond or molecule."
      ],
      [
        "pH",
        "A logarithmic measure related to the concentration of hydrogen ions."
      ],
      [
        "Buffer",
        "A substance or mixture that resists changes in pH."
      ],
      [
        "Amino acid",
        "A building block of proteins that has an amino group, a carboxyl group, and a variable side chain."
      ],
      [
        "Phospholipid",
        "An amphipathic lipid with a phosphate-containing head and hydrophobic tails."
      ]
    ]
  },
  {
    "title": "Cells",
    "terms": [
      [
        "Plasma membrane",
        "The selectively permeable boundary between a cell and its surroundings."
      ],
      [
        "Ribosome",
        "An RNA–protein complex that builds a polypeptide using instructions carried by mRNA."
      ],
      [
        "Nucleus",
        "The membrane-enclosed compartment containing most of a eukaryotic cell’s DNA."
      ],
      [
        "Nucleoid",
        "The region containing the main chromosome in a prokaryotic cell."
      ],
      [
        "Rough endoplasmic reticulum",
        "A membrane network with attached ribosomes that helps produce and process many secreted and membrane proteins."
      ],
      [
        "Golgi apparatus",
        "A stack of membrane compartments that modify, sort, and ship cellular products."
      ],
      [
        "Mitochondrion",
        "An organelle that carries out major stages of aerobic respiration in eukaryotic cells."
      ],
      [
        "Chloroplast",
        "An organelle where plants and algae carry out photosynthesis."
      ],
      [
        "Central vacuole",
        "A large plant-cell compartment that stores substances and helps maintain pressure against the cell wall."
      ],
      [
        "Cell junction",
        "A structure that connects cells or helps them communicate with their neighbors."
      ]
    ]
  },
  {
    "title": "The Energy of Life",
    "terms": [
      [
        "ATP",
        "A nucleotide that transfers energy by coupling its breakdown to cellular work."
      ],
      [
        "Activation energy",
        "The energy needed to reach the transition state of a reaction."
      ],
      [
        "Enzyme",
        "A biological catalyst that speeds a reaction by lowering its activation energy."
      ],
      [
        "Active site",
        "The part of an enzyme where a substrate binds and the reaction occurs."
      ],
      [
        "Exergonic reaction",
        "A reaction with a net decrease in free energy."
      ],
      [
        "Endergonic reaction",
        "A reaction that requires a net input of free energy."
      ],
      [
        "Diffusion",
        "Net movement of particles down their concentration gradient."
      ],
      [
        "Osmosis",
        "Net movement of water across a selectively permeable membrane driven by a difference in water potential."
      ],
      [
        "Facilitated diffusion",
        "Passive movement down a gradient through a membrane protein."
      ],
      [
        "Active transport",
        "Movement across a membrane powered by an energy source, often against a gradient."
      ]
    ]
  },
  {
    "title": "Photosynthesis",
    "terms": [
      [
        "Chlorophyll",
        "A light-absorbing pigment that helps start the reactions of photosynthesis."
      ],
      [
        "Thylakoid",
        "A flattened membrane sac where the light reactions occur in a chloroplast."
      ],
      [
        "Stroma",
        "The fluid around the thylakoids inside a chloroplast."
      ],
      [
        "Stoma",
        "An opening in a leaf surface through which gases and water vapor can pass."
      ],
      [
        "Light reactions",
        "Photosynthetic reactions that use light energy to make ATP and NADPH and release oxygen from water."
      ],
      [
        "Photosystem",
        "A pigment–protein complex that captures light energy and transfers electrons."
      ],
      [
        "NADPH",
        "An electron carrier that supplies reducing power for reactions such as those of the Calvin cycle."
      ],
      [
        "Calvin cycle",
        "A set of reactions that uses ATP and NADPH to incorporate carbon dioxide into organic molecules."
      ],
      [
        "Carbon fixation",
        "Incorporating inorganic carbon into an organic molecule."
      ],
      [
        "Rubisco",
        "The enzyme that adds carbon dioxide to RuBP at the start of the Calvin cycle."
      ]
    ]
  },
  {
    "title": "Respiration and Fermentation",
    "terms": [
      [
        "Glycolysis",
        "A series of reactions that splits glucose into two pyruvate molecules while making a small net amount of ATP and reducing NAD⁺."
      ],
      [
        "Pyruvate",
        "The three-carbon end product of glycolysis."
      ],
      [
        "Acetyl-CoA",
        "A carrier of a two-carbon acetyl group that enters the citric acid cycle."
      ],
      [
        "Citric acid cycle",
        "A reaction cycle that oxidizes acetyl groups and transfers electrons to NAD⁺ and FAD."
      ],
      [
        "NADH",
        "The reduced form of NAD⁺ that carries high-energy electrons."
      ],
      [
        "Electron transport chain",
        "A series of membrane proteins and carriers that transfer electrons and help build a proton gradient."
      ],
      [
        "Chemiosmosis",
        "Using the movement of ions down an electrochemical gradient to do work such as making ATP."
      ],
      [
        "ATP synthase",
        "An enzyme complex that uses proton flow to make ATP."
      ],
      [
        "Oxidative phosphorylation",
        "ATP production driven by electron transport and chemiosmosis."
      ],
      [
        "Fermentation",
        "A pathway that regenerates NAD⁺ without a respiratory electron transport chain, allowing glycolysis to continue."
      ]
    ]
  },
  {
    "title": "DNA Structure and Gene Function",
    "terms": [
      [
        "Nucleotide",
        "A building block of DNA or RNA made of a sugar, phosphate, and nitrogenous base."
      ],
      [
        "Complementary base pairing",
        "Specific matching of bases, such as A with T and G with C in DNA."
      ],
      [
        "Transcription",
        "Making an RNA molecule using DNA as a template."
      ],
      [
        "Messenger RNA",
        "An RNA molecule carrying a coding message that a ribosome can translate."
      ],
      [
        "Codon",
        "Three consecutive nucleotides in mRNA that specify an amino acid or a stop signal."
      ],
      [
        "Anticodon",
        "Three nucleotides on a tRNA that pair with a complementary mRNA codon."
      ],
      [
        "Translation",
        "Building a polypeptide at a ribosome using the sequence of an mRNA."
      ],
      [
        "RNA splicing",
        "Removing introns from an RNA transcript and joining the remaining exons."
      ],
      [
        "Mutation",
        "A change in the nucleotide sequence of genetic material."
      ],
      [
        "Operon",
        "A group of genes regulated together and typically transcribed into one RNA in bacteria."
      ]
    ]
  },
  {
    "title": "DNA Replication, Binary Fission, and Mitosis",
    "terms": [
      [
        "Semiconservative replication",
        "DNA copying in which each new double helix contains one original strand and one newly made strand."
      ],
      [
        "Helicase",
        "An enzyme that separates strands of a nucleic acid duplex."
      ],
      [
        "Primase",
        "An enzyme that makes short RNA primers to start DNA synthesis."
      ],
      [
        "DNA polymerase",
        "An enzyme that extends an existing strand by adding DNA nucleotides."
      ],
      [
        "Okazaki fragment",
        "A short segment of new DNA made on the lagging strand."
      ],
      [
        "DNA ligase",
        "An enzyme that seals breaks in the DNA backbone, joining adjacent DNA segments."
      ],
      [
        "Binary fission",
        "Cell division commonly used by prokaryotes to produce two daughter cells."
      ],
      [
        "Interphase",
        "The part of the cell cycle when a cell carries out its functions and generally grows and copies its DNA before division."
      ],
      [
        "Mitosis",
        "Nuclear division that separates duplicated chromosomes into two sets."
      ],
      [
        "Cytokinesis",
        "Division of the cytoplasm into daughter cells."
      ],
      [
        "Metaphase",
        "The stage when chromosomes align near the middle of the cell before segregation."
      ],
      [
        "Anaphase",
        "The stage of mitosis when sister chromatids separate and move toward opposite poles."
      ]
    ]
  },
  {
    "title": "Sexual Reproduction and Meiosis",
    "terms": [
      [
        "Homologous chromosomes",
        "A pair of chromosomes with corresponding genes that can carry different alleles."
      ],
      [
        "Sister chromatids",
        "The two copies of one replicated chromosome, initially held together."
      ],
      [
        "Haploid",
        "Having one set of chromosomes."
      ],
      [
        "Diploid",
        "Having two sets of chromosomes."
      ],
      [
        "Gamete",
        "A reproductive cell that fuses with another such cell during fertilization."
      ],
      [
        "Fertilization",
        "Fusion of gametes to form a zygote."
      ],
      [
        "Crossing over",
        "Exchange of corresponding DNA segments between nonsister chromatids of homologous chromosomes."
      ],
      [
        "Meiosis I",
        "The first division of meiosis, in which homologous chromosomes separate."
      ],
      [
        "Meiosis II",
        "The second division of meiosis, in which sister chromatids separate."
      ],
      [
        "Independent assortment",
        "Random orientation of homologous chromosome pairs in meiosis I that produces different combinations in gametes."
      ]
    ]
  },
  {
    "title": "Patterns of Inheritance",
    "terms": [
      [
        "Allele",
        "One version of a gene."
      ],
      [
        "Genotype",
        "The genetic makeup of an individual, often described by the alleles at a specific locus."
      ],
      [
        "Phenotype",
        "An observable or measurable trait influenced by genotype and environment."
      ],
      [
        "Heterozygous",
        "Having two different alleles at a particular locus."
      ],
      [
        "Homozygous",
        "Having two identical alleles at a particular locus."
      ],
      [
        "Dominant allele",
        "An allele whose associated trait is expressed in a heterozygote under complete dominance."
      ],
      [
        "Segregation",
        "The separation of an individual’s two alleles for a gene as gametes form."
      ],
      [
        "Testcross",
        "A cross with a homozygous recessive individual used to infer an unknown genotype."
      ],
      [
        "Incomplete dominance",
        "An inheritance pattern in which the heterozygote has an intermediate phenotype."
      ],
      [
        "Codominance",
        "An inheritance pattern in which both alleles make distinguishable contributions to the heterozygote’s phenotype."
      ],
      [
        "Sex-linked trait",
        "A trait influenced by a gene on a sex chromosome."
      ],
      [
        "Pedigree",
        "A diagram tracking a trait through a family."
      ]
    ]
  }
];

// Related concepts used as quiz distractors for each vocabulary term.
const quizDistractors = globalThis.biologyVocabDeck?.distractors ?? {
  "Hypothesis": [
    "Scientific theory",
    "Scientific law",
    "Observation",
    "Prediction"
  ],
  "Independent variable": [
    "Dependent variable",
    "Control group",
    "Controlled variable",
    "Confounding variable"
  ],
  "Dependent variable": [
    "Independent variable",
    "Control group",
    "Controlled variable",
    "Confounding variable"
  ],
  "Control group": [
    "Independent variable",
    "Dependent variable",
    "Controlled variable",
    "Confounding variable"
  ],
  "Scientific theory": [
    "Hypothesis",
    "Scientific law",
    "Observation",
    "Prediction"
  ],
  "Population": [
    "Community",
    "Ecosystem",
    "Biome",
    "Biosphere"
  ],
  "Community": [
    "Population",
    "Ecosystem",
    "Biome",
    "Biosphere"
  ],
  "Ecosystem": [
    "Population",
    "Community",
    "Biome",
    "Biosphere"
  ],
  "Homeostasis": [
    "Acclimation",
    "Evolution",
    "Metabolism",
    "Development"
  ],
  "Prokaryote": [
    "Eukaryote",
    "Virus",
    "Viroid",
    "Prion"
  ],
  "Isotope": [
    "Ion",
    "Element",
    "Compound",
    "Isomer"
  ],
  "Ion": [
    "Isotope",
    "Element",
    "Compound",
    "Isomer"
  ],
  "Covalent bond": [
    "Ionic bond",
    "Hydrogen bond",
    "Van der Waals interaction",
    "Hydrophobic interaction"
  ],
  "Ionic bond": [
    "Covalent bond",
    "Hydrogen bond",
    "Van der Waals interaction",
    "Hydrophobic interaction"
  ],
  "Hydrogen bond": [
    "Covalent bond",
    "Ionic bond",
    "Van der Waals interaction",
    "Hydrophobic interaction"
  ],
  "Polarity": [
    "Charge",
    "Electronegativity",
    "Solubility",
    "Cohesion"
  ],
  "pH": [
    "pKa",
    "Molarity",
    "Osmolarity",
    "Temperature"
  ],
  "Buffer": [
    "Strong acid",
    "Strong base",
    "Salt",
    "Nonpolar solvent"
  ],
  "Amino acid": [
    "Nucleotide",
    "Nucleoside",
    "Nitrogenous base",
    "Phospholipid"
  ],
  "Phospholipid": [
    "Nucleotide",
    "Nucleoside",
    "Nitrogenous base",
    "Amino acid"
  ],
  "Plasma membrane": [
    "Nuclear envelope",
    "Cell wall",
    "Cytoskeleton",
    "Cell junction"
  ],
  "Ribosome": [
    "Proteasome",
    "Lysosome",
    "Peroxisome",
    "Centrosome"
  ],
  "Nucleus": [
    "Nucleoid",
    "Nucleolus",
    "Chromatin",
    "Cytoplasm"
  ],
  "Nucleoid": [
    "Nucleus",
    "Nucleolus",
    "Chromatin",
    "Cytoplasm"
  ],
  "Rough endoplasmic reticulum": [
    "Golgi apparatus",
    "Smooth endoplasmic reticulum",
    "Transport vesicle",
    "Lysosome"
  ],
  "Golgi apparatus": [
    "Rough endoplasmic reticulum",
    "Smooth endoplasmic reticulum",
    "Transport vesicle",
    "Lysosome"
  ],
  "Mitochondrion": [
    "Chloroplast",
    "Central vacuole",
    "Peroxisome",
    "Lysosome"
  ],
  "Chloroplast": [
    "Mitochondrion",
    "Central vacuole",
    "Peroxisome",
    "Lysosome"
  ],
  "Central vacuole": [
    "Mitochondrion",
    "Chloroplast",
    "Peroxisome",
    "Lysosome"
  ],
  "Cell junction": [
    "Plasma membrane",
    "Cell wall",
    "Cytoskeleton",
    "Nuclear envelope"
  ],
  "ATP": [
    "NADH",
    "NAD⁺",
    "FAD",
    "Coenzyme A"
  ],
  "Activation energy": [
    "Free-energy change",
    "Enthalpy change",
    "Bond energy",
    "Heat of reaction"
  ],
  "Enzyme": [
    "Substrate",
    "Product",
    "Inhibitor",
    "Cofactor"
  ],
  "Active site": [
    "Allosteric site",
    "Promoter",
    "Receptor binding site",
    "Transport channel"
  ],
  "Exergonic reaction": [
    "Endergonic reaction",
    "Exothermic reaction",
    "Endothermic reaction",
    "Equilibrium reaction"
  ],
  "Endergonic reaction": [
    "Exergonic reaction",
    "Exothermic reaction",
    "Endothermic reaction",
    "Equilibrium reaction"
  ],
  "Diffusion": [
    "Osmosis",
    "Facilitated diffusion",
    "Active transport",
    "Endocytosis"
  ],
  "Osmosis": [
    "Passive ion transport",
    "Simple diffusion of gases",
    "Active transport",
    "Endocytosis"
  ],
  "Facilitated diffusion": [
    "Diffusion",
    "Osmosis",
    "Active transport",
    "Endocytosis"
  ],
  "Active transport": [
    "Chemiosmosis",
    "Substrate-level phosphorylation",
    "Electron transfer",
    "Carbon fixation"
  ],
  "Chlorophyll": [
    "Carotenoid",
    "Anthocyanin",
    "Phytochrome",
    "Melanin"
  ],
  "Thylakoid": [
    "Stroma",
    "Stoma",
    "Granum",
    "Chloroplast envelope"
  ],
  "Stroma": [
    "Thylakoid",
    "Stoma",
    "Granum",
    "Chloroplast envelope"
  ],
  "Stoma": [
    "Thylakoid",
    "Stroma",
    "Granum",
    "Chloroplast envelope"
  ],
  "Light reactions": [
    "Calvin cycle",
    "Glycolysis",
    "Citric acid cycle",
    "Photorespiration"
  ],
  "Photosystem": [
    "ATP synthase",
    "Rubisco",
    "NADP⁺ reductase",
    "Cytochrome complex"
  ],
  "NADPH": [
    "NADP⁺",
    "ATP",
    "ADP",
    "Carbon dioxide"
  ],
  "Calvin cycle": [
    "Light reactions",
    "Glycolysis",
    "Citric acid cycle",
    "Photorespiration"
  ],
  "Carbon fixation": [
    "Chemiosmosis",
    "Active transport",
    "Substrate-level phosphorylation",
    "Electron transfer"
  ],
  "Rubisco": [
    "PEP carboxylase",
    "ATP synthase",
    "NADP⁺ reductase",
    "DNA polymerase"
  ],
  "Glycolysis": [
    "Electron transport chain",
    "ATP synthase",
    "Citric acid cycle",
    "Fermentation"
  ],
  "Pyruvate": [
    "Acetyl-CoA",
    "Lactate",
    "Citrate",
    "Glucose"
  ],
  "Acetyl-CoA": [
    "Pyruvate",
    "Lactate",
    "Citrate",
    "Glucose"
  ],
  "Citric acid cycle": [
    "Electron transport chain",
    "ATP synthase",
    "Glycolysis",
    "Fermentation"
  ],
  "NADH": [
    "NAD⁺",
    "FAD",
    "ATP",
    "Coenzyme A"
  ],
  "Electron transport chain": [
    "ATP synthase",
    "Citric acid cycle",
    "Glycolysis",
    "Fermentation"
  ],
  "Chemiosmosis": [
    "Active transport",
    "Substrate-level phosphorylation",
    "Electron transfer",
    "Carbon fixation"
  ],
  "ATP synthase": [
    "Electron transport chain",
    "Citric acid cycle",
    "Glycolysis",
    "Fermentation"
  ],
  "Oxidative phosphorylation": [
    "Glycolysis",
    "Citric acid cycle",
    "Fermentation",
    "Pyruvate oxidation"
  ],
  "Fermentation": [
    "Electron transport chain",
    "ATP synthase",
    "Citric acid cycle",
    "Glycolysis"
  ],
  "Nucleotide": [
    "Nucleoside",
    "Nitrogenous base",
    "Amino acid",
    "Phospholipid"
  ],
  "Complementary base pairing": [
    "Codon recognition",
    "Peptide bond formation",
    "Phosphodiester bond formation",
    "Chromosome pairing"
  ],
  "Transcription": [
    "Semiconservative replication",
    "Conservative replication",
    "Dispersive replication",
    "Reverse transcription"
  ],
  "Messenger RNA": [
    "Transfer RNA",
    "Ribosomal RNA",
    "Small nuclear RNA",
    "MicroRNA"
  ],
  "Codon": [
    "Anticodon",
    "Promoter",
    "Operator",
    "Intron"
  ],
  "Anticodon": [
    "Codon",
    "Promoter",
    "Operator",
    "Intron"
  ],
  "Translation": [
    "Transcription",
    "DNA replication",
    "RNA splicing",
    "Reverse transcription"
  ],
  "RNA splicing": [
    "Transcription",
    "Translation",
    "DNA replication",
    "Reverse transcription"
  ],
  "Mutation": [
    "Recombination",
    "Gene expression",
    "RNA editing",
    "Protein modification"
  ],
  "Operon": [
    "Operator",
    "Promoter",
    "Enhancer",
    "Single gene"
  ],
  "Semiconservative replication": [
    "Conservative replication",
    "Dispersive replication",
    "Transcription",
    "Reverse transcription"
  ],
  "Helicase": [
    "Primase",
    "DNA polymerase",
    "DNA ligase",
    "Topoisomerase"
  ],
  "Primase": [
    "Helicase",
    "DNA polymerase",
    "DNA ligase",
    "Topoisomerase"
  ],
  "DNA polymerase": [
    "Helicase",
    "Primase",
    "DNA ligase",
    "Topoisomerase"
  ],
  "Okazaki fragment": [
    "RNA primer",
    "Replication fork",
    "Leading strand",
    "Replication origin"
  ],
  "DNA ligase": [
    "Helicase",
    "Primase",
    "DNA polymerase",
    "Topoisomerase"
  ],
  "Binary fission": [
    "Mitosis",
    "Meiosis",
    "Budding",
    "Cytokinesis"
  ],
  "Interphase": [
    "Meiosis I",
    "Meiosis II",
    "Mitosis",
    "Fertilization"
  ],
  "Mitosis": [
    "Meiosis I",
    "Meiosis II",
    "Interphase",
    "Fertilization"
  ],
  "Cytokinesis": [
    "Mitosis",
    "DNA replication",
    "Chromosome condensation",
    "Spindle assembly"
  ],
  "Metaphase": [
    "Interphase",
    "Prophase",
    "Anaphase",
    "Telophase"
  ],
  "Anaphase": [
    "Interphase",
    "Prophase",
    "Metaphase",
    "Telophase"
  ],
  "Homologous chromosomes": [
    "Sister chromatids",
    "Nonhomologous chromosomes",
    "Alleles",
    "Spindle fibers"
  ],
  "Sister chromatids": [
    "Homologous chromosomes",
    "Nonhomologous chromosomes",
    "Alleles",
    "Spindle fibers"
  ],
  "Haploid": [
    "Heterozygous",
    "Homozygous",
    "Hemizygous",
    "Polyploid"
  ],
  "Diploid": [
    "Haploid",
    "Triploid",
    "Tetraploid",
    "Aneuploid"
  ],
  "Gamete": [
    "Zygote",
    "Somatic cell",
    "Germline precursor",
    "Embryo"
  ],
  "Fertilization": [
    "Meiosis I",
    "Meiosis II",
    "Mitosis",
    "Interphase"
  ],
  "Crossing over": [
    "Segregation",
    "Independent assortment",
    "Linkage",
    "Nondisjunction"
  ],
  "Meiosis I": [
    "Meiosis II",
    "Mitosis",
    "Interphase",
    "Fertilization"
  ],
  "Meiosis II": [
    "Meiosis I",
    "Mitosis",
    "Interphase",
    "Fertilization"
  ],
  "Independent assortment": [
    "Segregation",
    "Crossing over",
    "Linkage",
    "Nondisjunction"
  ],
  "Allele": [
    "Gene",
    "Locus",
    "Genotype",
    "Phenotype"
  ],
  "Genotype": [
    "Allele",
    "Gene",
    "Locus",
    "Phenotype"
  ],
  "Phenotype": [
    "Allele",
    "Gene",
    "Locus",
    "Genotype"
  ],
  "Heterozygous": [
    "Homozygous",
    "Hemizygous",
    "Haploid",
    "Polyploid"
  ],
  "Homozygous": [
    "Heterozygous",
    "Hemizygous",
    "Haploid",
    "Polyploid"
  ],
  "Dominant allele": [
    "Recessive allele",
    "Codominant allele",
    "Incompletely dominant allele",
    "Nonexpressed allele"
  ],
  "Segregation": [
    "Independent assortment",
    "Crossing over",
    "Linkage",
    "Nondisjunction"
  ],
  "Testcross": [
    "Self-cross",
    "Heterozygote intercross",
    "Cross with a homozygous dominant individual",
    "Reciprocal cross"
  ],
  "Incomplete dominance": [
    "Codominance",
    "Complete dominance",
    "Epistasis",
    "Polygenic inheritance"
  ],
  "Codominance": [
    "Incomplete dominance",
    "Complete dominance",
    "Epistasis",
    "Polygenic inheritance"
  ],
  "Sex-linked trait": [
    "Autosomal trait",
    "Mitochondrial trait",
    "Sex-limited trait",
    "Polygenic trait"
  ],
  "Pedigree": [
    "Punnett square",
    "Karyotype",
    "Linkage map",
    "Phylogenetic tree"
  ]
};
const definitions = new Map(chapters.flatMap(({terms}) => terms));
const quizExamples = globalThis.biologyVocabDeck?.examples ?? {
  Prokaryote: 'A bacterium such as E. coli has DNA in a nucleoid rather than a membrane-bound nucleus. A virus has no cells at all.',
  Hypothesis: '“More light increases bean seedling growth” can be tested by changing how much light the seedlings receive.',
  Osmosis: 'In a concentrated salt solution, a cell can lose water across its membrane and shrink.',
  ATP: 'A muscle cell couples ATP breakdown to the movement of motor proteins.',
  Chlorophyll: 'Chlorophyll captures light energy. The thylakoid is the membrane where that pigment does its work.',
  Fermentation: 'During fermentation, yeast regenerates NAD⁺ so glycolysis can continue supplying ATP.',
  Transcription: 'A cell first copies the instructions from DNA into RNA. During translation, a ribosome uses RNA to build a protein.',
  Mitosis: 'Mitosis separates duplicated chromosomes into two nuclei. Cytokinesis then divides the cytoplasm.',
  'Meiosis I': 'Homologous chromosome pairs separate in meiosis I. Sister chromatids separate in meiosis II.',
  Codominance: 'A person with AB blood expresses both A and B antigens.'
};
const $ = id => document.getElementById(id);
const chapterList = $('vocab-chapters');
const study = $('vocab-study');
const prompt = $('vocab-prompt');
const feedback = $('vocab-feedback');
const options = $('vocab-options');
const actions = $('vocab-actions');
const flipCard = $('vocab-flip');
const certificate = $('vocab-certificate');
const quizReady = $('vocab-quiz-ready');
const cheeseRun = $('vocab-cheese-run');
const maze = $('vocab-maze');
const mazeToggle = $('vocab-maze-toggle');
const chapterGames = globalThis.biologyVocabDeck?.games ?? [["Cheese Run","maze","🐀","🧀","#46b7c9",[".....",".##.#","...#.",".#...","....."],"Guide the lab rat to the cheese."],["Bond Builder","pattern","⚛️","","#a99cff",null,"Replay the bond symbols from left to right.",[["⚛️","Atom"],["➕","Positive"],["➖","Negative"],["💧","Water"],["🔗","Bond"],["⚡","Charge"]],[0,4,1,2,3,4]],["Organelle Express","hunt","🚚","","#6ddaa2",null,"Find the matching cargo for each cell delivery.",[["🟣","Nucleus"],["⚙️","Ribosome"],["📦","Vesicle"],["🟢","Chloroplast"],["🔋","Mitochondrion"],["💧","Vacuole"]],[1,2,4,0,3,5]],["ATP Dash","maze","🤖","⚡","#ffc476",["...#.","##.#.","...#.","#.##.","....."],"Guide the robot to its charge station."],["Photon Catch","hunt","🌱","","#b4ea75",null,"Select the light signal shown above the grid.",[["🟦","Blue"],["🟥","Red"],["🟩","Green"],["🟨","Yellow"],["🟪","Violet"],["🟧","Orange"]],[0,1,4,0,1,4]],["Respiration Relay","maze","🐝","🔋","#ff9e84",[".....",".###.","...#.","##.#.","....."],"Guide the bee to the energy station."],["Base Pair Code","pattern","🧬","","#73def1",null,"Build the complementary DNA strand. Use A–T and C–G.",[["A","Adenine"],["C","Cytosine"],["G","Guanine"],["T","Thymine"]],[3,2,1,0,2,3]],["Cell Cycle Shuffle","pattern","🦎","","#ef9edd",null,"Play the events in order, starting with DNA copying in interphase.",[["🧬","Copy DNA"],["🧶","Condense"],["📏","Line up"],["↔️","Separate"],["⭕","Reform nuclei"],["✂️","Divide cytoplasm"]],[0,1,2,3,4,5]],["Meiosis Match","hunt","🦋","","#c6a3ff",null,"Find the matching token for each event or cell type.",[["🔁","Crossing over"],["1️⃣","Meiosis I"],["2️⃣","Meiosis II"],["🌱","Gamete"],["🤝","Fertilization"],["🥚","Zygote"]],[0,1,2,3,4,5]],["Inheritance Trail","maze","🐞","🏁","#f9a3a6",["..#..","#.#.#","....#",".##..","....."],"Guide the ladybug to the finish."]];
let game = chapterGames[0], mazeLayout = game[5], tileProgress = 0;
const gameSelect = $('vocab-game-select');
const gameProgress = new Map();
let scanLevel = 0;
const directions = {up: [0,-1], left: [-1,0], down: [0,1], right: [1,0]};
let ratX = 0, ratY = 0, moves = 0, streak = 0, won = false;
let mode, deck, index, missed, certificateName, handRound = false;
const cardView = $('vocab-card-view');
let practiceCards = [], knownCards = 0;
const cardHand = new Set();

const checks = chapters.map(({title}, i) => {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = i === 0;
  label.append(input, 'Chapter ' + (chapters[i].number ?? i + 1) + ' · ' + title);
  chapterList.append(label);
  return input;
});

function selectedTerms() {
  return chapters.flatMap(({terms}, i) => checks[i].checked ? terms : []);
}

function updateSelection() {
  const count = selectedTerms().length;
  $('vocab-selection').textContent = count ? count + ' terms selected.' : 'Select at least one chapter to begin.';
  for (const button of document.querySelectorAll('[data-vocab-mode]')) button.disabled = !count;
}

function shuffle(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const other = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[other]] = [shuffled[other], shuffled[i]];
  }
  return shuffled;
}

function button(container, label, action) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = 'az-button secondary';
  element.textContent = label;
  element.addEventListener('click', action);
  container.append(element);
  return element;
}

function start(kind, terms, {continueMaze = false, handChallenge = false} = {}) {
  if (!terms.length) return;
  certificateName = $('vocab-student-name')?.value.trim() || '';
  if (quizReady) quizReady.hidden = true;
  mode = kind;
  handRound = handChallenge;
  streak = 0;
  deck = shuffle(terms);
  index = 0;
  missed = [];
  practiceCards = [];
  knownCards = 0;
  if (certificate) certificate.hidden = true;
  study.dataset.mode = kind;
  if (cheeseRun) {
    const playing = kind === 'quiz' && !handRound && Boolean(maze && $('vocab-maze-opt-in').checked);
    setMazeVisibility(playing);
    if (mazeToggle) mazeToggle.hidden = kind !== 'quiz' || handRound;
    if (gameSelect && kind === 'quiz' && !handRound && !continueMaze) {
      const ids = chapters.flatMap(({terms: chapterTerms}, i) =>
        chapterTerms.some(term => terms.includes(term)) ? [i] : []);
      gameSelect.replaceChildren(...ids.map(id => {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = 'Chapter ' + (chapters[id].number ?? id + 1) + ' · ' + chapterGames[id][0];
        return option;
      }));
      $('vocab-game-picker').hidden = ids.length < 2;
      moves = 0;
      gameProgress.clear();
      resetChapterGame(ids[0]);
    }
  }
  study.hidden = false;
  render();
}

function setMazeVisibility(visible) {
  cheeseRun.hidden = !visible;
  study.toggleAttribute('data-maze', visible);
  if (mazeToggle) {
    mazeToggle.textContent = visible ? 'Hide game' : 'Show game';
    mazeToggle.setAttribute('aria-expanded', String(visible));
  }
}

mazeToggle?.addEventListener('click', () => {
  const show = cheeseRun.hidden;
  $('vocab-maze-opt-in').checked = show;
  setMazeVisibility(show);
});

function resetChapterGame(id) {
  game = chapterGames[id];
  mazeLayout = game[5];
  const savedGame = gameProgress.get(id);
  scanLevel = savedGame?.scanLevel ?? 0;
  cheeseRun.dataset.gameBoard = game[10] ?? '';
  ({ratX, ratY, tileProgress, won} = savedGame || {ratX: 0, ratY: 0, tileProgress: 0, won: false});
  const [title, type, avatar, goal, accent, , rule] = game;
  $('vocab-cheese-title').textContent = title;
  $('vocab-game-rule').textContent = avatar + ' ' + rule + (game[10] === 'slide' ? ' Each correct quiz answer earns a scan.' : ' Each correct quiz answer earns one move.');
  cheeseRun.style.setProperty('--game-accent', accent);
  $('vocab-navigation-game').hidden = type !== 'maze';
  $('vocab-tile-game').hidden = type === 'maze';
  if (type === 'maze') {
    $('vocab-rat-runner').firstElementChild.textContent = avatar;
    maze.querySelector('.vocab-cheese').textContent = goal;
    const tiles = $('vocab-maze-tiles');
    tiles.replaceChildren();
    mazeLayout.forEach((row, y) => [...row].forEach((cell, x) => {
      const tile = document.createElement('span');
      if (cell === '#') tile.className = 'is-wall';
      if (x === 4 && y === 4) tile.className = 'is-goal';
      if (savedGame?.visited.has(y * 5 + x)) tile.classList.add('is-visited');
      tiles.append(tile);
    }));
  } else {
    const grid = $('vocab-game-grid');
    grid.replaceChildren();
    for (const [i, [symbol, name]] of game[7].entries()) {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.dataset.piece = i;
      const icon = document.createElement('span');
      icon.textContent = symbol;
      icon.setAttribute('aria-hidden', 'true');
      const label = document.createElement('small');
      label.textContent = name;
      choice.append(icon, label);
      choice.addEventListener('click', () => playTile(i, choice));
      grid.append(choice);
    }
  }
  drawMaze(won ? 'Challenge complete!' : game[10] === 'slide' ? (scanLevel ? 'Your scanned slide is ready.' : moves ? 'Scan a slide to play.' : 'Answer correctly to earn your first scan.') : moves ? 'Choose a move to play.' : 'Answer correctly to earn your first move.');
}

function drawTileGame(message, celebrate) {
  const sequence = game[8], pieces = game[7];
  const target = $('vocab-game-target');
  const clues = game[9];
  const clue = clues?.[sequence[tileProgress]];
  drawMicroBoard(sequence[tileProgress]);
  if (clues) {
    const progress = $('vocab-game-progress');
    if (progress) {
      progress.max = sequence.length;
      progress.value = tileProgress;
    }
    const matched = sequence.slice(0, tileProgress);
    for (const card of $('vocab-game-grid').querySelectorAll('button[data-piece]')) {
      const collected = matched.includes(Number(card.dataset.piece));
      card.classList.toggle('is-collected', collected);
      card.setAttribute('aria-disabled', String(collected));
    }
    if (clue && target.textContent !== 'Clue · ' + clue) {
      animateMazePiece(target, [{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}], 320);
    }
  }
  if (won) target.textContent = 'Challenge complete!';
  else if (game[10] === 'slide') target.textContent = ['Scan the slide to uncover a clue.', 'Identify the specimen or spend a second scan for a written hint.', clue][scanLevel];
  else if (game[0] === 'Base Pair Code') target.textContent = 'Template: A G C T C A · Next base to pair: ' + 'AGCTCA'[tileProgress];
  else if (game[0] === 'Cell Cycle Shuffle') target.textContent = 'Event ' + (tileProgress + 1) + ' of ' + sequence.length;
  else if (game[1] === 'pattern') target.textContent = 'Pattern: ' + sequence.map(i => pieces[i][0]).join('  ') + ' · Step ' + (tileProgress + 1);
  else if (clue) target.textContent = 'Clue · ' + clue;
  else target.textContent = 'Find: ' + pieces[sequence[tileProgress]][1];
  $('vocab-rat-score').textContent = tileProgress + '/' + sequence.length + ' completed · ' + moves + (game[10] === 'slide' ? ' scans ready' : ' moves ready');
  const reward = $('vocab-rat-reward');
  reward.textContent = message;
  if (celebrate) animateMazePiece(reward, [{transform:'scale(.94)'},{transform:'scale(1.04)'},{transform:'scale(1)'}], 400);
}

function drawMicroBoard(index) {
  const board = $('micro-game-board');
  const scan = $('micro-game-scan');
  if (!board || !scan) return;
  const type = game[10];
  scan.hidden = type !== 'slide' || won || scanLevel >= 2;
  scan.disabled = !moves;
  if (type === 'slide') scan.textContent = scanLevel ? 'Reveal written hint' : 'Scan slide';
  if (type === 'slide') {
    const picture = $('micro-slide-picture');
    picture.dataset.specimen = !won && scanLevel ? index : '';
    picture.setAttribute('aria-label', !won && scanLevel ?
      ['Small rods in clusters', 'Stylized angular cells', 'A large cell with a visible nucleus', 'Round cells with small buds', 'Geometric protein shells', 'Small closed RNA loops'][index] :
      'Unscanned microscope slide');
    for (const card of $('vocab-game-grid').querySelectorAll('button')) card.disabled = !scanLevel && !won;
  } else if (type === 'curve') {
    for (const [step, segment] of [...$('micro-growth-curve').querySelectorAll('path')].entries()) {
      segment.dataset.phase = step < tileProgress ? 'restored' : step === tileProgress ? 'active' : 'pending';
    }
  } else {
    $('micro-map-report').textContent = won ? 'Case board complete' : 'Field report ' + (tileProgress + 1);
  }
}

$('micro-game-scan')?.addEventListener('click', () => {
  if (game[10] !== 'slide' || !moves || won || scanLevel >= 2 || cheeseRun.hidden) return;
  moves--;
  scanLevel++;
  drawMaze(scanLevel === 1 ? 'Scan complete. Make an identification or reveal a hint.' : 'Written hint revealed.');
  animateMazePiece($('micro-slide-picture'), [{opacity:.2,transform:'scale(.92)'},{opacity:1,transform:'scale(1)'}], 520);
  if (scanLevel === 2) $('vocab-game-target').focus();
  else $('vocab-game-grid').querySelector('button[aria-disabled="false"]')?.focus();
});

function playTile(index, choice) {
  const clues = game[9];
  if (won || cheeseRun.hidden || (clues && choice.getAttribute('aria-disabled') === 'true')) return;
  const isSlide = game[10] === 'slide';
  if (isSlide ? !scanLevel : !moves) {
    drawMaze(isSlide ? 'Scan the slide before identifying it.' : 'Earn a move by answering a quiz question correctly.');
    return;
  }
  if (index !== game[8][tileProgress]) {
    drawMaze(isSlide ? 'Try another identification. Your slide is still open.' : clues ? 'Try another card. You still have your move.' : 'Try a different piece.');
    animateMazePiece(choice, [{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'translateX(0)'}], 220);
    return;
  }
  if (!isSlide) moves--;
  scanLevel = 0;
  tileProgress++;
  won = tileProgress === game[8].length;
  animateMazePiece(choice, [{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}], 360);
  if (clues) celebrateCorrectAnswer(choice, $('vocab-game-grid'), won ? 64 : 24);
  drawMaze(won ? 'Challenge complete! ✦' : isSlide ? 'Specimen added to your collection! ✦' : game[10] === 'curve' ? 'Segment restored! ✦' : game[10] === 'map' ? 'Report filed! ✦' : clues ? 'Match collected! ✦' : 'Nice match! Keep going.', true);
  if (isSlide && !won) {
    if (moves) $('micro-game-scan').focus();
    else $('vocab-game-target').focus();
  }
}

gameSelect?.addEventListener('change', () => {
  const visited = new Set([...$('vocab-maze-tiles').children].flatMap((tile, i) =>
    tile.classList.contains('is-visited') ? [i] : []));
  gameProgress.set(chapterGames.indexOf(game), {ratX, ratY, tileProgress, won, visited, scanLevel});
  resetChapterGame(Number(gameSelect.value));
});

function drawMaze(message, celebrate = false) {
  if (game[1] !== 'maze') { drawTileGame(message, celebrate); return; }
  const runner = $('vocab-rat-runner');
  runner.style.setProperty('--rat-x', ratX * 100 + '%');
  runner.style.setProperty('--rat-y', ratY * 100 + '%');
  maze.toggleAttribute('data-won', won);
  maze.toggleAttribute('data-move-ready', moves > 0 && !won);
  $('vocab-maze-tiles').children[ratY * mazeLayout[0].length + ratX]?.classList.add('is-visited');
  $('vocab-rat-score').textContent = won ? 'Maze complete' : moves + (moves === 1 ? ' move ready' : ' moves ready');
  const reward = $('vocab-rat-reward');
  reward.textContent = message;
  if (celebrate && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !document.documentElement.hasAttribute('data-az-motion-paused')) {
    reward.animate?.([{transform: 'scale(.94)', opacity: .5}, {transform: 'scale(1.04)'}, {transform: 'scale(1)', opacity: 1}],
      {duration: 420, easing: 'ease-out'});
  }
}

function animateMazePiece(element, frames, duration) {
  if (cheeseRun.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.hasAttribute('data-az-motion-paused')) return;
  element?.animate?.(frames, {duration, easing: 'ease-out'});
}

function moveRat(direction) {
  if (cheeseRun.hidden || won) return;
  if (!moves) {
    drawMaze('Earn a move by answering a quiz question correctly.');
    return;
  }
  const [dx, dy] = directions[direction];
  const x = ratX + dx, y = ratY + dy;
  if (mazeLayout[y]?.[x] !== '.') {
    drawMaze('Wall ahead. Try another direction.');
    animateMazePiece($('vocab-rat-runner').firstElementChild, [
      {transform: 'translate(0, 0)'},
      {transform: 'translate(' + dx * 5 + 'px, ' + dy * 5 + 'px)'},
      {transform: 'translate(0, 0)'}
    ], 190);
    return;
  }
  ratX = x;
  ratY = y;
  moves--;
  const sprite = $('vocab-rat-runner').firstElementChild;
  if (dx && sprite) sprite.toggleAttribute('data-face-left', dx < 0);
  animateMazePiece(sprite, [
    {transform: 'translateY(0) rotate(0deg)'},
    {transform: 'translateY(-9px) rotate(-9deg)'},
    {transform: 'translateY(0) rotate(0deg)'}
  ], 280);
  won = x === 4 && y === 4;
  drawMaze(won ? 'Goal reached! ' + game[3] : 'Moved ' + direction + ' to row ' + (y + 1) + ', column ' + (x + 1) + '.', won);
}

function hintedDirection() {
  const queue = [[ratX, ratY, '']];
  const seen = new Set([ratX + ',' + ratY]);
  for (const [x, y, first] of queue) {
    if (x === 4 && y === 4) return first;
    for (const [direction, [dx, dy]] of Object.entries(directions)) {
      const nx = x + dx, ny = y + dy;
      const key = nx + ',' + ny;
      if (mazeLayout[ny]?.[nx] !== '.' || seen.has(key)) continue;
      seen.add(key);
      queue.push([nx, ny, first || direction]);
    }
  }
}

function updateCheeseRun(correct) {
  if (!maze || !gameSelect || handRound) return;
  if (won) { if (correct) moves++; return; }
  if (!correct) {
    streak = 0;
    drawMaze(game[10] === 'slide' ? 'Earn your next scan on the next question.' : 'Earn your next move on the next question.');
    return;
  }
  moves++;
  streak++;
  animateMazePiece($('vocab-rat-score'), [
    {transform: 'scale(1)'}, {transform: 'scale(1.08)'}, {transform: 'scale(1)'}
  ], 380);
  const reward = game[10] === 'slide' ? '+1 scan' : '+1 move';
  drawMaze(streak > 1 ? reward + ' · ' + streak + ' correct in a row!' : reward + ' earned!', true);
}

function celebrateCorrectAnswer(choice, container = options, count = 72) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.hasAttribute('data-az-motion-paused')) return;
  const burst = document.createElement('span');
  burst.className = 'vocab-confetti';
  burst.setAttribute('aria-hidden', 'true');
  const box = container.getBoundingClientRect();
  const answer = choice.getBoundingClientRect();
  if (container !== options) burst.style.left = answer.left - box.left + answer.width / 2 + 'px';
  burst.style.top = answer.top - box.top + answer.height / 2 + 'px';
  const colors = ['#ffbc52', '#ff709f', '#68dced', '#a58bff', '#80d89a'];
  const spread = Math.min(box.width * .46, 340);
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    const angle = Math.random() * Math.PI * 2;
    const reach = .35 + Math.random() * .65;
    piece.style.setProperty('--confetti-x', Math.cos(angle) * reach * spread + 'px');
    piece.style.setProperty('--confetti-y', Math.sin(angle) * reach * 165 + 'px');
    piece.style.setProperty('--confetti-delay', (i % 9) * 18 + 'ms');
    piece.style.backgroundColor = colors[i % colors.length];
    burst.append(piece);
  }
  container.append(burst);
  setTimeout(() => burst.remove(), 1400);
}

function showCertificate() {
  const recipient = $('vocab-cert-recipient');
  if (recipient) {
    recipient.textContent = certificateName;
    recipient.hidden = !certificateName;
  }
  const finished = new Date();
  const link = $('vocab-cert-url');
  const time = $('vocab-cert-time');
  $('vocab-cert-correct').textContent = String(deck.length - missed.length);
  $('vocab-cert-incorrect').textContent = String(missed.length);
  time.dateTime = finished.toISOString();
  time.textContent = new Intl.DateTimeFormat(undefined, {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short'
  }).format(finished);
  link.href = location.origin + location.pathname;
  link.textContent = link.href;
  certificate.hidden = false;
  const printButton = button(actions, 'Print certificate', () => window.print());
  printButton.classList.add('vocab-print');
  const icon = document.createElement('span');
  icon.className = 'vocab-print-icon';
  icon.setAttribute('aria-hidden', 'true');
  printButton.prepend(icon);
}

function pickUpCard([term, definition]) {
  const dialog = $('vocab-hand-dialog');
  const card = $('vocab-hand-flip');
  $('vocab-hand-term').textContent = term;
  $('vocab-hand-definition').textContent = definition;
  card.dataset.flipped = 'false';
  card.setAttribute('aria-label', term + '. Flip for definition.');
  card.onclick = () => {
    const flipped = card.dataset.flipped !== 'true';
    card.dataset.flipped = String(flipped);
    card.setAttribute('aria-label', flipped ? definition + ' Flip back to term.' : term + '. Flip for definition.');
  };
  dialog.showModal();
}

function updateCardView() {
  if (!cardView) return;
  const reviewing = mode === 'cards';
  const table = reviewing && cardView.value === 'table';
  $('vocab-card-view-label').hidden = !reviewing;
  study.toggleAttribute('data-card-table', table);
  const tally = $('vocab-card-tally');
  tally.hidden = !table;
  tally.textContent = 'Know it: ' + knownCards + ' · Practice again: ' + practiceCards.length + ' · In hand: ' + cardHand.size;
  const hand = $('vocab-hand');
  if (hand) {
    hand.hidden = !table || !cardHand.size;
    const cards = $('vocab-hand-cards');
    cards.replaceChildren();
    if (table) {
      for (const saved of cardHand) {
        const tile = button(cards, saved[0], () => pickUpCard(saved));
        tile.className = 'vocab-hand-card';
        tile.setAttribute('aria-label', 'Pick up ' + saved[0]);
      }
    }
  }
}

cardView?.addEventListener('change', () => { render(); cardView.focus(); });

function render() {
  updateCardView();
  feedback.textContent = '';
  delete feedback.dataset.outcome;
  if (flipCard) flipCard.hidden = true;
  options.replaceChildren();
  actions.replaceChildren();
  if (index === deck.length) {
    $('vocab-progress').textContent = '';
    prompt.textContent = mode === 'quiz'
      ? (deck.length - missed.length) + ' of ' + deck.length + ' correct'
      : 'Flashcard review complete';
    if (mode === 'quiz' && !handRound && certificate) showCertificate();
    if (handRound) {
      feedback.textContent = missed.length
        ? 'Practice again: ' + missed.map(([term]) => term).join(', ') + '.'
        : 'Perfect hand! You matched every saved card.';
      button(actions, 'Back to flashcards', () => start('cards', selectedTerms().length ? selectedTerms() : [...cardHand]));
    }
    if (mode === 'cards' && cardHand.size) {
      feedback.textContent = 'You have ' + cardHand.size + (cardHand.size === 1 ? ' card' : ' cards') + ' in hand. Ready to test your recall?';
      button(actions, 'Play Hand Challenge', () => start('quiz', [...cardHand], {handChallenge: true}));
      button(actions, 'Review my hand (' + cardHand.size + ')', () => start('cards', [...cardHand]));
    }
    if (mode === 'cards' && practiceCards.length) {
      button(actions, 'Review practice pile', () => start('cards', practiceCards));
    }
    if (missed.length) button(actions, 'Retry missed terms', () => start('quiz', missed,
      {continueMaze: !handRound, handChallenge: handRound}));
    if (handRound) button(actions, 'Play the full hand again', () => start('quiz', [...cardHand], {handChallenge: true}));
    else button(actions, 'Start a new round', () => start(mode, selectedTerms()));
    prompt.focus();
    return;
  }
  const [term, definition] = deck[index];
  $('vocab-progress').textContent = (handRound ? 'Hand Challenge · Card ' : mode === 'quiz' ? 'Question ' : 'Card ') + (index + 1) + ' of ' + deck.length;
  prompt.textContent = mode === 'quiz' ? definition : flipCard ? 'Flashcard review' : term;
  const next = () => { index++; render(); };
  if (mode === 'cards' && flipCard) {
    $('vocab-card-term').textContent = term;
    $('vocab-card-definition').textContent = definition;
    flipCard.dataset.flipped = 'false';
    flipCard.setAttribute('aria-label', term + '. Flip for definition.');
    let revealed = false;
    const table = cardView?.value === 'table';
    let knowButton, practiceButton;
    flipCard.onclick = () => {
      const flipped = flipCard.dataset.flipped !== 'true';
      flipCard.dataset.flipped = String(flipped);
      if (flipped) revealed = true;
      if (table) {
        knowButton.disabled = !revealed;
        practiceButton.disabled = !revealed;
      }
      flipCard.setAttribute('aria-label', flipped
        ? definition + ' Flip back to term.'
        : term + '. Flip for definition.');
    };
    flipCard.hidden = false;
    if (table) {
      knowButton = button(actions, 'Know it', () => { knownCards++; next(); });
      practiceButton = button(actions, 'Practice again', () => { practiceCards.push(deck[index]); next(); });
      knowButton.disabled = practiceButton.disabled = true;
      const currentCard = deck[index];
      const handButton = button(actions, '', () => {
        if (cardHand.has(currentCard)) cardHand.delete(currentCard);
        else cardHand.add(currentCard);
        updateHandButton();
        updateCardView();
      });
      function updateHandButton() {
        handButton.textContent = cardHand.has(currentCard) ? 'Remove from hand' : 'Keep in hand';
      }
      updateHandButton();
    }
    button(actions, index + 1 === deck.length ? 'Finish review' : 'Next card', next);
    flipCard.focus();
    return;
  } else if (mode === 'cards') {
    button(actions, 'Reveal definition', () => { feedback.textContent = definition; });
    button(actions, index + 1 === deck.length ? 'Finish review' : 'Next card', next);
  } else {
    const choices = shuffle([term, ...quizDistractors[term]]);
    const correctIndex = choices.indexOf(term);
    let answered = false;
    choices.forEach((name, i) => {
      const label = 'ABCDE'[i] + ') ' + name;
      button(options, label, () => {
        if (answered) return;
        answered = true;
        const correct = i === correctIndex;
        if (!correct) missed.push(deck[index]);
        updateCheeseRun(correct);
        for (const choice of options.children) choice.disabled = true;
        for (const [choiceIndex, choice] of Array.from(options.children).entries()) {
          if (choiceIndex === correctIndex) {
            choice.dataset.result = 'correct';
            choice.textContent += correct ? ' — Your answer · Correct' : ' — Correct answer';
          } else if (choiceIndex === i) {
            choice.dataset.result = 'incorrect';
            choice.textContent += ' — Your answer · Incorrect';
          }
        }
        const explanation = [correct ? 'Correct.' : 'Incorrect. The correct answer is ' + term + '.',
          term + ': ' + definition];
        if (quizExamples[term]) explanation.push(quizExamples[term]);
        const selectedDefinition = definitions.get(name);
        if (!correct && selectedDefinition) explanation.push('Compare with ' + name + ': ' + selectedDefinition);
        feedback.dataset.outcome = correct ? 'correct' : 'incorrect';
        feedback.textContent = explanation.join('\n');
        if (correct) celebrateCorrectAnswer(options.children[correctIndex]);
        button(actions, index + 1 === deck.length ? 'See results' : 'Next question', next).focus();
      });
    });
  }
  prompt.focus();
}

chapterList.addEventListener('change', updateSelection);
$('vocab-all').addEventListener('click', () => {
  checks.forEach(input => { input.checked = true; });
  updateSelection();
});
$('vocab-clear').addEventListener('click', () => {
  checks.forEach(input => { input.checked = false; });
  updateSelection();
});
if (maze) {
  for (const control of document.querySelectorAll('[data-maze-direction]')) {
    control.addEventListener('click', () => moveRat(control.dataset.mazeDirection));
  }
  maze.addEventListener('keydown', event => {
    const direction = event.key.startsWith('Arrow') && event.key.slice(5).toLowerCase();
    if (!Object.hasOwn(directions, direction)) return;
    event.preventDefault();
    moveRat(direction);
  });
  $('vocab-maze-hint').addEventListener('click', () => {
    const direction = hintedDirection();
    if (direction) moveRat(direction);
  });
}
const quizStart = document.querySelector('[data-vocab-mode="quiz"]');
if (quizReady) {
  quizReady.addEventListener('submit', event => {
    event.preventDefault();
    const terms = selectedTerms();
    if (terms.length) start('quiz', terms);
    else {
      quizReady.hidden = true;
      checks[0].focus();
    }
  });
  $('vocab-quiz-cancel').addEventListener('click', () => {
    quizReady.hidden = true;
    (quizStart.disabled ? checks[0] : quizStart).focus();
  });
}
for (const control of document.querySelectorAll('[data-vocab-mode]')) {
  control.addEventListener('click', () => {
    if (control.dataset.vocabMode === 'quiz' && quizReady) {
      quizReady.hidden = false;
      $('vocab-student-name').focus();
      return;
    }
    start(control.dataset.vocabMode, selectedTerms());
  });
}
updateSelection();
