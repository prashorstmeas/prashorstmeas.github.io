export interface LongevityCandidate {
  gene: string;
  rank: number;
  looSurvives: number;
  pLong: number;
  priorPct: number;
  humanPct: number;
  convergencePct: number;
  direction: 'pro' | 'anti' | 'uncertain';
  pPro: number;
  humanEvidence: string;
  gwasTrait: string;
  pubmedCount: number;
  familyNote: string;
}

export interface SpeciesGradientDatum {
  species: string;
  latin: string;
  mya: string;
  auroc: number;
  somaAuroc: number;
}

export interface CvAblationDatum {
  regime: string;
  integrated: number;
  integratedSd: number;
  omicsOnly: number | null;
  note: string;
}

export interface LeakageControl {
  id: string;
  title: string;
  mechanism: string;
  metric: string;
}

export const LONGEVITY_CANDIDATES: LongevityCandidate[] = [
  {
    gene: 'RUNX2',
    rank: 1,
    looSurvives: 4,
    pLong: 0.45,
    priorPct: 99.1,
    humanPct: 99.5,
    convergencePct: 99.3,
    direction: 'pro',
    pPro: 0.82,
    humanEvidence: 'GTEx z = +9.1 (6 tissues ↑, 0 ↓); 4 age-EWAS CpGs (2 analyses); 1 mortality-clock CpG',
    gwasTrait: 'Youthful appearance (p = 2e-9, L2G 0.70)',
    pubmedCount: 431,
    familyNote: 'Runt-related transcription factor',
  },
  {
    gene: 'SOCS3',
    rank: 2,
    looSurvives: 4,
    pLong: 0.36,
    priorPct: 98.0,
    humanPct: 99.7,
    convergencePct: 98.8,
    direction: 'pro',
    pPro: 0.66,
    humanEvidence: 'Plasma protein z = +10.1; 3 mortality-clock CpGs; 1 age-EWAS CpG; Palmer ↑',
    gwasTrait: 'No fine-mapped GWAS lead',
    pubmedCount: 74,
    familyNote: 'Suppressor of cytokine signalling',
  },
  {
    gene: 'FST',
    rank: 4,
    looSurvives: 4,
    pLong: 0.29,
    priorPct: 96.2,
    humanPct: 99.3,
    convergencePct: 97.7,
    direction: 'uncertain',
    pPro: 0.45,
    humanEvidence: 'GTEx z = +9.1 (8 tissues ↑, 0 ↓); 1 age-EWAS CpG; down in senescence',
    gwasTrait: 'Youthful appearance (p = 3e-12, L2G 0.62)',
    pubmedCount: 55,
    familyNote: 'Follistatin / TGF-β pathway',
  },
  {
    gene: 'CHP1',
    rank: 5,
    looSurvives: 4,
    pLong: 0.28,
    priorPct: 96.0,
    humanPct: 99.4,
    convergencePct: 97.7,
    direction: 'anti',
    pPro: 0.10,
    humanEvidence: 'GTEx z = −7.1 (0 ↑, 10 tissues ↓); 2 age-EWAS CpGs (4 analyses); plasma protein z = +2.5',
    gwasTrait: 'No fine-mapped GWAS lead',
    pubmedCount: 0,
    familyNote: 'Calcineurin-like EF-hand protein · unstudied in ageing',
  },
  {
    gene: 'SLIT2',
    rank: 6,
    looSurvives: 3,
    pLong: 0.44,
    priorPct: 99.0,
    humanPct: 95.9,
    convergencePct: 97.4,
    direction: 'pro',
    pPro: 0.79,
    humanEvidence: 'GTEx z = +3.3 (7 ↑, 3 ↓); 1 age-EWAS CpG; down in senescence',
    gwasTrait: 'Metabolic frailty (p = 1e-9, L2G 0.64)',
    pubmedCount: 12,
    familyNote: 'Secreted axon-guidance ligand',
  },
  {
    gene: 'GPX7',
    rank: 7,
    looSurvives: 3,
    pLong: 0.32,
    priorPct: 97.3,
    humanPct: 97.3,
    convergencePct: 97.3,
    direction: 'uncertain',
    pPro: 0.22,
    humanEvidence: 'Plasma protein z = +4.2; 1 age-EWAS CpG; Palmer cross-species ↓',
    gwasTrait: 'No fine-mapped GWAS lead',
    pubmedCount: 20,
    familyNote: 'ER oxidative-stress sensor',
  },
  {
    gene: 'PLPP3',
    rank: 8,
    looSurvives: 2,
    pLong: 0.43,
    priorPct: 98.9,
    humanPct: 95.6,
    convergencePct: 97.2,
    direction: 'uncertain',
    pPro: 0.29,
    humanEvidence: '2 age-EWAS CpGs; 1 chronological-clock CpG; high pLI constraint',
    gwasTrait: 'Multimorbidity frailty (p = 9e-9, L2G 0.72)',
    pubmedCount: 2,
    familyNote: 'Phospholipid phosphatase · 2 ageing papers',
  },
  {
    gene: 'GAD1',
    rank: 9,
    looSurvives: 3,
    pLong: 0.34,
    priorPct: 97.6,
    humanPct: 95.8,
    convergencePct: 96.7,
    direction: 'uncertain',
    pPro: 0.27,
    humanEvidence: 'GTEx z = −4.2 (0 ↑, 2 ↓); 1 mortality-clock + 1 causal-clock CpG',
    gwasTrait: 'No fine-mapped GWAS lead',
    pubmedCount: 15,
    familyNote: 'Glutamate decarboxylase 1',
  },
  {
    gene: 'MCM4',
    rank: 10,
    looSurvives: 3,
    pLong: 0.27,
    priorPct: 95.9,
    humanPct: 97.5,
    convergencePct: 96.7,
    direction: 'pro',
    pPro: 0.66,
    humanEvidence: 'GTEx z = −3.7 (2 ↑, 8 ↓); down in cellular senescence',
    gwasTrait: 'Leukocyte telomere length (p = 2e-17, L2G 0.97)',
    pubmedCount: 5,
    familyNote: 'Minichromosome maintenance helicase',
  },
  {
    gene: 'USP10',
    rank: 11,
    looSurvives: 3,
    pLong: 0.29,
    priorPct: 96.5,
    humanPct: 96.6,
    convergencePct: 96.5,
    direction: 'anti',
    pPro: 0.14,
    humanEvidence: 'GTEx z = −5.4 (0 ↑, 7 ↓); 1 age-EWAS CpG; chrono + mortality clock CpGs',
    gwasTrait: 'No fine-mapped GWAS lead',
    pubmedCount: 13,
    familyNote: 'Ubiquitin-specific peptidase 10',
  },
  {
    gene: 'SYNE2',
    rank: 12,
    looSurvives: 2,
    pLong: 0.30,
    priorPct: 96.7,
    humanPct: 96.5,
    convergencePct: 96.6,
    direction: 'pro',
    pPro: 0.58,
    humanEvidence: 'Plasma protein z = +5.6; 1 age-EWAS CpG',
    gwasTrait: 'Youthful appearance (p = 3e-14, L2G 0.56)',
    pubmedCount: 2,
    familyNote: 'Nuclear envelope spectrin · 2 ageing papers',
  },
];

