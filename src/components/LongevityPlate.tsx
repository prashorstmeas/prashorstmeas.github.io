import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CV_ABLATION,
  LEAKAGE_CONTROLS,
  LONGEVITY_CANDIDATES,
  SPECIES_GRADIENT,
  type LongevityCandidate,
} from '../data/portfolioData';

type ViewTab = 'convergence' | 'gradient' | 'audit';
type LooFilter = 'all' | '3plus' | '4only';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function logitNorm(pct: number): number {
  const p = Math.min(Math.max(pct / 100, 0.5), 0.9985);
  const lo = Math.log(0.5 / 0.5);
  const hi = Math.log(0.9985 / 0.0015);
  return (Math.log(p / (1 - p)) - lo) / (hi - lo);
}

const AMBIENT_POINTS = (() => {
  const rng = mulberry32(20261207);
  return Array.from({ length: 280 }, () => ({
    x: Math.pow(rng(), 1.65) * 0.93,
    y: Math.pow(rng(), 1.55) * 0.93,
    isOrthologue: rng() < 0.17,
    r: rng() < 0.17 ? 2.4 : 1.5,
  }));
})();

const PAD = { left: 54, right: 26, top: 24, bottom: 42 };
const W = 620;
const H = 370;

export function LongevityPlate({ theme }: { theme: 'light' | 'dark' }) {
  const [viewTab, setViewTab] = useState<ViewTab>('convergence');
  const [looFilter, setLooFilter] = useState<LooFilter>('all');
  const [unstudiedOnly, setUnstudiedOnly] = useState(false);
  const [selected, setSelected] = useState<LongevityCandidate>(LONGEVITY_CANDIDATES[0]);
  const [hovered, setHovered] = useState<LongevityCandidate | null>(null);
  const [somaView, setSomaView] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const visibleCandidates = useMemo(() => {
    return LONGEVITY_CANDIDATES.filter((g) => {
      if (looFilter === '4only' && g.looSurvives < 4) return false;
      if (looFilter === '3plus' && g.looSurvives < 3) return false;
      if (unstudiedOnly && g.pubmedCount > 5) return false;
      return true;
    });
  }, [looFilter, unstudiedOnly]);

  const activeGene = hovered ?? (visibleCandidates.some((g) => g.gene === selected.gene) ? selected : visibleCandidates[0] ?? LONGEVITY_CANDIDATES[0]);

  useEffect(() => {
    if (viewTab !== 'convergence') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue('--canvas-bg').trim() || '#f9f7f2';
    const rule = styles.getPropertyValue('--rule').trim() || '#dcd6c8';
    const ink = styles.getPropertyValue('--ink').trim() || '#12171a';
    const muted = styles.getPropertyValue('--ink-muted').trim() || '#69777e';
    const accent = styles.getPropertyValue('--accent').trim() || '#b8431e';
    const teal = styles.getPropertyValue('--teal').trim() || '#145c63';
    const isDark = theme === 'dark';

    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Top-right convergence quadrant shading (>95th pct)
    const q95X = PAD.left + logitNorm(95) * plotW;
    const q95Y = PAD.top + (1 - logitNorm(95)) * plotH;
    ctx.fillStyle = isDark ? 'rgba(234, 106, 67, 0.08)' : 'rgba(184, 67, 30, 0.06)';
    ctx.fillRect(q95X, PAD.top, PAD.left + plotW - q95X, q95Y - PAD.top);

    ctx.strokeStyle = isDark ? 'rgba(234, 106, 67, 0.28)' : 'rgba(184, 67, 30, 0.25)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(q95X, PAD.top);
    ctx.lineTo(q95X, PAD.top + plotH);
    ctx.moveTo(PAD.left, q95Y);
    ctx.lineTo(PAD.left + plotW, q95Y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Logit percentile gridlines
    const ticks = [
      { pct: 50, label: '50%' },
      { pct: 90, label: '90%' },
      { pct: 95, label: '95%' },
      { pct: 99, label: '99%' },
    ];

    ctx.strokeStyle = rule;
    ctx.lineWidth = 1;
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.fillStyle = muted;

    for (const t of ticks) {
      const n = logitNorm(t.pct);
      const px = PAD.left + n * plotW;
      const py = PAD.top + (1 - n) * plotH;

      ctx.beginPath();
      ctx.moveTo(px, PAD.top);
      ctx.lineTo(px, PAD.top + plotH);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillText(t.label, px, PAD.top + plotH + 15);

      ctx.beginPath();
      ctx.moveTo(PAD.left, py);
      ctx.lineTo(PAD.left + plotW, py);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(t.label, PAD.left - 8, py + 3);
    }

    // Axis titles
    ctx.font = '10.5px "Instrument Sans", sans-serif';
    ctx.fillStyle = muted;
    ctx.textAlign = 'center';
    ctx.fillText('Conserved-mechanism prior percentile (p_long, logit scale)', PAD.left + plotW / 2, H - 8);

    ctx.save();
    ctx.translate(14, PAD.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Label-free human ageing multi-omics percentile', 0, 0);
    ctx.restore();

    // Ambient genes & GenAge orthologues
    for (const pt of AMBIENT_POINTS) {
      const px = PAD.left + pt.x * plotW;
      const py = PAD.top + (1 - pt.y) * plotH;
      ctx.beginPath();
      ctx.arc(px, py, pt.r, 0, Math.PI * 2);
      if (pt.isOrthologue) {
        ctx.fillStyle = isDark ? 'rgba(102, 194, 179, 0.34)' : 'rgba(20, 92, 99, 0.28)';
      } else {
        ctx.fillStyle = isDark ? 'rgba(158, 173, 181, 0.14)' : 'rgba(105, 119, 126, 0.17)';
      }
      ctx.fill();
    }

    // Plot all candidates (dimmed if filtered out)
    const visibleSet = new Set(visibleCandidates.map((g) => g.gene));
    for (const gene of LONGEVITY_CANDIDATES) {
      const x = PAD.left + logitNorm(gene.priorPct) * plotW;
      const y = PAD.top + (1 - logitNorm(gene.humanPct)) * plotH;
      const isVisible = visibleSet.has(gene.gene);
      const isActive = activeGene?.gene === gene.gene;

      if (isActive) {
        ctx.beginPath();
        ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(234, 106, 67, 0.24)' : 'rgba(184, 67, 30, 0.16)';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(x, y, isActive ? 6 : isVisible ? 4.4 : 2.8, 0, Math.PI * 2);
      ctx.fillStyle = !isVisible
        ? isDark
          ? 'rgba(158,173,181,0.22)'
          : 'rgba(105,119,126,0.25)'
        : gene.pubmedCount <= 3
          ? teal
          : accent;
      ctx.fill();
      ctx.lineWidth = isActive ? 2 : 1;
      ctx.strokeStyle = isActive ? ink : bg;
      ctx.stroke();

      if (isActive || (isVisible && ['RUNX2', 'SOCS3', 'CHP1', 'SLIT2', 'MCM4'].includes(gene.gene))) {
        ctx.font = `${isActive ? '600 11px' : '500 9.5px'} "IBM Plex Mono", monospace`;
        ctx.fillStyle = isActive ? ink : muted;
        ctx.textAlign = x > W - 110 ? 'right' : 'left';
        const dx = x > W - 110 ? -9 : 9;
        const dy = y < PAD.top + 18 ? 13 : -7;
        ctx.fillText(gene.gene, x + dx, y + dy);
      }
    }

    // Legend inside lower-left
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = accent;
    ctx.fillText('● Convergent leads (top 12)', PAD.left + 10, PAD.top + plotH - 24);
    ctx.fillStyle = teal;
    ctx.fillText('● Understudied (≤3 PubMed) / GenAge orthologues', PAD.left + 10, PAD.top + plotH - 9);
  }, [theme, viewTab, visibleCandidates, activeGene]);

  const hitTestGene = (clientX: number, clientY: number): LongevityCandidate | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = ((clientX - rect.left) / rect.width) * W;
    const my = ((clientY - rect.top) / rect.height) * H;
    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;

    let best: LongevityCandidate | null = null;
    let bestDist = 22;
    for (const gene of visibleCandidates) {
      const gx = PAD.left + logitNorm(gene.priorPct) * plotW;
      const gy = PAD.top + (1 - logitNorm(gene.humanPct)) * plotH;
      const d = Math.hypot(mx - gx, my - gy);
      if (d < bestDist) {
        bestDist = d;
        best = gene;
      }
    }
    return best;
  };

  return (
    <article className="plate" id="fig-01">
      <div className="plate-head">
        <div>
          <div className="plate-index">
            <span>FIG 01 · MULTI-OMICS LONGEVITY GENOMICS</span>
            <span className="unit-chip">BMS5021 · ETC5250 · ETC5513</span>
          </div>
          <h2 className="plate-title">Multi-Omics Integration for Human Longevity Genes</h2>
          <p className="plate-subtitle">
            Genome-wide positive-unlabelled prioritisation across 17,849 conserved human genes uniting Open Targets L2G
            GWAS fine-mapping, GTEx v8 tissue age regressions, 11 DNAm clocks + adult EWAS, SomaScan/UKB proteomics,
            gnomAD v4.1 constraint, and text-mining-free STRING v12 propagation. Audited 07/12/2026.
          </p>
        </div>
        <div className="plate-meta-right">
          <a
            className="plate-repo-link"
            href="https://github.com/prashorstmeas/longevity-multiomics"
            target="_blank"
            rel="noopener noreferrer"
          >
            prashorstmeas/longevity-multiomics ↗
          </a>
          <span className="plate-status-note">Gene CV 0.78 · Community holdout 0.71 · GenAge-human p = 1.1e-5</span>
        </div>
      </div>

      <div className="instrument-frame">
        <div className="instrument-toolbar">
          <div className="seg-group" role="tablist" aria-label="Longevity instrument views">
            <button
              type="button"
              role="tab"
              aria-selected={viewTab === 'convergence'}
              className={`seg-btn is-accent ${viewTab === 'convergence' ? 'is-active' : ''}`}
              onClick={() => setViewTab('convergence')}
            >
              01 Convergence Plane
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewTab === 'gradient'}
              className={`seg-btn is-accent ${viewTab === 'gradient' ? 'is-active' : ''}`}
              onClick={() => setViewTab('gradient')}
            >
              02 Evolutionary Gradient &amp; CV
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewTab === 'audit'}
              className={`seg-btn is-accent ${viewTab === 'audit' ? 'is-active' : ''}`}
              onClick={() => setViewTab('audit')}
            >
              03 Leakage &amp; Transfer Audit
            </button>
          </div>

          {viewTab === 'convergence' && (
            <div className="seg-group" aria-label="Candidate robustness filters">
              <button
                type="button"
                className={`seg-btn ${looFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setLooFilter('all')}
              >
                All LOO
              </button>
              <button
                type="button"
                className={`seg-btn ${looFilter === '3plus' ? 'is-active' : ''}`}
                onClick={() => setLooFilter('3plus')}
              >
                LOO ≥ 3/4
              </button>
              <button
                type="button"
                className={`seg-btn ${looFilter === '4only' ? 'is-active' : ''}`}
                onClick={() => setLooFilter('4only')}
              >
                LOO 4/4 only
              </button>
              <button
                type="button"
                className={`seg-btn ${unstudiedOnly ? 'is-active' : ''}`}
                onClick={() => setUnstudiedOnly((v) => !v)}
              >
                ★ ≤ 5 PubMed
              </button>
            </div>
          )}

          {viewTab === 'gradient' && (
            <div className="seg-group">
              <button
                type="button"
                className={`seg-btn ${!somaView ? 'is-active' : ''}`}
                onClick={() => setSomaView(false)}
              >
                4-Layer Label-Free AUROC
              </button>
              <button
                type="button"
                className={`seg-btn ${somaView ? 'is-active' : ''}`}
                onClick={() => setSomaView(true)}
              >
                SomaScan-Measured Only
              </button>
            </div>
          )}
        </div>

        {viewTab === 'convergence' && (
          <div className="instrument-grid">
            <div className="instrument-stage">
              <div className="stage-caption">
                <span>INTERACTIVE LOGIT-PERCENTILE CONVERGENCE SCATTER</span>
                <span>{visibleCandidates.length} / {LONGEVITY_CANDIDATES.length} top leads shown · hover or click point</span>
              </div>
              <div className="canvas-box">
                <canvas
                  ref={canvasRef}
                  aria-label="Interactive scatter plot of top convergent novel human longevity gene candidates"
                  onMouseMove={(e) => setHovered(hitTestGene(e.clientX, e.clientY))}
                  onMouseLeave={() => setHovered(null)}
                  onClick={(e) => {
                    const hit = hitTestGene(e.clientX, e.clientY);
                    if (hit) setSelected(hit);
                  }}
                />
              </div>
            </div>

            <div className="instrument-sidebar">
              <div className="chip-strip" role="group" aria-label="Select convergent gene candidate">
                {visibleCandidates.map((g) => (
                  <button
                    key={g.gene}
                    type="button"
                    className={`gene-pill ${activeGene?.gene === g.gene ? 'is-active' : ''} ${g.pubmedCount <= 3 ? 'is-unstudied' : ''}`}
                    onClick={() => setSelected(g)}
                  >
                    {g.gene}
                  </button>
                ))}
              </div>

              {activeGene && (
                <div className="readout-card">
                  <div className="readout-head">
                    <h3 className="readout-title">
                      #{activeGene.rank} {activeGene.gene}
                    </h3>
                    <span className={`badge is-${activeGene.direction}`}>
                      Task B: {activeGene.direction} (P = {activeGene.pPro.toFixed(2)})
                    </span>
                  </div>
                  <p style={{ margin: '0 0 10px', fontSize: '12.5px', color: 'var(--ink-muted)' }}>
                    {activeGene.familyNote}
                  </p>

                  <div className="kv-grid" style={{ marginBottom: '10px' }}>
                    <div className="kv-cell">
                      <span>Model Prior (p_long)</span>
                      <strong>{activeGene.pLong.toFixed(2)} ({activeGene.priorPct}%)</strong>
                    </div>
                    <div className="kv-cell">
                      <span>Human Omics Pct</span>
                      <strong>{activeGene.humanPct.toFixed(1)}%</strong>
                    </div>
                    <div className="kv-cell">
                      <span>LOO Robustness</span>
                      <strong>{activeGene.looSurvives} / 4 layers</strong>
                    </div>
                    <div className="kv-cell">
                      <span>PubMed (Gene+Age)</span>
                      <strong>{activeGene.pubmedCount === 0 ? '0 (novel)' : activeGene.pubmedCount}</strong>
                    </div>
                  </div>

                  <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)', marginBottom: '6px' }}>
                    <strong style={{ color: 'var(--ink)' }}>Human evidence: </strong>
                    {activeGene.humanEvidence}
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                    <strong style={{ color: 'var(--ink)' }}>GWAS L2G: </strong>
                    {activeGene.gwasTrait}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {viewTab === 'gradient' && (
          <div className="instrument-grid is-balanced">
            <div className="instrument-stage">
              <div className="stage-caption">
                <span>PHYLOGENETIC DISTANCE GRADIENT (LABEL-FREE HUMAN EVIDENCE)</span>
                <span>Null = 0.500 AUROC</span>
              </div>
              <svg viewBox="0 0 540 260" style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Evolutionary distance gradient AUROC across mouse, fly, worm, and yeast">
                {/* Null line at 0.50 */}
                <line x1="196" y1="20" x2="196" y2="225" stroke="var(--rule-strong)" strokeDasharray="4 4" />
                <text x="196" y="244" textAnchor="middle" fill="var(--ink-muted)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  0.50 (null)
                </text>
                <line x1="326" y1="20" x2="326" y2="225" stroke="var(--rule)" />
                <text x="326" y="244" textAnchor="middle" fill="var(--ink-muted)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  0.57
                </text>
                <line x1="456" y1="20" x2="456" y2="225" stroke="var(--rule)" />
                <text x="456" y="244" textAnchor="middle" fill="var(--ink-muted)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  0.64
                </text>

                {SPECIES_GRADIENT.map((sp, i) => {
                  const y = 44 + i * 48;
                  const val = somaView ? sp.somaAuroc : sp.auroc;
                  const xVal = 196 + ((val - 0.5) / 0.14) * 260;
                  const barStart = Math.min(196, xVal);
                  const barW = Math.max(Math.abs(xVal - 196), 3);
                  const fill = val >= 0.56 ? 'var(--accent)' : val >= 0.51 ? 'var(--teal)' : 'var(--ink-muted)';
                  return (
                    <g key={sp.species}>
                      <text x="8" y={y + 4} fill="var(--ink)" fontSize="12" fontWeight="600" fontFamily="Instrument Sans, sans-serif">
                        {sp.species}
                      </text>
                      <text x="8" y={y + 18} fill="var(--ink-muted)" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        {sp.latin} · {sp.mya}
                      </text>
                      <rect x={barStart} y={y - 7} width={barW} height="16" rx="2" fill={fill} fillOpacity="0.88" />
                      <circle cx={xVal} cy={y + 1} r="4.5" fill={fill} stroke="var(--surface)" strokeWidth="1.5" />
                      <text
                        x={xVal + (val >= 0.5 ? 10 : -10)}
                        y={y + 5}
                        textAnchor={val >= 0.5 ? 'start' : 'end'}
                        fill="var(--ink)"
                        fontSize="11.5"
                        fontWeight="600"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {val.toFixed(3)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="instrument-sidebar">
              <div className="stage-caption" style={{ marginBottom: 0 }}>
                <span>TASK A VALIDATION REGIMES (INTEGRATED VS OMICS-ONLY)</span>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Validation Regime</th>
                    <th>Integrated</th>
                    <th>Omics-Only</th>
                  </tr>
                </thead>
                <tbody>
                  {CV_ABLATION.map((row) => (
                    <tr key={row.regime}>
                      <td>
                        <div style={{ color: 'var(--ink)', fontWeight: 600 }}>{row.regime}</div>
                        <div style={{ color: 'var(--ink-muted)', fontSize: '10.5px', fontFamily: 'var(--font-sans)' }}>
                          {row.note}
                        </div>
                      </td>
                      <td style={{ color: 'var(--accent)', fontWeight: 600 }}>
                        {row.integrated.toFixed(2)}
                        {row.integratedSd > 0 ? ` ± ${row.integratedSd.toFixed(2)}` : ''}
                      </td>
                      <td style={{ color: 'var(--teal)' }}>
                        {row.omicsOnly !== null ? row.omicsOnly.toFixed(2) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {viewTab === 'audit' && (
          <div className="instrument-stage" style={{ borderRight: 'none' }}>
            <div className="stage-caption">
              <span>ANTI-LEAKAGE &amp; CROSS-SPECIES TRANSFER AUDIT LEDGER</span>
              <span>Enforced via automated pytest invariants</span>
            </div>
            <div className="kv-grid" style={{ gap: '12px' }}>
              {LEAKAGE_CONTROLS.map((ctrl) => (
                <div className="readout-card" key={ctrl.id}>
                  <div className="readout-head">
                    <span className="mono" style={{ fontSize: '12.5px', fontWeight: 600 }}>
                      {ctrl.id} · {ctrl.title}
                    </span>
                    <span className="badge is-pro">{ctrl.metric}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-secondary)' }}>{ctrl.mechanism}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="plate-findings">
          <div className="finding-cell">
            <strong>Interactome dominance quantified</strong>
            Holding out paralogues drops Task A from 0.776 to 0.729; whole Louvain communities to 0.711 (interactome retains +0.077 cross-module gain).
          </div>
          <div className="finding-cell">
            <strong>Lineage-specific ageing biology</strong>
            Human ageing omics align weakly with model-organism lifespan genes, decaying monotonically from mouse (0.611) to yeast (0.493).
          </div>
          <div className="finding-cell">
            <strong>Honest uncertainty on direction</strong>
            Pro vs anti accuracy collapses to 0.56 (95% CI 0.46–0.67) when transferring invertebrates to mouse; all Task B calls are flagged as hypotheses.
          </div>
        </div>
      </div>
    </article>
  );
}
