export type DataOrigin = 'UI_PREVIEW_SAMPLE';

export interface ScholarlyPaper {
  id: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  source: 'PubMed' | 'arXiv' | 'Crossref' | 'Nature Index';
  studyDesign: string;
  abstractPreview: string;
  sampleSize: string;
  dataset: string;
  dataOrigin: DataOrigin;
}

export interface EvidenceClaimRecord {
  id: string;
  paperId: string;
  paperTitle: string;
  claimStatement: string;
  researchQuestion: string;
  dataset: string;
  methodology: string;
  evaluationMetrics: string;
  sampleSize: string;
  reportedResults: string;
  citationSection: string;
  citationPage: number;
  verbatimPassage: string;
  dataOrigin: DataOrigin;
}

export type ConflictClassification =
  | 'Potential Conflict'
  | 'Context-dependent Difference'
  | 'Insufficient Evidence';

export interface ContradictionComparisonRecord {
  id: string;
  topic: string;
  classification: ConflictClassification;
  claimA: {
    statement: string;
    paperTitle: string;
    reportedResult: string;
  };
  claimB: {
    statement: string;
    paperTitle: string;
    reportedResult: string;
  };
  datasetDifferences: string;
  methodologyDifferences: string;
  evaluationMetrics: string;
  experimentalConditions: string;
  explanationPreview: string;
  dataOrigin: DataOrigin;
}

export interface MethodologyComparisonRow {
  id: string;
  paper: string;
  dataset: string;
  method: string;
  baseline: string;
  evaluationMetric: string;
  sampleSize: string;
  reportedResult: string;
  dataOrigin: DataOrigin;
}

export interface ResearchGapHypothesis {
  id: string;
  title: string;
  hypothesis: string;
  supportingPapers: string[];
  evidenceStrength: 'Moderate' | 'Preliminary' | 'Limited';
  reviewPrompt: string;
  dataOrigin: DataOrigin;
}