export const SPECIES_GRADIENT: SpeciesGradientDatum[] = [
  { species: 'Mouse', latin: 'M. musculus', mya: '~90 Mya', auroc: 0.611, somaAuroc: 0.591 },
  { species: 'Fruit fly', latin: 'D. melanogaster', mya: '~780 Mya', auroc: 0.561, somaAuroc: 0.592 },
  { species: 'Worm', latin: 'C. elegans', mya: '~780 Mya', auroc: 0.522, somaAuroc: 0.464 },
  { species: 'Yeast', latin: 'S. cerevisiae', mya: '~1,100 Mya', auroc: 0.493, somaAuroc: 0.526 },
];

export const CV_ABLATION: CvAblationDatum[] = [
  {
    regime: 'Gene-level 5×3 CV',
    integrated: 0.776,
    integratedSd: 0.01,
    omicsOnly: 0.653,
    note: 'AUPRC 0.26 at 7.2% prevalence (1,281 labelled / 17,849 conserved genes)',
  },
  {
    regime: 'Paralogue-held-out CV',
    integrated: 0.729,
    integratedSd: 0.02,
    omicsOnly: null,
    note: '1,932 same-orthologue paralogue groups held out in both outer & inner RWR folds',
  },
  {
    regime: 'Community-held-out CV',
    integrated: 0.711,
    integratedSd: 0.06,
    omicsOnly: 0.634,
    note: 'Entire STRING Louvain modules held out; interactome retains +0.077 cross-module gain',
  },
  {
    regime: 'Held-out GenAge-human',
    integrated: 0.78,
    integratedSd: 0.0,
    omicsOnly: 0.69,
    note: 'n = 19 strictly non-model mammal/human genes: 5 in top 500 vs 0.57 expected (p = 1.1e-5)',
  },
];

