import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileSearch,
  GitCompare,
  ShieldCheck,
} from 'lucide-react';
import { EvidaraLogo } from '@/components/common/EvidaraLogo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

const CORE_FEATURES = [
  {
    icon: BookOpen,
    title: 'Scholarly Corpus Organization',
    description:
      'Group peer-reviewed studies inside isolated research workspaces with explicit methodology metadata and role-based team collaboration.',
  },
  {
    icon: FileSearch,
    title: 'Claim-to-Passage Traceability',
    description:
      'Inspect structured claims alongside research questions, sample sizes, datasets, and exact verbatim passage citations.',
  },
  {
    icon: GitCompare,
    title: 'Methodology & Conflict Review',
    description:
      'Distinguish true empirical contradictions from cohort, baseline, or assay differences using neutral evidence classifications.',
  },
  {
    icon: ShieldCheck,
    title: 'Multi-Tenant Research Governance',
    description:
      'Enforce strict workspace-level membership isolation with Owner, Admin, and Member permissions backed by Spring Security.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Discover & Curate',
    description:
      'Search across indexed scientific literature and assign relevant studies to an isolated research workspace.',
  },
  {
    step: '02',
    title: 'Extract Claims & Methods',
    description:
      'Capture normalized claim statements together with sample sizes, datasets, baselines, and evaluation metrics.',
  },
  {
    step: '03',
    title: 'Compare & Detect Divergence',
    description:
      'Place competing claims side by side to separate potential conflicts from context-dependent experimental differences.',
  },
  {
    step: '04',
    title: 'Trace Evidence & Gaps',
    description:
      'Verify every conclusion against original source passages and surface structured hypotheses for human review.',
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-[#202C35]">
      {/* Public Horizontal Top Navbar */}
      <header className="w-full border-b border-[#E6EBE8] bg-white">
        <div className="mx-auto flex min-h-[72px] w-full max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <EvidaraLogo to="/" />

          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#718096]"
          >
            <a href="#preview" className="transition-colors hover:text-[#202C35]">
              Interface
            </a>
            <a href="#features" className="transition-colors hover:text-[#202C35]">
              Capabilities
            </a>
            <a href="#workflow" className="transition-colors hover:text-[#202C35]">
              Workflow
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Button asChild size="default">
                <Link to="/dashboard">
                  Open Dashboard
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" size="default">
                  <Link to="/login">Sign In</Link>
                </Button>
                <Button asChild size="default">
                  <Link to="/register">
                    Get Started
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-[1380px] px-4 pt-16 pb-14 sm:px-6 lg:px-10 lg:pt-20 lg:pb-16">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <Badge variant="teal" className="px-3 py-1">
              Scientific Evidence &amp; Contradiction Intelligence
            </Badge>

            <h1 className="text-4xl font-semibold tracking-tight text-[#202C35] sm:text-5xl sm:leading-[1.12]">
              Understand the evidence behind scientific discoveries.
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#718096] sm:text-lg">
              Discover research, extract verifiable claims, identify potentially
              conflicting findings, and understand the methodologies behind
              them.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {isAuthenticated ? (
                <Button asChild size="lg">
                  <Link to="/dashboard">
                    Go to Workspace Dashboard
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg">
                    <Link to="/register">
                      Create Research Workspace
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link to="/login">Sign In to Existing Account</Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Realistic Product Interface Preview */}
          <div
            id="preview"
            className="mt-14 rounded-xl border border-[#E6EBE8] bg-white shadow-[0_6px_28px_rgba(32,44,53,0.05)] overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[#E6EBE8] bg-[#F7F9F8] px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold tracking-wide text-[#202C35]">
                  EVIDARA WORKSPACE PREVIEW
                </span>
                <Badge variant="neutral">Cardiovascular Biomarker Synthesis</Badge>
              </div>
              <Badge variant="teal">Traceable Comparison</Badge>
            </div>

            <div className="grid divide-y divide-[#E6EBE8] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              <div className="p-6 lg:col-span-7 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                    Contradiction Review · Claim A vs. Claim B
                  </span>
                  <Badge variant="teal">Context-dependent Difference</Badge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#E6EBE8] bg-[#F7F9F8]/60 p-4 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#347F76]">
                      Claim A · Chen et al. (2025)
                    </p>
                    <p className="text-sm leading-relaxed text-[#202C35]">
                      Lowering 24-hour glycemic CV below 28% reduces hs-CRP by
                      -0.41 mg/L after HbA1c adjustment.
                    </p>
                    <p className="font-mono text-xs text-[#718096]">
                      RCT · n = 1,420 · p &lt; 0.001
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#E6EBE8] bg-[#F7F9F8]/60 p-4 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                      Claim B · Okafor et al. (2024)
                    </p>
                    <p className="text-sm leading-relaxed text-[#202C35]">
                      Glycemic variability shows no independent hs-CRP link in
                      older adults once adjusted for eGFR.
                    </p>
                    <p className="font-mono text-xs text-[#718096]">
                      Cohort · n = 980 · p = 0.38
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-[#D3E7E1] bg-[#E8F2EF]/50 px-4 py-3 text-xs leading-relaxed text-[#202C35]">
                  <span className="font-semibold">Methodological Divergence: </span>
                  Paper A excluded CKD stages 2–3 whereas Paper B controlled for
                  renal clearance and frailty index.
                </div>
              </div>

              <div className="p-6 lg:col-span-5 space-y-4 bg-white">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                    Source Passage Provenance
                  </span>
                  <span className="font-mono text-xs text-[#347F76]">
                    Sec 3.2 · p. 7
                  </span>
                </div>
                <blockquote className="rounded-lg border-l-2 border-[#347F76] bg-[#F7F9F8] px-4 py-3.5 text-sm leading-relaxed text-[#202C35]">
                  “Participants achieving a 24-hour glycemic coefficient of
                  variation below 28% exhibited a statistically significant
                  reduction in circulating hs-CRP (-0.41 mg/L; 95% CI -0.56 to
                  -0.26; p &lt; 0.001) across all four follow-up visits...”
                </blockquote>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-md border border-[#E6EBE8] px-3 py-2">
                    <p className="text-[#718096]">Dataset</p>
                    <p className="mt-0.5 font-medium text-[#202C35]">
                      EU-CGM Multi-Center
                    </p>
                  </div>
                  <div className="rounded-md border border-[#E6EBE8] px-3 py-2">
                    <p className="text-[#718096]">Primary Metric</p>
                    <p className="mt-0.5 font-medium text-[#202C35]">
                      Log hs-CRP (mg/L)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Features */}
        <section
          id="features"
          className="border-t border-[#E6EBE8] bg-white py-16"
        >
          <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
            <div className="max-w-2xl space-y-2 mb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#347F76]">
                Platform Architecture
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-[#202C35] sm:text-3xl">
                Built for scientific rigor, not opaque chat summaries
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {CORE_FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-lg border border-[#E6EBE8] bg-[#F7F9F8]/40 p-6 space-y-3"
                  >
                    <div className="inline-flex rounded-md bg-[#E8F2EF] p-2.5 text-[#347F76]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-[#202C35]">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#718096]">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4-Step Workflow */}
        <section id="workflow" className="mx-auto max-w-[1380px] px-4 py-16 sm:px-6 lg:px-10">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#347F76]">
              Research Workflow
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#202C35] sm:text-3xl">
              From scattered literature to verifiable evidence synthesis
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-3"
              >
                <span className="inline-block font-mono text-xs font-semibold text-[#347F76]">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-semibold text-[#202C35]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#718096]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E6EBE8] bg-white py-8">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <EvidaraLogo to="/" compact />
            <span className="text-xs text-[#718096]">
              Scientific Evidence &amp; Contradiction Intelligence
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-[#718096]">
            <Link to="/login" className="hover:text-[#202C35]">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-[#202C35]">
              Create Account
            </Link>
            <span className="inline-flex items-center gap-1.5 text-[#347F76]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Phase 2 Auth &amp; Multi-Tenant Workspaces Active
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
