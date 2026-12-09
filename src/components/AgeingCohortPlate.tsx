import { useEffect, useMemo, useState } from 'react';
import {
  ARM_LABELS,
  COHORT_MATRIX,
  COX_HAZARDS,
  LINEAGE_INFO,
  type ArmKey,
  type LineageKey,
} from '../data/portfolioData';

type SideTab = 'cohort' | 'cox' | 'dag';

function hashCell(r: number, c: number, seed: number): number {
  let x = (r * 73856093) ^ (c * 19349663) ^ (seed * 83492791);
  x = ((x >> 16) ^ x) * 0x45d9f3b;
  x = ((x >> 16) ^ x) * 0x45d9f3b;
  x = (x >> 16) ^ x;
  return (x >>> 0) / 4294967296;
}

type CellKind = 'bg' | 'face' | 'eye' | 'mouth';

function targetKind(r: number, c: number): CellKind {
  const dr = r - 7.5;
  const dc = c - 7.5;
  const dist = Math.hypot(dr, dc);
  if (dist > 6.6) return 'bg';

  // Left & right eyes
  const leftEye = (r === 5 || r === 6) && (c === 5 || c === 6);
  const rightEye = (r === 5 || r === 6) && (c === 9 || c === 10);
  if (leftEye || rightEye) return 'eye';

  // Smile arc
  const mouth =
    (r === 10 && (c === 4 || c === 11)) ||
    (r === 11 && c >= 5 && c <= 10);
  if (mouth) return 'mouth';

  return 'face';
}