export const LEAKAGE_CONTROLS: LeakageControl[] = [
  {
    id: '01',
    title: 'Fold-safe & group-safe RWR',
    mechanism: 'Random-walk-with-restart recomputed per outer fold from training seeds only, with matching inner 5-fold splits for training genes.',
    metric: 'ΔAUROC +0.200 interactome',
  },
  {
    id: '02',
    title: 'Zero literature-mined edges',
    mechanism: 'STRING v12 combined scores rebuilt from non-text-mining channels using STRING prior correction (score ≥ 0.7) to prevent co-mention leakage.',
    metric: '0 text-mining edges',
  },
  {
    id: '03',
    title: 'Open Targets L2G fine-mapping',
    mechanism: 'Replaces positional GWAS MAPPED_GENE across 82 of 106 studies (1,360 loci): APOE 0.98 vs TOMM40 0.29; SH2B3 0.98 vs ATXN2 0.07.',
    metric: '96.7% longevity loci',
  },
  {
    id: '04',
    title: 'Honest direction transfer audit',
    mechanism: 'Pro vs anti Task B drops from 0.79 gene CV → 0.69 paralogue → 0.58 community → 0.56 (95% CI 0.46–0.67) invertebrate-to-mouse.',
    metric: 'Flagged low-confidence',
  },
];

// ==========================================================================
// PLATE 02: IN SILICO AGEING COHORT (Pio-Lopez, Hartl & Levin 2025 Audit)
// ==========================================================================
export type LineageKey = 'homeostatic' | 'direct' | 'naive';
export type ArmKey =
  | 'control'
  | 'misdiff'
  | 'competency'
  | 'gap_junction'
  | 'genetic'
  | 'reset_wrong';

export interface CohortArmDatum {
  lineage: LineageKey;
  arm: ArmKey;
  armLabel: string;
  eyeLossPct: number;
  medianEyeLoss: number | null; // null means >1500
  mouthLossPct: number;
  meanFitness: number;
  incidenceRate: number;
  note: string;
}

export const LINEAGE_INFO: Record<
  LineageKey,
  { label: string; prepattern: string; selection: string; logRankP: string }
> = {
  homeostatic: {
    label: 'Homeostatic',
    prepattern: 'Weak prepattern (amp 1.5) erased by noise during development',
    selection: 'Forced to evolve active intercellular maintenance via gap junctions',
    logRankP: 'χ² = 587.5, p = 7.92e-126',
  },
  direct: {
    label: 'Direct-encoding',
    prepattern: 'Strong prepattern (amp 3.0) surviving development autonomously',
    selection: 'Local cell-autonomous persistence; insensitive to gap-junction closure',
    logRankP: 'χ² = 290.8, p = 1.06e-61',
  },
  naive: {
    label: 'Noise-naive',
    prepattern: 'Strong prepattern (amp 3.0), evolved with zero cell-state noise',
    selection: 'Selection shadow: vulnerable to genetic drift in noisy adult life',
    logRankP: 'χ² = 223.8, p = 2.92e-47',
  },
};

export const ARM_LABELS: Record<ArmKey, string> = {
  control: 'Control (no damage)',
  gap_junction: 'Gap-junction closure',
  misdiff: 'Misdifferentiation noise',
  competency: 'Competency loss',
  genetic: 'Genetic damage',
  reset_wrong: 'Reset wrong cells (rejuv.)',
};

