import { useEffect, useMemo, useRef, useState } from 'react';

interface OrganMetric {
  id: string;
  label: string;
  reserve: number;
  cx: number;
  cy: number;
}

function ecgVoltage(phase: number): number {
  // Synthetic physiological Lead-II P-QRS-T waveform over phase in [0, 1)
  const p = 0.12 * Math.exp(-Math.pow((phase - 0.16) / 0.028, 2));
  const q = -0.14 * Math.exp(-Math.pow((phase - 0.29) / 0.011, 2));
  const r = 1.05 * Math.exp(-Math.pow((phase - 0.32) / 0.013, 2));
  const s = -0.26 * Math.exp(-Math.pow((phase - 0.355) / 0.013, 2));
  const t = 0.28 * Math.exp(-Math.pow((phase - 0.56) / 0.055, 2));
  return p + q + r + s + t;
}

export function VitaePlate({ theme }: { theme: 'light' | 'dark' }) {
  const [age, setAge] = useState<number>(28);
  const [paused, setPaused] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const phys = useMemo(() => {
    const stage =
      age < 12 ? 'Childhood Growth' : age < 22 ? 'Adolescence & Maturation' : age < 45 ? 'Peak Adulthood' : age < 68 ? 'Midlife Decline' : 'Late Senescence';

    // Physiological curves grounded in clinical gerontology trajectories
    const adultYrs = Math.max(0, age - 25);
    const hr = Math.round(age < 12 ? 96 - age * 2.1 : 64 + Math.min(18, adultYrs * 0.22));
    const sbp = Math.round(age < 18 ? 92 + age * 1.15 : 112 + adultYrs * 0.58);
    const dbp = Math.round(age < 18 ? 58 + age * 0.72 : 72 + Math.min(16, adultYrs * 0.22));
    const vo2 = Math.max(15, Math.round((age < 24 ? 32 + age * 0.75 : 50 - adultYrs * 0.48) * 10) / 10);
    const egfr = Math.max(38, Math.round(age < 30 ? 118 : 118 - (age - 30) * 0.95));
    const telomereKb = Math.max(4.1, Math.round((10.4 - age * 0.064) * 100) / 100);
    const saspLoad = Math.min(92, Math.round(2 + Math.pow(age / 95, 2.7) * 86));
    const gompertz = (0.00018 * Math.exp(0.088 * age) * 100).toFixed(age < 35 ? 3 : 2);

    const clamp = (v: number) => Math.max(24, Math.min(100, Math.round(v)));
    const organs: OrganMetric[] = [
      { id: 'neural', label: 'Neural', reserve: clamp(age < 22 ? 78 + age : 100 - adultYrs * 0.52), cx: 92, cy: 34 },
      { id: 'cardiac', label: 'Cardiovascular', reserve: clamp(age < 24 ? 82 + age * 0.75 : 100 - adultYrs * 0.68), cx: 98, cy: 96 },
      { id: 'pulmonary', label: 'Pulmonary', reserve: clamp(age < 24 ? 80 + age * 0.8 : 100 - adultYrs * 0.78), cx: 74, cy: 94 },
      { id: 'hepatic', label: 'Hepatic', reserve: clamp(age < 25 ? 88 + age * 0.45 : 100 - adultYrs * 0.44), cx: 80, cy: 128 },
      { id: 'renal', label: 'Renal (eGFR)', reserve: clamp((egfr / 118) * 100), cx: 108, cy: 136 },
      { id: 'metabolic', label: 'Metabolic / ATP', reserve: clamp(100 - saspLoad * 0.62), cx: 92, cy: 152 },
      { id: 'msk', label: 'Musculoskeletal', reserve: clamp(age < 28 ? 64 + age * 1.25 : 100 - adultYrs * 0.84), cx: 92, cy: 204 },
    ];

    return { stage, hr, sbp, dbp, vo2, egfr, telomereKb, saspLoad, gompertz, organs };
  }, [age]);

  const hrRef = useRef(phys.hr);
  hrRef.current = phys.hr;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 560;
    const H = 148;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let offset = 0;

    const draw = () => {
      const bpm = hrRef.current;
      const beatsPerSec = bpm / 60;
      const pxPerSec = 135;

      // Dark clinical ECG monitor well
      ctx.fillStyle = '#091217';
      ctx.fillRect(0, 0, W, H);

      // Millimetre clinical grid
      ctx.strokeStyle = 'rgba(102, 194, 179, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Baseline
      const midY = H * 0.64;
      const amp = 46;
      const sweepX = (offset * pxPerSec) % W;

      ctx.beginPath();
      ctx.strokeStyle = '#66c2b3';
      ctx.lineWidth = 2;
      for (let x = 0; x < W; x += 1.5) {
        // Blank small wipe gap ahead of sweep cursor
        const gapDist = (x - sweepX + W) % W;
        if (gapDist < 16) {
          ctx.stroke();
          ctx.beginPath();
          continue;
        }
        const tSec = x / pxPerSec;
        const phase = (tSec * beatsPerSec) % 1;
        const y = midY - ecgVoltage(phase) * amp;
        if (x === 0 || gapDist < 18) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Glowing lead cursor
      const curPhase = ((sweepX / pxPerSec) * beatsPerSec) % 1;
      const curY = midY - ecgVoltage(curPhase) * amp;
      ctx.beginPath();
      ctx.arc(sweepX, curY, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = '#ea6a43';
      ctx.fill();

      // Monitor annotations
      ctx.font = '10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#66c2b3';
      ctx.fillText('LEAD II · 25 mm/s', 10, 16);
      ctx.fillStyle = '#ea6a43';
      ctx.textAlign = 'right';
      ctx.fillText(`HR ${bpm} BPM`, W - 10, 16);
      ctx.textAlign = 'left';

      if (!paused && !reducedMotion) {
        offset += 0.016;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, [paused, theme]);

  return (
    <article className="plate" id="fig-03">
      <div className="plate-head">
        <div>
          <div className="plate-index">
            <span>FIG 03 · MULTI-SCALE PHYSIOLOGICAL SIMULATION</span>
            <span className="unit-chip">EPM5030 · EPM5029</span>
          </div>
          <h2 className="plate-title">VITAE — Human Biology Lifecycle Telemetry</h2>
          <p className="plate-subtitle">
            Deterministic multi-scale lifespan model coupling 7 physiological organ axes, hallmarks of cellular ageing
            (telomere attrition, DNAm clock, SASP inflammaging), live Lead-II ECG waveforms, and Gompertz-Makeham
            mortality hazards alongside a Blender 5.0 procedural anatomy pipeline.
          </p>
        </div>
        <div className="plate-meta-right">
          <a
            className="plate-repo-link"
            href="https://github.com/prashorstmeas"
            target="_blank"
            rel="noopener noreferrer"
          >
            github.com/prashorstmeas ↗
          </a>
          <span className="plate-status-note">7 coupled organ axes · Blender bpy + Three.js PBR</span>
        </div>
      </div>

      <div className="instrument-frame">
        <div className="instrument-toolbar">
          <div className="seg-group" aria-label="Lifespan presets">
            {[
              { label: 'Infancy (4y)', val: 4 },
              { label: 'Peak (26y)', val: 26 },
              { label: 'Midlife (54y)', val: 54 },
              { label: 'Senescence (82y)', val: 82 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                className={`seg-btn is-accent ${Math.abs(age - p.val) <= 2 ? 'is-active' : ''}`}
                onClick={() => setAge(p.val)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button type="button" className="ctrl-btn" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Resume ECG' : 'Freeze ECG'}
          </button>
        </div>

        <div className="instrument-grid">
          <div className="instrument-stage">
            <div className="stage-caption">
              <span>LIVE SYNTHETIC LEAD-II ECG &amp; LIFESPAN SCRUBBER</span>
              <span>Stage: {phys.stage}</span>
            </div>

            <div className="canvas-box is-dark" style={{ marginBottom: '14px' }}>
              <canvas ref={canvasRef} aria-label={`Live Lead-II ECG trace at ${phys.hr} beats per minute`} />
            </div>

            <div className="slider-row" style={{ marginBottom: '14px' }}>
              <div className="slider-label">
                <span>Chronological Age Scrubber (0 → 95 years)</span>
                <strong>{age} years</strong>
              </div>
              <input
                type="range"
                min={0}
                max={95}
                value={age}
                aria-label="Simulated human age in years"
                onChange={(e) => setAge(Number(e.target.value))}
              />
            </div>

            <div className="kv-grid cols-4">
              <div className="kv-cell">
                <span>Blood Pressure</span>
                <strong>{phys.sbp}/{phys.dbp}</strong>
              </div>
              <div className="kv-cell">
                <span>VO₂ Max</span>
                <strong>{phys.vo2} mL/kg</strong>
              </div>
              <div className="kv-cell">
                <span>Telomere Length</span>
                <strong style={{ color: phys.telomereKb < 5.2 ? 'var(--accent)' : 'var(--ink)' }}>
                  {phys.telomereKb} kb
                </strong>
              </div>
              <div className="kv-cell">
                <span>SASP Load</span>
                <strong style={{ color: phys.saspLoad > 45 ? 'var(--accent)' : 'var(--teal)' }}>
                  {phys.saspLoad}%
                </strong>
              </div>
            </div>
          </div>

          <div className="instrument-sidebar">
            <div className="stage-caption" style={{ marginBottom: 0 }}>
              <span>7-AXIS ORGAN RESERVE SCHEMATIC</span>
              <span>Hazard {phys.gompertz}% / yr</span>
            </div>

            <div className="vitae-layout">
              <svg viewBox="0 0 184 260" style={{ width: '100%', maxWidth: '180px', marginInline: 'auto' }} role="img" aria-label="Procedural anatomical organ reserve diagram">
                {/* Clean clinical anatomical contour */}
                <g fill="none" stroke="var(--rule-strong)" strokeWidth="1.4">
                  <circle cx="92" cy="34" r="18" />
                  <path d="M 78 52 L 62 66 L 52 132 L 62 135 L 70 84 L 72 158 L 68 242 L 82 242 L 90 172 L 94 172 L 102 242 L 116 242 L 112 158 L 114 84 L 122 135 L 132 132 L 122 66 L 106 52 Z" />
                  {/* Spine axis */}
                  <line x1="92" y1="54" x2="92" y2="168" strokeDasharray="2 3" />
                </g>

                {phys.organs.map((o) => {
                  const col = o.reserve >= 75 ? 'var(--teal)' : o.reserve >= 50 ? 'var(--ochre)' : 'var(--accent)';
                  return (
                    <g key={o.id}>
                      <circle cx={o.cx} cy={o.cy} r={8.5} fill={col} fillOpacity="0.2" />
                      <circle cx={o.cx} cy={o.cy} r={4.2} fill={col} stroke="var(--surface)" strokeWidth="1.2" />
                    </g>
                  );
                })}
              </svg>

              <div className="organ-bar-list">
                {phys.organs.map((o) => {
                  const col = o.reserve >= 75 ? 'var(--teal)' : o.reserve >= 50 ? 'var(--ochre)' : 'var(--accent)';
                  return (
                    <div key={o.id} className="organ-bar-row">
                      <span style={{ color: 'var(--ink-secondary)' }}>{o.label}</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${o.reserve}%`, backgroundColor: col }} />
                      </div>
                      <span style={{ textAlign: 'right', fontWeight: 600 }}>{o.reserve}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
