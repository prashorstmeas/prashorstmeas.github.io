import { useEffect, useState } from 'react';
import { AgeingCohortPlate } from './components/AgeingCohortPlate';
import { AphasiaPlate } from './components/AphasiaPlate';
import { LongevityPlate } from './components/LongevityPlate';
import { LucaPlate } from './components/LucaPlate';
import { VitaePlate } from './components/VitaePlate';
import { WikiGraphPlate } from './components/WikiGraphPlate';
import { MONASH_PROVENANCE, RECORD_ENTRIES, type UnitProvenance } from './data/portfolioData';

type SpecimenId = 'fig-01' | 'fig-02' | 'fig-03' | 'fig-04' | 'fig-05' | 'fig-06';
type PillarFilter = 'All' | UnitProvenance['pillar'];

const SPECIMENS: Array<{ id: SpecimenId; code: string; short: string }> = [
  { id: 'fig-01', code: '01', short: 'Longevity Omics' },
  { id: 'fig-02', code: '02', short: 'Ageing NCA' },
  { id: 'fig-03', code: '03', short: 'VITAE' },
  { id: 'fig-04', code: '04', short: 'LUCA' },
  { id: 'fig-05', code: '05', short: 'Aphasia AAC' },
  { id: 'fig-06', code: '06', short: 'LLM Wiki' },
];

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  );
  const [viewMode, setViewMode] = useState<'monograph' | 'focus'>('monograph');
  const [activeSpecimen, setActiveSpecimen] = useState<SpecimenId>('fig-01');
  const [pillarFilter, setPillarFilter] = useState<PillarFilter>('All');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('pm-theme', theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const copyEmail = async () => {
    const email = 'measprashorst@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      setToast(`Copied ${email} to clipboard`);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const handleSpecimenSelect = (id: SpecimenId) => {
    setActiveSpecimen(id);
    if (viewMode === 'monograph') {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredUnits =
    pillarFilter === 'All'
      ? MONASH_PROVENANCE
      : MONASH_PROVENANCE.filter((u) => u.pillar === pillarFilter);

  const showPlate = (id: SpecimenId) => viewMode === 'monograph' || activeSpecimen === id;

  return (
    <>
      <a className="skip-link" href="#specimens">
        Skip to interactive specimens
      </a>

      {/* STICKY INSTRUMENT MASTHEAD */}
      <header className="masthead" id="top">
        <div className="wrap masthead-inner">
          <a className="brand-mark" href="#top" aria-label="Prashorst Meas home">
            <span className="brand-stamp" aria-hidden="true">PM</span>
            <span className="brand-meta">
              <strong>Prashorst (Eric) Meas</strong>
              <span className="mono">MELBOURNE · MONASH MHDA</span>
            </span>
          </a>

          <nav className="masthead-nav" aria-label="Primary sections">
            <a href="#specimens">01 Specimens</a>
            <a href="#curriculum">02 MHDA Matrix</a>
            <a href="#record">03 Record</a>
          </nav>

          <div className="masthead-actions">
            <button
              type="button"
              className="ctrl-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle between Archival Paper and Nocturnal Instrument themes"
            >
              <span className="indicator-dot" aria-hidden="true" />
              <span>{theme === 'dark' ? 'Paper' : 'Instrument'}</span>
            </button>
            <a
              className="ctrl-btn is-primary"
              href="https://github.com/prashorstmeas"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* ASYMMETRIC EDITORIAL TITLE SHEET */}
        <section className="title-sheet">
          <div className="wrap title-grid">
            <div>
              <p className="kicker">
                <span>HEALTH DATA SCIENCE</span>
                <span>·</span>
                <span>LONGEVITY BIOINFORMATICS</span>
                <span>·</span>
                <span>BASAL COGNITION</span>
              </p>
              <h1 className="display-name">
                Prashorst <em>(Eric)</em> Meas
              </h1>
              <blockquote className="epigraph">
                “Harnessing collective intelligence to decode life’s programming language: DNA.”
              </blockquote>
              <p className="thesis-lead">
                Health data scientist in Melbourne specialising in bioinformatics for longevity and ageing research.
                Every plate below replaces static screenshots with a live, interactive specimen grounded directly in
                reproducible repositories—spanning multi-omics gene prioritisation, in silico survival epidemiology
                auditing goal-directed morphogenesis, multi-scale physiology, and local-first clinical software.
              </p>
              <div className="hero-links">
                <a className="ctrl-btn is-primary" href="#specimens">
                  Inspect 6 Live Specimens ↓
                </a>
                <button type="button" className="ctrl-btn" onClick={copyEmail}>
                  measprashorst@gmail.com
                </button>
                <a
                  className="ctrl-btn"
                  href="https://github.com/prashorstmeas"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  github.com/prashorstmeas ↗
                </a>
              </div>
            </div>

            <dl className="colophon-ledger" aria-label="Researcher colophon">
              <div className="ledger-row">
                <dt>Degree</dt>
                <dd>
                  Master of Health Data Analytics
                  <small>Monash University · 2024 – 2026</small>
                </dd>
              </div>
              <div className="ledger-row">
                <dt>Research</dt>
                <dd>
                  Longevity Genomics &amp; Ageing
                  <small>Multi-omics · Basal cognition · Survival models</small>
                </dd>
              </div>
              <div className="ledger-row">
                <dt>Location</dt>
                <dd>
                  Melbourne, Victoria
                  <small>37.8136° S, 144.9631° E · AEDT / AEST</small>
                </dd>
              </div>
              <div className="ledger-row">
                <dt>Toolchain</dt>
                <dd>
                  Python (uv) · R / Quarto · Julia
                  <small>TypeScript · React · Vite · Godot 4.7</small>
                </dd>
              </div>
              <div className="ledger-row">
                <dt>Interface</dt>
                <dd>
                  Zero Static UI Screenshots
                  <small>6 live Canvas / SVG scientific instruments</small>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* STICKY SPECIMEN INDEX BAR */}
        <div className="specimen-rail" role="navigation" aria-label="Specimen plate navigator">
          <div className="wrap specimen-rail-inner">
            <div className="specimen-tabs">
              {SPECIMENS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`specimen-tab ${activeSpecimen === s.id ? 'is-active' : ''}`}
                  onClick={() => handleSpecimenSelect(s.id)}
                >
                  <span>FIG {s.code}</span>
                  {s.short}
                </button>
              ))}
            </div>

            <div className="view-mode-group" role="group" aria-label="Layout reading mode">
              <button
                type="button"
                className={`view-mode-btn ${viewMode === 'monograph' ? 'is-active' : ''}`}
                onClick={() => setViewMode('monograph')}
              >
                All Plates
              </button>
              <button
                type="button"
                className={`view-mode-btn ${viewMode === 'focus' ? 'is-active' : ''}`}
                onClick={() => setViewMode('focus')}
              >
                Single Workbench
              </button>
            </div>
          </div>
        </div>

        {/* INTERACTIVE SPECIMEN PLATES */}
        <section className="specimens-section" id="specimens" aria-label="Interactive research specimens">
          <div className="wrap">
            {showPlate('fig-01') && <LongevityPlate theme={theme} />}
            {showPlate('fig-02') && <AgeingCohortPlate />}
            {showPlate('fig-03') && <VitaePlate theme={theme} />}
            {showPlate('fig-04') && <LucaPlate />}
            {showPlate('fig-05') && <AphasiaPlate />}
            {showPlate('fig-06') && <WikiGraphPlate />}
          </div>
        </section>

        {/* MONASH MHDA (2024–2026) COMPETENCY PROVENANCE LEDGER */}
        <section className="section-block" id="curriculum">
          <div className="wrap">
            <div className="section-header-row">
              <div>
                <p className="kicker" style={{ marginBottom: '6px' }}>
                  02 · ACADEMIC PROVENANCE
                </p>
                <h2 className="section-title">Master of Health Data Analytics — Methods &amp; Unit Ledger</h2>
                <p className="section-desc">
                  Direct mapping between biostatistical, epidemiological, bioinformatic, and reproducible engineering
                  methods demonstrated across these specimens and their Monash University (2024–2026) units.
                </p>
              </div>

              <div className="seg-group" role="group" aria-label="Filter Monash units by pillar">
                {(
                  [
                    'All',
                    'Biostatistics',
                    'Epidemiology & Causal Inference',
                    'Data Analytics & Bioinformatics',
                    'Practice',
                  ] as PillarFilter[]
                ).map((pillar) => (
                  <button
                    key={pillar}
                    type="button"
                    className={`seg-btn is-accent ${pillarFilter === pillar ? 'is-active' : ''}`}
                    onClick={() => setPillarFilter(pillar)}
                  >
                    {pillar}
                  </button>
                ))}
              </div>
            </div>

            <div className="provenance-table-wrap">
              <table className="provenance-table">
                <thead>
                  <tr>
                    <th>Unit</th>
                    <th>Course Title</th>
                    <th>Demonstrated Methods</th>
                    <th>Evidence</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUnits.map((u) => (
                    <tr key={u.code}>
                      <td className="unit-code">{u.code}</td>
                      <td style={{ fontWeight: 600, minWidth: '190px' }}>
                        {u.title}
                        <div className="mono" style={{ fontSize: '10.5px', fontWeight: 400, color: 'var(--ink-muted)' }}>
                          {u.pillar}
                        </div>
                      </td>
                      <td style={{ color: 'var(--ink-secondary)' }}>{u.methods}</td>
                      <td className="specimen-ref">{u.specimenRef}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* BACKGROUND & CHRONOLOGICAL RECORD */}
        <section className="section-block" id="record" style={{ borderBottom: 'none' }}>
          <div className="wrap">
            <div className="section-header-row">
              <div>
                <p className="kicker" style={{ marginBottom: '6px' }}>
                  03 · CHRONOLOGICAL RECORD
                </p>
                <h2 className="section-title">From Phnom Penh to Melbourne’s bioinformatics ecosystem</h2>
              </div>
            </div>

            <div className="record-ledger">
              {RECORD_ENTRIES.map((item) => (
                <div className="record-item" key={`${item.period}-${item.organisation}`}>
                  <div className="record-period">{item.period}</div>
                  <div>
                    <h3 className="record-org">{item.organisation}</h3>
                    <div className="record-loc">{item.location}</div>
                  </div>
                  <div>
                    <div className="record-role">{item.role}</div>
                    <p className="record-detail">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-colophon">
        <div className="wrap colophon-grid">
          <div className="colophon-copy">
            <p>
              <strong>Prashorst (Eric) Meas</strong> · Health Data Scientist &amp; Bioinformatician · Melbourne, Victoria
            </p>
            <small>
              Built with TypeScript, React 19, Vite, Canvas 2D &amp; interactive SVG · Zero static UI assets · Australian English
            </small>
          </div>
          <div className="masthead-actions">
            <a className="ctrl-btn" href="mailto:measprashorst@gmail.com">
              Email
            </a>
            <button type="button" className="ctrl-btn" onClick={copyEmail}>
              Copy Address
            </button>
            <a
              className="ctrl-btn"
              href="https://github.com/prashorstmeas"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub ↗
            </a>
            <a className="ctrl-btn" href="#top">
              Top ↑
            </a>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