export const COHORT_MATRIX: CohortArmDatum[] = [
  // Homeostatic
  {
    lineage: 'homeostatic',
    arm: 'control',
    armLabel: ARM_LABELS.control,
    eyeLossPct: 0.0,
    medianEyeLoss: null,
    mouthLossPct: 0.0,
    meanFitness: 254.1,
    incidenceRate: 0.0,
    note: 'Non-replication of spontaneous ageing: 0/60 lose an eye or mouth across 1,500 steps.',
  },
  {
    lineage: 'homeostatic',
    arm: 'gap_junction',
    armLabel: ARM_LABELS.gap_junction,
    eyeLossPct: 100.0,
    medianEyeLoss: 757,
    mouthLossPct: 100.0,
    meanFitness: 222.3,
    incidenceRate: 1.5,
    note: 'Severing intercellular communication destroys every eye in the homeostatic lineage (100% vs 0% in direct/naive).',
  },
  {
    lineage: 'homeostatic',
    arm: 'misdiff',
    armLabel: ARM_LABELS.misdiff,
    eyeLossPct: 100.0,
    medianEyeLoss: 834,
    mouthLossPct: 100.0,
    meanFitness: 231.2,
    incidenceRate: 1.2,
    note: 'Ramping misdifferentiation noise overwhelms collective repair by median step 834.',
  },
  {
    lineage: 'homeostatic',
    arm: 'competency',
    armLabel: ARM_LABELS.competency,
    eyeLossPct: 86.7,
    medianEyeLoss: 1249,
    mouthLossPct: 75.0,
    meanFitness: 192.8,
    incidenceRate: 0.7,
    note: 'Attenuating cellular competency drives severe whole-body fitness decline (192.8 / 256).',
  },
  {
    lineage: 'homeostatic',
    arm: 'genetic',
    armLabel: ARM_LABELS.genetic,
    eyeLossPct: 0.0,
    medianEyeLoss: null,
    mouthLossPct: 0.0,
    meanFitness: 253.8,
    incidenceRate: 0.0,
    note: 'Active homeostatic feedback buffers mild weight drift completely over 1,500 steps.',
  },
  {
    lineage: 'homeostatic',
    arm: 'reset_wrong',
    armLabel: ARM_LABELS.reset_wrong,
    eyeLossPct: 1.7,
    medianEyeLoss: null,
    mouthLossPct: 0.0,
    meanFitness: 237.2,
    incidenceRate: 0.0,
    note: 'Targeted cell reset on the misdifferentiation background cuts eye loss from 100% to 1.7% (median 14 interventions).',
  },
  // Direct-encoding
  {
    lineage: 'direct',
    arm: 'control',
    armLabel: ARM_LABELS.control,
    eyeLossPct: 0.0,
    medianEyeLoss: null,
    mouthLossPct: 0.0,
    meanFitness: 255.7,
    incidenceRate: 0.0,
    note: 'Lifelong stability (255.7 / 256) with zero spontaneous organ loss across 60 organisms.',
  },
  {
    lineage: 'direct',
    arm: 'gap_junction',
    armLabel: ARM_LABELS.gap_junction,
    eyeLossPct: 0.0,
    medianEyeLoss: null,
    mouthLossPct: 0.0,
    meanFitness: 255.4,
    incidenceRate: 0.0,
    note: 'Evolutionary history dictates vulnerability: gap-junction closure causes 0% eye loss here vs 100% in homeostatic.',
  },
  {
    lineage: 'direct',
    arm: 'misdiff',
    armLabel: ARM_LABELS.misdiff,
    eyeLossPct: 25.0,
    medianEyeLoss: null,
    mouthLossPct: 11.7,
    meanFitness: 236.6,
    incidenceRate: 0.2,
    note: 'Partial degradation (25% eye loss); median survival exceeds 1,500 steps.',
  },
  {
    lineage: 'direct',
    arm: 'competency',
    armLabel: ARM_LABELS.competency,
    eyeLossPct: 88.3,
    medianEyeLoss: 1252,
    mouthLossPct: 66.7,
    meanFitness: 193.1,
    incidenceRate: 0.7,
    note: 'Competency loss strikes all three lineages similarly (median eye loss step 1,252).',
  },
  {
    lineage: 'direct',
    arm: 'genetic',
    armLabel: ARM_LABELS.genetic,
    eyeLossPct: 5.0,
    medianEyeLoss: null,
    mouthLossPct: 1.7,
    meanFitness: 255.4,
    incidenceRate: 0.0,
    note: 'Minimal genetic-drift vulnerability (3/60 organisms lose an eye).',
  },
  {
    lineage: 'direct',
    arm: 'reset_wrong',
    armLabel: ARM_LABELS.reset_wrong,
    eyeLossPct: 0.0,
    medianEyeLoss: null,
    mouthLossPct: 0.0,
    meanFitness: 237.2,
    incidenceRate: 0.0,
    note: 'Prevents the residual 25% misdifferentiation eye loss, but mean fitness gain over background is modest (+0.6).',
  },
  // Noise-naive
  {
    lineage: 'naive',
    arm: 'control',
    armLabel: ARM_LABELS.control,
    eyeLossPct: 0.0,
    medianEyeLoss: null,
    mouthLossPct: 0.0,
    meanFitness: 253.5,
    incidenceRate: 0.0,
    note: '0/60 lose an organ even without developmental noise exposure.',
  },
  {
    lineage: 'naive',
    arm: 'gap_junction',
    armLabel: ARM_LABELS.gap_junction,
    eyeLossPct: 0.0,
    medianEyeLoss: null,
    mouthLossPct: 0.0,
    meanFitness: 235.3,
    incidenceRate: 0.0,
    note: 'No eye loss under gap-junction closure, though baseline tissue sharpness softens.',
  },
  {
    lineage: 'naive',
    arm: 'misdiff',
    armLabel: ARM_LABELS.misdiff,
    eyeLossPct: 1.7,
    medianEyeLoss: null,
    mouthLossPct: 0.0,
    meanFitness: 183.3,
    incidenceRate: 0.0,
    note: 'Diffuse whole-body fitness drop (183.3 / 256) with rare focal eye threshold crossings.',
  },
  {
    lineage: 'naive',
    arm: 'competency',
    armLabel: ARM_LABELS.competency,
    eyeLossPct: 91.7,
    medianEyeLoss: 1206,
    mouthLossPct: 75.0,
    meanFitness: 201.2,
    incidenceRate: 0.8,
    note: 'Highest competency-loss incidence (91.7%; median eye loss step 1,206).',
  },
  {
    lineage: 'naive',
    arm: 'genetic',
    armLabel: ARM_LABELS.genetic,
    eyeLossPct: 43.3,
    medianEyeLoss: null,
    mouthLossPct: 43.3,
    meanFitness: 233.9,
    incidenceRate: 0.4,
    note: 'Selection shadow exposed: genetic drift hits 43.3% eye loss here vs 0% in homeostatic.',
  },
  {
    lineage: 'naive',
    arm: 'reset_wrong',
    armLabel: ARM_LABELS.reset_wrong,
    eyeLossPct: 0.0,
    medianEyeLoss: null,
    mouthLossPct: 0.0,
    meanFitness: 183.4,
    incidenceRate: 0.0,
    note: 'Without evolved maintenance machinery, cell-reset rejuvenation leaves mean fitness unchanged (183.4 vs 183.3).',
  },
];

