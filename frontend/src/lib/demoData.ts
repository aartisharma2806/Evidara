import type {
  ContradictionComparisonRecord,
  EvidenceClaimRecord,
  MethodologyComparisonRow,
  ResearchGapHypothesis,
  ScholarlyPaper,
} from '@/types/research';

export const SAMPLE_PAPERS: ScholarlyPaper[] = [
  {
    id: 'paper-01',
    title:
      'Longitudinal Glycemic Variability and Cardiovascular Biomarkers Under Continuous Monitoring',
    authors: 'Chen L., Patel R., Lindqvist M.',
    year: 2025,
    venue: 'Journal of Clinical Endocrinology & Metabolism',
    source: 'PubMed',
    studyDesign: 'Randomized Controlled Trial',
    abstractPreview:
      'Multi-center 24-month cohort assessing continuous glucose variability against endothelial inflammatory markers across 1,420 adult participants.',
    sampleSize: 'n = 1,420',
    dataset: 'EU-CGM Multi-Center Cohort',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'paper-02',
    title:
      'Reassessing Baseline Glycemic Thresholds in Ambulatory Older Adult Cohorts',
    authors: 'Okafor T., Alvarez S., Novak P.',
    year: 2024,
    venue: 'Lancet Digital Health Proceedings',
    source: 'Crossref',
    studyDesign: 'Observational Cohort',
    abstractPreview:
      'Retrospective evaluation across 980 ambulatory patients over 65 showing attenuated biomarker correlation when adjusted for renal clearance.',
    sampleSize: 'n = 980',
    dataset: 'US-Geriatric Ambulatory Registry',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'paper-03',
    title:
      'Contrastive Claim Alignment Under Domain Shift in Biomedical Literature Benchmarks',
    authors: 'Sato H., Moreau C.',
    year: 2025,
    venue: 'ACL BioNLP Workshop',
    source: 'arXiv',
    studyDesign: 'Benchmark Evaluation',
    abstractPreview:
      'Evaluates cross-domain NLI calibration across curated scientific abstract pairs and full-text methods sections with strict provenance verification.',
    sampleSize: '4,850 claim pairs',
    dataset: 'SciFact-Extended + BioClaim-v2',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'paper-04',
    title:
      'Sensitivity of Inflammatory Cytokine Assays to Pre-Analytical Freeze-Thaw Cycles',
    authors: 'Kowalski B., Mensah A., Rivera J.',
    year: 2023,
    venue: 'Nature Protocols',
    source: 'Nature Index',
    studyDesign: 'Experimental Assay Study',
    abstractPreview:
      'Controlled laboratory protocol comparing IL-6 and CRP stability across one to five freeze-thaw cycles under standardized EDTA storage.',
    sampleSize: 'n = 310 serum aliquots',
    dataset: 'Basel Biobank Protocol Panel',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'paper-05',
    title:
      'Dose-Response Heterogeneity of High-Dose Vitamin D Supplementation on Bone Mineral Density',
    authors: 'Bergstrom K., Singh V.',
    year: 2024,
    venue: 'BMJ Open Evidence Synthesis',
    source: 'PubMed',
    studyDesign: 'Meta-Analysis',
    abstractPreview:
      'Subgroup stratified synthesis across 18 clinical trials separating baseline vitamin-D-deficient populations from replete control cohorts.',
    sampleSize: '18 trials (n = 9,140)',
    dataset: 'Pooled Vitamin D RCT Consortium',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
];

export const SAMPLE_EVIDENCE_CLAIMS: EvidenceClaimRecord[] = [
  {
    id: 'claim-01',
    paperId: 'paper-01',
    paperTitle: SAMPLE_PAPERS[0].title,
    claimStatement:
      'Reducing 24-hour glycemic coefficient of variation below 28% significantly lowers high-sensitivity CRP over 24 months in adults aged 35–64.',
    researchQuestion:
      'Does sustained reduction in intra-day glycemic variability reduce systemic vascular inflammation independent of mean HbA1c?',
    dataset: 'EU-CGM Multi-Center Cohort (12 European clinics)',
    methodology:
      'Double-blind randomized behavioral + CGM feedback intervention with quarterly fasting venous sampling.',
    evaluationMetrics: 'Change in log hs-CRP (mg/L), 95% CI, multivariable linear mixed model',
    sampleSize: 'n = 1,420 (710 intervention, 710 standard care)',
    reportedResults:
      'Mean hs-CRP reduction of -0.41 mg/L (95% CI -0.56 to -0.26, p < 0.001) after HbA1c adjustment.',
    citationSection: 'Results — Section 3.2, Table 2',
    citationPage: 7,
    verbatimPassage:
      '"Participants achieving a 24-hour glycemic coefficient of variation below 28% exhibited a statistically significant reduction in circulating hs-CRP (-0.41 mg/L; 95% CI -0.56 to -0.26; p < 0.001) across all four follow-up visits, persisting after adjustment for baseline HbA1c and statin therapy."',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'claim-02',
    paperId: 'paper-02',
    paperTitle: SAMPLE_PAPERS[1].title,
    claimStatement:
      'In ambulatory adults aged >= 65 with stage 2–3 renal impairment, glycemic variability is not independently associated with elevated hs-CRP.',
    researchQuestion:
      'Does the glycemic variability–inflammation association hold in older ambulatory cohorts with reduced eGFR?',
    dataset: 'US-Geriatric Ambulatory Registry (2019–2023)',
    methodology:
      'Retrospective observational cohort adjusting for eGFR, age, polypharmacy, and baseline frailty index.',
    evaluationMetrics: 'Adjusted standardized beta on log hs-CRP, Spearman rho',
    sampleSize: 'n = 980 (mean age 73.4 years)',
    reportedResults:
      'Attenuated non-significant association after eGFR adjustment (beta = 0.04, 95% CI -0.05 to 0.13, p = 0.38).',
    citationSection: 'Results — Renal Adjustment Subgroup',
    citationPage: 5,
    verbatimPassage:
      '"Once estimated glomerular filtration rate (eGFR) and frailty index were introduced into the multivariate model, continuous glucose variability showed no independent association with hs-CRP (standardized beta = 0.04, p = 0.38)."',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'claim-03',
    paperId: 'paper-04',
    paperTitle: SAMPLE_PAPERS[3].title,
    claimStatement:
      'Three or more freeze-thaw cycles induce measurable IL-6 degradation (>14%) unless protease stabilization is applied prior to aliquoting.',
    researchQuestion:
      'How do repeated freeze-thaw cycles affect reproducibility of serum inflammatory cytokine measurements?',
    dataset: 'Basel Biobank Protocol Panel',
    methodology:
      'Paired-aliquot controlled split experiment across 1 to 5 controlled -80C/+20C cycles using multiplex ELISA.',
    evaluationMetrics: 'Mean percentage recovery relative to cycle-0 baseline, CV%',
    sampleSize: 'n = 310 paired serum aliquots',
    reportedResults:
      'IL-6 mean recovery dropped to 84.6% at cycle 3 (p = 0.004); hs-CRP remained stable at 98.1%.',
    citationSection: 'Experimental Findings — Section 4.1',
    citationPage: 11,
    verbatimPassage:
      '"Unstabilized EDTA plasma aliquots subjected to three freeze-thaw cycles demonstrated a 15.4% mean decline in recoverable IL-6 (p = 0.004), whereas hs-CRP concentrations varied by less than 2% across five cycles."',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
];

export const SAMPLE_CONTRADICTIONS: ContradictionComparisonRecord[] = [
  {
    id: 'cmp-01',
    topic: 'Glycemic Variability & Vascular Inflammation (hs-CRP)',
    classification: 'Context-dependent Difference',
    claimA: {
      statement:
        'Lowering 24-hour glycemic coefficient of variation below 28% significantly reduces circulating hs-CRP independent of HbA1c.',
      paperTitle: SAMPLE_PAPERS[0].title,
      reportedResult: '-0.41 mg/L hs-CRP (p < 0.001, n = 1,420)',
    },
    claimB: {
      statement:
        'Glycemic variability shows no independent association with hs-CRP once adjusted for renal clearance and frailty.',
      paperTitle: SAMPLE_PAPERS[1].title,
      reportedResult: 'beta = 0.04 (p = 0.38, n = 980)',
    },
    datasetDifferences:
      'Paper A sampled middle-aged European adults (35–64 yrs, normal eGFR); Paper B analyzed an older US registry (mean age 73.4 yrs) with prevalent CKD stage 2–3.',
    methodologyDifferences:
      'Paper A used randomized prospective CGM feedback; Paper B conducted a retrospective registry regression including eGFR and frailty covariates omitted in Paper A.',
    evaluationMetrics: 'Linear mixed model log hs-CRP vs. cross-sectional standardized beta.',
    experimentalConditions:
      'Prospective fasting morning venous draws vs. routine ambulatory clinic visit samples.',
    explanationPreview:
      'Findings diverge primarily due to cohort age distribution and renal-clearance confounding rather than assay disagreement.',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'cmp-02',
    topic: 'High-Dose Vitamin D Supplementation & Bone Mineral Density',
    classification: 'Potential Conflict',
    claimA: {
      statement:
        'Daily 4,000 IU supplementation yields modest lumbar spine BMD gains over 12 months in deficient adults.',
      paperTitle: 'Bergstrom K., Singh V. (2024) — Deficient Subgroup',
      reportedResult: '+1.8% lumbar BMD (95% CI 0.7% to 2.9%)',
    },
    claimB: {
      statement:
        'High-dose vitamin D (>= 4,000 IU/day) reduces radial cortical BMD compared with 400 IU/day in vitamin-D-replete adults.',
      paperTitle: 'Calgary High-Dose Trial Reference Entry',
      reportedResult: '-1.2% radial BMD difference (p = 0.02)',
    },
    datasetDifferences:
      'Deficient baseline (< 30 nmol/L 25(OH)D) vs. vitamin-D-replete baseline (> 75 nmol/L).',
    methodologyDifferences:
      'Pooled meta-regression across DXA lumbar measurements vs. high-resolution peripheral QCT at distal radius.',
    evaluationMetrics: 'DXA areal BMD (%) vs. HR-pQCT volumetric cortical BMD (%).',
    experimentalConditions:
      '12-month intervention vs. 36-month continuous high-dose exposure.',
    explanationPreview:
      'Baseline 25(OH)D status and skeletal imaging modality differ substantially and require stratified review.',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'cmp-03',
    topic: 'Freeze-Thaw Stability of Multiplexed Cytokine Panels',
    classification: 'Insufficient Evidence',
    claimA: {
      statement:
        'Three freeze-thaw cycles degrade IL-6 recovery by >14% in unstabilized EDTA aliquots.',
      paperTitle: SAMPLE_PAPERS[3].title,
      reportedResult: '84.6% recovery at cycle 3 (p = 0.004)',
    },
    claimB: {
      statement:
        'Automated biobank processing shows stable cytokine signatures up to 4 cycles when stored in polypropylene micro-tubes.',
      paperTitle: 'Nordic Biobank QA Technical Note',
      reportedResult: '94.0% recovery (n = 42, unpowered)',
    },
    datasetDifferences: 'n = 310 standardized panel vs. n = 42 single-site QA samples.',
    methodologyDifferences:
      'Multiplex ELISA with matched cycle-0 controls vs. retrospective plate normalization.',
    evaluationMetrics: 'Mean percentage recovery & intra-assay CV%.',
    experimentalConditions:
      'Tube material, thaw temperature ramp, and protease inhibitor protocols are inconsistently reported in Note B.',
    explanationPreview:
      'Small sample size (n = 42) and missing thaw-duration metadata prevent conclusive contradiction assessment.',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
];

export const SAMPLE_METHODOLOGY_ROWS: MethodologyComparisonRow[] = [
  {
    id: 'meth-01',
    paper: 'Chen et al. (2025) — EU-CGM',
    dataset: 'EU-CGM Cohort (n = 1,420)',
    method: 'Double-blind RCT + CGM feedback',
    baseline: 'Standard HbA1c counseling',
    evaluationMetric: 'Log hs-CRP change (mg/L)',
    sampleSize: '1,420',
    reportedResult: '-0.41 mg/L (p < 0.001)',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'meth-02',
    paper: 'Okafor et al. (2024) — Geriatric Registry',
    dataset: 'US-Geriatric Registry (n = 980)',
    method: 'Retrospective cohort + eGFR adjustment',
    baseline: 'Unadjusted linear model',
    evaluationMetric: 'Standardized beta (hs-CRP)',
    sampleSize: '980',
    reportedResult: 'beta = 0.04 (p = 0.38)',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'meth-03',
    paper: 'Sato & Moreau (2025) — BioNLP',
    dataset: 'SciFact-Ext + BioClaim-v2',
    method: 'DeBERTa-v3 NLI + Passage Calibrator',
    baseline: 'Unweighted zero-shot NLI',
    evaluationMetric: 'Macro-F1 & ECE',
    sampleSize: '4,850 pairs',
    reportedResult: '0.83 F1 / 0.041 ECE',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'meth-04',
    paper: 'Kowalski et al. (2023) — Biobank QA',
    dataset: 'Basel Biobank Panel (n = 310)',
    method: 'Split-aliquot freeze-thaw assay',
    baseline: 'Cycle-0 fresh plasma aliquot',
    evaluationMetric: '% Recovery vs. cycle 0',
    sampleSize: '310',
    reportedResult: '84.6% IL-6 / 98.1% CRP',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
];

export const SAMPLE_RESEARCH_GAPS: ResearchGapHypothesis[] = [
  {
    id: 'gap-01',
    title:
      'Stratified Glycemic Variability Trials Across Moderate Renal Impairment (eGFR 30–60)',
    hypothesis:
      'Existing randomized CGM trials exclude or under-sample adults with stage 2–3 CKD, leaving unresolved whether renal clearance mediates or masks glycemic-inflammation responses.',
    supportingPapers: [SAMPLE_PAPERS[0].title, SAMPLE_PAPERS[1].title],
    evidenceStrength: 'Moderate',
    reviewPrompt:
      'Candidate hypothesis for investigator review: verify inclusion/exclusion criteria in EU-CGM appendix before designing a stratified replication.',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'gap-02',
    title:
      'Standardized Pre-Analytical Freeze-Thaw Reporting in Observational Cytokine Cohorts',
    hypothesis:
      'Retrospective biobank studies rarely report aliquot freeze-thaw counts, which may introduce systematic attenuation bias in IL-6 measurements compared with hs-CRP.',
    supportingPapers: [SAMPLE_PAPERS[3].title, SAMPLE_PAPERS[1].title],
    evidenceStrength: 'Preliminary',
    reviewPrompt:
      'Candidate hypothesis for investigator review: audit biobank handling protocols across compared cohorts.',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
  {
    id: 'gap-03',
    title:
      'Cross-Modality Calibration Between DXA Lumbar Density and HR-pQCT Cortical Density',
    hypothesis:
      'Apparent high-dose vitamin D discrepancies may reflect site-specific cortical vs. trabecular bone turnover measured by incompatible imaging modalities.',
    supportingPapers: [SAMPLE_PAPERS[4].title],
    evidenceStrength: 'Limited',
    reviewPrompt:
      'Candidate hypothesis for investigator review: insufficient paired imaging data in current sample corpus.',
    dataOrigin: 'UI_PREVIEW_SAMPLE',
  },
];

export const SAMPLE_ACTIVITY_FEED = [
  {
    id: 'act-1',
    title: 'Sample corpus indexed for workspace UI preview',
    detail: '5 scholarly reference records ready for Phase 3+ extraction',
    time: 'Preview',
  },
  {
    id: 'act-2',
    title: 'Claim-to-passage traceability matrix formatted',
    detail: '3 example empirical claims paired with verbatim citations',
    time: 'Preview',
  },
  {
    id: 'act-3',
    title: 'Phase 2 authentication & workspace RBAC active',
    detail: 'Live multi-tenant workspaces, members, and invitation flows',
    time: 'Live API',
  },
] as const;