export function AgeingCohortPlate() {
  const [lineage, setLineage] = useState<LineageKey>('homeostatic');
  const [arm, setArm] = useState<ArmKey>('gap_junction');
  const [step, setStep] = useState<number>(820);
  const [playing, setPlaying] = useState<boolean>(false);
  const [sideTab, setSideTab] = useState<SideTab>('cohort');

  const datum = useMemo(
    () => COHORT_MATRIX.find((d) => d.lineage === lineage && d.arm === arm) ?? COHORT_MATRIX[0],
    [lineage, arm]
  );

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((prev) => (prev >= 1500 ? 0 : Math.min(1500, prev + 25)));
    }, 110);
    return () => window.clearInterval(id);
  }, [playing]);

  // Compute deterministic 16x16 NCA tissue state reflecting the real lineage × arm kinetics
  const cells = useMemo(() => {
    const devProgress = Math.min(step / 35, 1);
    const adultFrac = step <= 35 ? 0 : Math.min((step - 35) / 1465, 1);
    const eyeDeg =
      datum.eyeLossPct === 0
        ? 0
        : datum.medianEyeLoss
          ? Math.max(0, Math.min(1, (step - (datum.medianEyeLoss - 260)) / 360)) * (datum.eyeLossPct / 100)
          : adultFrac * (datum.eyeLossPct / 100) * 0.65;
    const bodyLoss = Math.max(0, (256 - datum.meanFitness) / 256) * adultFrac * 1.45;
    const isRejuv = arm === 'reset_wrong' && lineage === 'homeostatic';

    const list: Array<{ key: string; color: string }> = [];
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        const kind = targetKind(r, c);
        const h1 = hashCell(r, c, Math.floor(step / 40) + lineage.length * 13 + arm.length * 7);
        const hStatic = hashCell(r, c, 91 + lineage.length * 17);

        let color = '#101a22'; // background void
        if (kind === 'bg') {
          if (bodyLoss > 0.24 && h1 < bodyLoss * 0.16 && Math.hypot(r - 7.5, c - 7.5) < 7.4) {
            color = '#2b3944';
          }
        } else {
          // Growing radially during development (steps 0-35)
          const radial = Math.hypot(r - 7.5, c - 7.5) / 6.7;
          if (radial > devProgress + 0.08) {
            color = '#12202a';
          } else if (kind === 'eye') {
            if (eyeDeg > 0.35 + hStatic * 0.55) {
              color = '#42525b'; // vanished eye reverted to noisy face
            } else if (isRejuv && step > 200 && h1 < 0.28) {
              color = '#66c2b3'; // active cell-reset repair pulse
            } else {
              color = '#ea6a43'; // intact eye organ
            }
          } else if (kind === 'mouth') {
            const mouthDeg = (datum.mouthLossPct / 100) * adultFrac * 1.25;
            if (mouthDeg > 0.35 + hStatic * 0.55) {
              color = '#3b4a54';
            } else {
              color = '#e1b25d'; // intact mouth organ
            }
          } else {
            // Face tissue
            if (bodyLoss > 0.12 && h1 < bodyLoss * 0.65) {
              color = isRejuv && h1 < bodyLoss * 0.32 ? '#66c2b3' : '#253540';
            } else {
              color = '#2b7a80';
            }
          }
        }
        list.push({ key: `${r}-${c}`, color });
      }
    }
    return list;
  }, [step, datum, arm, lineage]);

  const liveFitness = useMemo(() => {
    if (step <= 35) return Math.round((step / 35) * 255);
    const adultFrac = (step - 35) / 1465;
    const drop = (255 - datum.meanFitness) * Math.min(1.25, adultFrac * 1.35);
    return Math.max(150, Math.round((255 - drop) * 10) / 10);
  }, [step, datum]);

  const eyeIntact = datum.medianEyeLoss === null ? true : step < datum.medianEyeLoss;

  return (
    <article className="plate" id="fig-02">
      <div className="plate-head">
        <div>
          <div className="plate-index">
            <span>FIG 02 · BASAL COGNITION &amp; SURVIVAL EPIDEMIOLOGY</span>
            <span className="unit-chip">EPM5028 · EPM5018 · MPH5040 · EPM5003</span>
          </div>
          <h2 className="plate-title">Ageing as Loss of Goal-Directedness: In Silico Cohort Study</h2>
          <p className="plate-subtitle">
            Reproducible replication and epidemiological audit of Pio-Lopez, Hartl &amp; Levin (2025, <em>Advanced Science</em>)
            across 1,440 Neural Cellular Automata organisms (3 independently evolved lineages × 8 randomised study arms × 1,500
            lifespan steps).
          </p>
        </div>
        <div className="plate-meta-right">
          <a
            className="plate-repo-link"
            href="https://github.com/prashorstmeas/ageing-cohort"
            target="_blank"
            rel="noopener noreferrer"
          >
            prashorstmeas/ageing-cohort ↗
          </a>
          <span className="plate-status-note">0 / 180 spontaneous organ loss · Cox C-index 0.730</span>
        </div>
      </div>

      <div className="instrument-frame">
        <div className="instrument-toolbar">
          <div className="seg-group" role="group" aria-label="Select evolved lineage">
            {(['homeostatic', 'direct', 'naive'] as LineageKey[]).map((key) => (
              <button
                key={key}
                type="button"
                className={`seg-btn is-accent ${lineage === key ? 'is-active' : ''}`}
                onClick={() => setLineage(key)}
              >
                {LINEAGE_INFO[key].label}
              </button>
            ))}
          </div>

          <div className="seg-group" role="tablist" aria-label="Statistical panel view">
            <button
              type="button"
              role="tab"
              aria-selected={sideTab === 'cohort'}
              className={`seg-btn ${sideTab === 'cohort' ? 'is-active' : ''}`}
              onClick={() => setSideTab('cohort')}
            >
              Cohort Incidence
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sideTab === 'cox'}
              className={`seg-btn ${sideTab === 'cox' ? 'is-active' : ''}`}
              onClick={() => setSideTab('cox')}
            >
              Cox Forest Plot
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sideTab === 'dag'}
              className={`seg-btn ${sideTab === 'dag' ? 'is-active' : ''}`}
              onClick={() => setSideTab('dag')}
            >
              5× Confounding DAG
            </button>
          </div>
        </div>

        <div className="instrument-grid">
          <div className="instrument-stage">
            <div className="stage-caption">
              <span>16×16 NCA MORPHOGENETIC TISSUE · {LINEAGE_INFO[lineage].label.toUpperCase()}</span>
              <span>t = {step} / 1,500 steps ({step <= 35 ? 'Development' : 'Adult follow-up'})</span>
            </div>

            <div className="nca-shell">
              <div>
                <div className="nca-grid-wrap">
                  <div className="nca-grid" role="img" aria-label={`16 by 16 Neural Cellular Automaton phenotype at step ${step}`}>
                    {cells.map((c) => (
                      <div key={c.key} className="nca-cell" style={{ backgroundColor: c.color }} />
                    ))}
                  </div>
                </div>
                <div
                  className="mono"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '10.5px',
                    color: 'var(--ink-muted)',
                    marginTop: '8px',
                  }}
                >
                  <span>■ Eye · ■ Mouth · ■ Tissue</span>
                  <span>Fit {liveFitness} / 256</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <div className="mono" style={{ fontSize: '10.5px', color: 'var(--ink-muted)', marginBottom: '6px' }}>
                    RANDOMISED STUDY ARM (n = 60 PER ARM)
                  </div>
                  <div className="chip-strip">
                    {(Object.keys(ARM_LABELS) as ArmKey[]).map((armKey) => (
                      <button
                        key={armKey}
                        type="button"
                        className={`gene-pill ${arm === armKey ? 'is-active' : ''}`}
                        onClick={() => setArm(armKey)}
                      >
                        {ARM_LABELS[armKey]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="slider-row">
                  <div className="slider-label">
                    <span>Lifespan step scrubber (dev ends t = 35)</span>
                    <strong>t = {step}</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1500}
                    step={5}
                    value={step}
                    aria-label="Lifespan simulation step"
                    onChange={(e) => {
                      setPlaying(false);
                      setStep(Number(e.target.value));
                    }}
                  />
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="ctrl-btn"
                      onClick={() => setPlaying((p) => !p)}
                    >
                      {playing ? 'Pause' : 'Play Lifespan'}
                    </button>
                    <button
                      type="button"
                      className="ctrl-btn"
                      onClick={() => {
                        setPlaying(false);
                        setStep(35);
                      }}
                    >
                      t = 35 (Adult)
                    </button>
                    <span className={`badge ${eyeIntact ? 'is-pro' : 'is-anti'}`}>
                      {eyeIntact ? 'Eyes intact' : 'Eye loss event'}
                    </span>
                  </div>
                </div>

                <div className="readout-card">
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                    <strong style={{ color: 'var(--ink)' }}>{LINEAGE_INFO[lineage].label}: </strong>
                    {LINEAGE_INFO[lineage].selection}.
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)', marginTop: '6px' }}>
                    <strong style={{ color: 'var(--ink)' }}>Arm outcome: </strong>
                    {datum.note}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="instrument-sidebar">
            {sideTab === 'cohort' && (
              <>
                <div className="stage-caption" style={{ marginBottom: 0 }}>
                  <span>ARM SUMMARY · {LINEAGE_INFO[lineage].label.toUpperCase()}</span>
                  <span>{LINEAGE_INFO[lineage].logRankP}</span>
                </div>
                <div className="kv-grid">
                  <div className="kv-cell">
                    <span>Eye Loss Incidence</span>
                    <strong style={{ color: datum.eyeLossPct > 50 ? 'var(--accent)' : 'var(--teal)' }}>
                      {datum.eyeLossPct.toFixed(1)}%
                    </strong>
                  </div>
                  <div className="kv-cell">
                    <span>Median Eye Survival</span>
                    <strong>{datum.medianEyeLoss ? `${datum.medianEyeLoss} steps` : '> 1,500'}</strong>
                  </div>
                  <div className="kv-cell">
                    <span>Mouth Loss %</span>
                    <strong>{datum.mouthLossPct.toFixed(1)}%</strong>
                  </div>
                  <div className="kv-cell">
                    <span>Mean Adult Fitness</span>
                    <strong>{datum.meanFitness.toFixed(1)} / 256</strong>
                  </div>
                </div>

                <div className="readout-card">
                  <div className="mono" style={{ fontSize: '10.5px', color: 'var(--ink-muted)', marginBottom: '8px' }}>
                    CROSS-LINEAGE CONTRAST FOR “{ARM_LABELS[arm].toUpperCase()}”
                  </div>
                  {(['homeostatic', 'direct', 'naive'] as LineageKey[]).map((lk) => {
                    const row = COHORT_MATRIX.find((d) => d.lineage === lk && d.arm === arm)!;
                    return (
                      <div key={lk} className="organ-bar-row" style={{ marginBottom: '7px' }}>
                        <span style={{ fontWeight: lk === lineage ? 600 : 400, color: lk === lineage ? 'var(--ink)' : 'var(--ink-muted)' }}>
                          {LINEAGE_INFO[lk].label}
                        </span>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{
                              width: `${Math.max(row.eyeLossPct, 2)}%`,
                              backgroundColor: row.eyeLossPct > 40 ? 'var(--accent)' : 'var(--teal)',
                            }}
                          />
                        </div>
                        <span style={{ textAlign: 'right' }}>{row.eyeLossPct.toFixed(0)}%</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {sideTab === 'cox' && (
              <>
                <div className="stage-caption" style={{ marginBottom: 0 }}>
                  <span>LINEAGE-STRATIFIED COX PROPORTIONAL HAZARDS</span>
                  <span>C-index 0.730</span>
                </div>
                <svg viewBox="0 0 400 230" style={{ width: '100%', height: 'auto' }} role="img" aria-label="Cox proportional hazards forest plot for damage arms versus control">
                  {/* Log scale x mapping from HR 0.5 to 32 with clear right margin for HR labels */}
                  {(() => {
                    const xOf = (hr: number) => 152 + ((Math.log(hr) - Math.log(0.5)) / (Math.log(32) - Math.log(0.5))) * 188;
                    const xNull = xOf(1);
                    return (
                      <>
                        <line x1={xNull} y1="16" x2={xNull} y2="196" stroke="var(--rule-strong)" strokeDasharray="3 3" />
                        {[1, 4, 16].map((tick) => (
                          <g key={tick}>
                            <line x1={xOf(tick)} y1="196" x2={xOf(tick)} y2="202" stroke="var(--rule-strong)" />
                            <text x={xOf(tick)} y="216" textAnchor="middle" fill="var(--ink-muted)" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                              {tick}×
                            </text>
                          </g>
                        ))}
                        {COX_HAZARDS.map((row, idx) => {
                          const y = 36 + idx * 34;
                          const color = row.hr >= 1 ? 'var(--accent)' : 'var(--teal)';
                          return (
                            <g key={row.term}>
                              <text x="6" y={y + 4} fill="var(--ink)" fontSize="10.5" fontFamily="Instrument Sans, sans-serif">
                                {row.term}
                              </text>
                              <line x1={xOf(row.ciLow)} y1={y} x2={xOf(row.ciHigh)} y2={y} stroke={color} strokeWidth="2" />
                              <rect x={xOf(row.hr) - 3.5} y={y - 3.5} width="7" height="7" fill={color} />
                              <text x="394" y={y + 3} textAnchor="end" fill="var(--ink-secondary)" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                                {row.hr.toFixed(row.hr < 2 ? 2 : 1)}
                              </text>
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>
                <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                  Scaled Schoenfeld residuals: 0 covariates below p = 0.05; adjusted for step-35 developmental fitness.
                </div>
              </>
            )}

            {sideTab === 'dag' && (
              <>
                <div className="stage-caption" style={{ marginBottom: 0 }}>
                  <span>CONFOUNDING BY INDICATION DAG (EPM5018)</span>
                  <span>5× observational bias</span>
                </div>
                <svg viewBox="0 0 380 185" style={{ width: '100%', height: 'auto' }} role="img" aria-label="Causal DAG showing lineage confounding naive rejuvenation estimates">
                  <defs>
                    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink-muted)" />
                    </marker>
                    <marker id="arrow-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
                    </marker>
                  </defs>
                  {/* Lineage confounder node */}
                  <rect x="122" y="14" width="136" height="34" rx="3" fill="var(--accent-soft)" stroke="var(--accent)" />
                  <text x="190" y="35" textAnchor="middle" fill="var(--ink)" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                    Lineage (Confounder)
                  </text>
                  {/* Rejuvenation dose */}
                  <rect x="16" y="120" width="140" height="38" rx="3" fill="var(--surface)" stroke="var(--rule-strong)" />
                  <text x="86" y="137" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                    Reset Interventions
                  </text>
                  <text x="86" y="151" textAnchor="middle" fill="var(--ink-muted)" fontSize="9.5" fontFamily="Instrument Sans, sans-serif">
                    (triggered by damage)
                  </text>
                  {/* Adult fitness */}
                  <rect x="224" y="120" width="140" height="38" rx="3" fill="var(--teal-soft)" stroke="var(--teal)" />
                  <text x="294" y="137" textAnchor="middle" fill="var(--ink)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                    Adult Fitness / Survival
                  </text>
                  <text x="294" y="151" textAnchor="middle" fill="var(--ink-muted)" fontSize="9.5" fontFamily="Instrument Sans, sans-serif">
                    (primary endpoint)
                  </text>
                  {/* Backdoor paths */}
                  <line x1="158" y1="48" x2="96" y2="116" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#arrow-accent)" />
                  <line x1="222" y1="48" x2="284" y2="116" stroke="var(--accent)" strokeWidth="1.6" markerEnd="url(#arrow-accent)" />
                  {/* Causal path */}
                  <line x1="156" y1="139" x2="220" y2="139" stroke="var(--teal)" strokeWidth="1.8" markerEnd="url(#arrow)" />
                  <text x="190" y="132" textAnchor="middle" fill="var(--teal)" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    causal
                  </text>
                </svg>
                <div className="readout-card" style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                  Naive observational regression of fitness on intervention count is biased by <strong>5×</strong> because
                  lineages with severe damage trigger more resets. Conditioning on lineage recovers the null; randomised arm
                  assignment isolates the true causal gain in the homeostatic lineage.
                </div>
              </>
            )}
          </div>
        </div>

        <div className="plate-findings">
          <div className="finding-cell">
            <strong>Non-replication of spontaneous ageing</strong>
            0 / 180 control organisms across all 3 lineages lost an eye or mouth (mean adult fitness 254.4 / 256).
          </div>
          <div className="finding-cell">
            <strong>Evolutionary history governs failure mode</strong>
            Gap-junction closure removes 100% of eyes in Homeostatic vs 0% in Direct-encoding and Noise-naive.
          </div>
          <div className="finding-cell">
            <strong>No pattern memory at vanished organs</strong>
            Wilcoxon signed-rank test finds active information storage at lost eye sites is no higher than across the rest of the face.
          </div>
        </div>
      </div>
    </article>
  );
}