export interface CoxHazardRow {
  term: string;
  hr: number;
  ciLow: number;
  ciHigh: number;
  pValue: string;
}

export const COX_HAZARDS: CoxHazardRow[] = [
  { term: 'Competency loss', hr: 16.2, ciLow: 9.76, ciHigh: 26.7, pValue: '2.61e-27' },
  { term: 'Misdifferentiation noise', hr: 11.8, ciLow: 7.01, ciHigh: 20.0, pValue: '2.20e-20' },
  { term: 'Gap-junction closure', hr: 10.5, ciLow: 6.15, ciHigh: 18.0, pValue: '7.76e-18' },
  { term: 'Genetic damage', hr: 2.32, ciLow: 1.30, ciHigh: 4.12, pValue: '4.14e-3' },
  { term: 'Dev. fitness (per cell)', hr: 0.926, ciLow: 0.877, ciHigh: 0.978, pValue: '5.61e-3' },
];

// ==========================================================================
// PLATE 05: APHASIA AID AAC TILES
// ==========================================================================
export interface AacTile {
  id: string;
  label: string;
  category: 'needs' | 'feelings' | 'responses';
  phrase: string;
  gesture: string;
  icon: 'water' | 'coffee' | 'help' | 'pain' | 'rest' | 'yes' | 'stop' | 'thanks';
}

export const AAC_TILES: AacTile[] = [
  { id: 'water', label: 'Water', category: 'needs', phrase: 'I would like some water, please.', gesture: 'Tap / gaze', icon: 'water' },
  { id: 'coffee', label: 'Coffee', category: 'needs', phrase: 'Could I have a coffee?', gesture: 'Tap / gaze', icon: 'coffee' },
  { id: 'help', label: 'Help', category: 'needs', phrase: 'I need a hand with this.', gesture: 'Raised hand', icon: 'help' },
  { id: 'pain', label: 'Pain', category: 'feelings', phrase: 'I am in discomfort right now.', gesture: 'Brow furrow prompt', icon: 'pain' },
  { id: 'rest', label: 'Rest', category: 'feelings', phrase: 'I need a short break.', gesture: 'Tap / blink', icon: 'rest' },
  { id: 'yes', label: 'Yes', category: 'responses', phrase: 'Yes, that is right.', gesture: '👍 / Head nod', icon: 'yes' },
  { id: 'stop', label: 'Stop', category: 'responses', phrase: 'Please pause for a moment.', gesture: '✋ Open palm', icon: 'stop' },
  { id: 'thanks', label: 'Thank you', category: 'responses', phrase: 'Thank you for your patience.', gesture: 'Tap / smile', icon: 'thanks' },
];

// ==========================================================================
// PLATE 06: LLM WIKI KNOWLEDGE GRAPH
// ==========================================================================
export interface WikiNode {
  id: string;
  title: string;
  path: string;
  kind: 'hub' | 'concept' | 'raw' | 'index';
  x: number;
  y: number;
  summary: string;
  backlinks: string[];
  excerpt: string;
}

export const WIKI_NODES: WikiNode[] = [
  {
    id: 'llm-wiki',
    title: '[[LLM Wiki]]',
    path: 'notes/LLM Wiki.md',
    kind: 'hub',
    x: 270,
    y: 130,
    summary: 'Persistent agent-curated synthesis layer sitting above immutable raw sources without database lock-in.',
    backlinks: ['notes/Index.md', '[[Context Engineering]]', '[[Zettelkasten]]', '[[Basal Cognition]]'],
    excerpt: 'Separates human-owned raw sources (notes/raw/) from living concept pages maintained via Ingest · Query · Lint.',
  },
  {
    id: 'basal-cognition',
    title: '[[Basal Cognition]]',
    path: 'notes/Basal Cognition.md',
    kind: 'concept',
    x: 112,
    y: 66,
    summary: 'Goal-directed morphogenesis and bioelectric pattern homeostasis across cellular collectives (Levin lab).',
    backlinks: ['[[LLM Wiki]]', '[[Ageing Cohort]]', '[[Longevity Multi-Omics]]'],
    excerpt: 'Tests whether loss of anatomical set-point vs accumulated physical damage drives organ failure in NCA cohorts.',
  },
  {
    id: 'longevity-omics',
    title: '[[Longevity Multi-Omics]]',
    path: 'notes/Longevity Multi-Omics.md',
    kind: 'concept',
    x: 108,
    y: 196,
    summary: 'Convergence between conserved model-organism priors and label-free human ageing omics.',
    backlinks: ['[[LLM Wiki]]', '[[Basal Cognition]]', '[[Causal DAGs]]'],
    excerpt: 'Interactome guilt-by-association dominates supervised CV; L2G fine-mapping and paralogue holdout isolate true leads.',
  },
  {
    id: 'zettelkasten',
    title: '[[Zettelkasten]]',
    path: 'notes/Zettelkasten.md',
    kind: 'concept',
    x: 428,
    y: 64,
    summary: 'Atomic notes, Folgezettel branching, and bidirectional [[wiki-link]] provenance compatible with Obsidian.',
    backlinks: ['[[LLM Wiki]]', '[[Context Engineering]]'],
    excerpt: 'Filename equals canonical note title; every wikilink click opens or scaffolds an atomic Markdown file.',
  },
  {
    id: 'context-eng',
    title: '[[Context Engineering]]',
    path: 'notes/Context Engineering.md',
    kind: 'concept',
    x: 432,
    y: 196,
    summary: 'Structured synthesis over naive chunked RAG to prevent contradiction drift and retrieval amnesia.',
    backlinks: ['[[LLM Wiki]]', '[[Zettelkasten]]', 'notes/Index.md'],
    excerpt: 'Lint passes surface orphan notes, broken [[targets]], and stale claims against immutable raw sources.',
  },
  {
    id: 'raw-vault',
    title: 'notes/raw/',
    path: 'notes/raw/',
    kind: 'raw',
    x: 270,
    y: 34,
    summary: 'Immutable primary literature, transcripts, and benchmark notes never overwritten by automated passes.',
    backlinks: ['[[LLM Wiki]]', '[[Basal Cognition]]', '[[Zettelkasten]]'],
    excerpt: 'Read-only ground truth ingested into atomic concept pages with explicit source citations.',
  },
  {
    id: 'index-md',
    title: 'notes/Index.md',
    path: 'notes/Index.md',
    kind: 'index',
    x: 270,
    y: 226,
    summary: 'Canonical catalogue and append-only audit log recording every Ingest, Query, and Lint operation.',
    backlinks: ['[[LLM Wiki]]', '[[Longevity Multi-Omics]]', '[[Context Engineering]]'],
    excerpt: 'Keeps the full vault legible in one Markdown manifest for both humans and coding agents.',
  },
];

export const WIKI_EDGES: Array<[string, string]> = [
  ['raw-vault', 'llm-wiki'],
  ['raw-vault', 'basal-cognition'],
  ['raw-vault', 'zettelkasten'],
  ['basal-cognition', 'llm-wiki'],
  ['basal-cognition', 'longevity-omics'],
  ['longevity-omics', 'llm-wiki'],
  ['zettelkasten', 'llm-wiki'],
  ['context-eng', 'llm-wiki'],
  ['zettelkasten', 'context-eng'],
  ['llm-wiki', 'index-md'],
  ['longevity-omics', 'index-md'],
  ['context-eng', 'index-md'],
];

// ==========================================================================
// MONASH MHDA (2024–2026) COMPETENCY PROVENANCE LEDGER
// ==========================================================================
export interface UnitProvenance {
  pillar: 'Biostatistics' | 'Epidemiology & Causal Inference' | 'Data Analytics & Bioinformatics' | 'Practice';
  code: string;
  title: string;
  methods: string;
  specimenRef: string;
}

export const MONASH_PROVENANCE: UnitProvenance[] = [
  {
    pillar: 'Biostatistics',
    code: 'EPM5026',
    title: 'Mathematical Foundations',
    methods: 'Logit-percentile transformations, probability calibration, non-parametric Wilcoxon signed-rank tests',
    specimenRef: 'FIG 01 · FIG 02',
  },
  {
    pillar: 'Biostatistics',
    code: 'EPM5003',
    title: 'Statistical Inference',
    methods: 'Welch randomised mean contrasts, bootstrap & analytic 95% CIs, Benjamini-Hochberg FDR control',
    specimenRef: 'FIG 01 · FIG 02',
  },
  {
    pillar: 'Biostatistics',
    code: 'EPM5027 / EPM5028',
    title: 'Regression Modelling I & II',
    methods: 'Kaplan-Meier survival curves, multivariate log-rank tests, lineage-stratified Cox proportional hazards & Schoenfeld residual checks',
    specimenRef: 'FIG 02',
  },
  {
    pillar: 'Epidemiology & Causal Inference',
    code: 'MPH5040',
    title: 'Introductory Epidemiology',
    methods: 'Cumulative incidence, incidence rates per 1,000 organism-steps, cohort censoring & median survival',
    specimenRef: 'FIG 02',
  },
  {
    pillar: 'Epidemiology & Causal Inference',
    code: 'EPM5018',
    title: 'Causal Inference',
    methods: 'Confounding-by-indication DAGs, naive observational vs randomised arm contrasts (5× lineage bias audit)',
    specimenRef: 'FIG 02',
  },
  {
    pillar: 'Epidemiology & Causal Inference',
    code: 'EPM5030',
    title: 'Human Health & Disease Processes',
    methods: 'Hallmarks of ageing, telomere attrition, SASP inflammaging, multi-organ physiological reserve & Gompertz-Makeham mortality',
    specimenRef: 'FIG 01 · FIG 03',
  },
  {
    pillar: 'Data Analytics & Bioinformatics',
    code: 'BMS5021',
    title: 'Bioinformatics',
    methods: 'Alliance orthology, Open Targets L2G fine-mapping, GTEx tissue age regressions, DNAm clocks, STRING v12 interactome RWR',
    specimenRef: 'FIG 01 · FIG 02',
  },
  {
    pillar: 'Data Analytics & Bioinformatics',
    code: 'ETC5250',
    title: 'Machine Learning',
    methods: 'Positive-unlabelled HGB & penalised logistic regression, paralogue & Louvain community-held-out CV, permutation importance',
    specimenRef: 'FIG 01 · FIG 02',
  },
  {
    pillar: 'Data Analytics & Bioinformatics',
    code: 'EPM5029 / ETC5510',
    title: 'Health Data Analytics & Data Analysis',
    methods: 'Multi-modal clinical & omics exploration, uncertainty-first interactive diagnostics, empirical-Bayes shrinkage',
    specimenRef: 'FIG 01 · FIG 03',
  },
  {
    pillar: 'Data Analytics & Bioinformatics',
    code: 'FIT5196 / FIT9136',
    title: 'Data Wrangling & Python',
    methods: 'Vectorised NumPy NCA, CMA-ES neuroevolution, PyArrow/Pandas tidy pipelines, deterministic cross-language parity harnesses',
    specimenRef: 'FIG 01 · FIG 02 · FIG 04',
  },
  {
    pillar: 'Practice',
    code: 'ETC5513',
    title: 'Collaborative & Reproducible Practices',
    methods: 'Pinned uv lockfiles, Makefile single-command reproduction, CI report verification, leakage unit-test suites',
    specimenRef: 'FIG 01 · FIG 02',
  },
  {
    pillar: 'Practice',
    code: 'EPM5032 / MPH5289',
    title: 'Group Case Study & Professional Practice',
    methods: 'Privacy-preserving on-device clinical interfaces (local-first PWA/IndexedDB), transparent reporting of negative results',
    specimenRef: 'FIG 02 · FIG 05',
  },
];

// ==========================================================================
// BACKGROUND & RECORD
// ==========================================================================
export interface RecordEntry {
  period: string;
  organisation: string;
  location: string;
  role: string;
  detail: string;
}

export const RECORD_ENTRIES: RecordEntry[] = [
  {
    period: '2024 – 2026',
    organisation: 'Monash University',
    location: 'Melbourne, Victoria',
    role: 'Master of Health Data Analytics',
    detail:
      'Specialising in bioinformatics for longevity and ageing research, biostatistical survival modelling, causal inference, and reproducible multi-omics pipelines.',
  },
  {
    period: '2026',
    organisation: 'Melbourne Integrative Genomics (MIG)',
    location: 'Melbourne, Victoria',
    role: 'Biochemical Modelling & Single-Cell Inference Workshops',
    detail:
      'Stochastic chemical reaction networks, single-cell heterogeneity, maximum likelihood calibration, and parameter identifiability from scRNA-seq data in Julia.',
  },
  {
    period: 'Ongoing',
    organisation: 'Open Source & Melbourne Scientific Community',
    location: 'GitHub · Medium · Melbourne',
    role: 'Contributor & Technical Writer',
    detail:
      'Contributed a multi-omics visualisation module PR to 3b1b/manim; publishes technical writing on bioinformatics and basal cognition; active in Melbourne ML & AI meetups.',
  },
  {
    period: '2019',
    organisation: 'La Trobe University',
    location: 'Melbourne, Victoria',
    role: 'Best Performing Student — BUS5PR1 (Analytics Project)',
    detail:
      'Awarded top-performing postgraduate analytics capstone student at the 2019 Analytics Celebration Night.',
  },
  {
    period: '2016',
    organisation: 'CamEd Business School',
    location: 'Phnom Penh, Cambodia',
    role: 'Alumnus, Class of 2016',
    detail:
      'Quantitative foundation in Phnom Penh prior to relocating to Melbourne for postgraduate analytics, health data science, and computational biology.',
  },
];
