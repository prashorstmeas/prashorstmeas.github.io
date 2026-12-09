import { useEffect, useRef, useState } from 'react';

interface EpochInfo {
  id: number;
  label: string;
  subtitle: string;
  mechanism: string;
}

const EPOCHS: EpochInfo[] = [
  { id: 1, label: '01 Mineral Chemistry', subtitle: 'Alkaline vent gradients', mechanism: 'Proton-motive gradients across FeS micro-pores concentrate organic precursors.' },
  { id: 2, label: '02 First Cells', subtitle: 'Protocell membranes', mechanism: 'Lipid bilayers + cyan ion pumps stabilise intracellular pH against thermal flux.' },
  { id: 3, label: '03 Branching Lineages', subtitle: 'Trait divergence', mechanism: 'Selection pressure splits motile flagellates, armoured grazers, and sessile chemotrophs.' },
  { id: 4, label: '04 Living Biosphere', subtitle: 'Trophic feedback', mechanism: 'Photosynthetic pigments and mutualist webs reshape global ocean chemistry.' },
  { id: 5, label: '05 Interstellar Dispersal', subtitle: 'Seed arks', mechanism: 'Resilient extremophile lineages prepare for orbital dispersal beyond Pelagos.' },
];

interface CellAgent {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  lineage: number;
}

export function LucaPlate() {
  const [epoch, setEpoch] = useState<number>(3);
  const [thermalFlux, setThermalFlux] = useState<number>(62);
  const [mineralGrad, setMineralGrad] = useState<number>(74);
  const [predation, setPredation] = useState<number>(48);
  const [paused, setPaused] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const paramsRef = useRef({ epoch, thermalFlux, mineralGrad, predation });
  paramsRef.current = { epoch, thermalFlux, mineralGrad, predation };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 580;
    const H = 310;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const agents: CellAgent[] = Array.from({ length: 24 }, (_, i) => ({
      x: 70 + ((i * 89) % (W - 140)),
      y: 45 + ((i * 53) % (H - 110)),
      vx: ((i % 5) - 2) * 0.25,
      vy: (((i * 3) % 5) - 2) * 0.2,
      radius: 7 + (i % 4) * 2.2,
      phase: i * 0.7,
      lineage: i % 3,
    }));

    const plumes = Array.from({ length: 46 }, (_, i) => ({
      x: W * 0.5 + ((i % 11) - 5) * 9,
      y: H - 24 - (i * 19) % (H - 30),
      r: 1.5 + (i % 3),
      speed: 0.45 + (i % 4) * 0.22,
    }));

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let tick = 0;

    const render = () => {
      const { epoch: ep, thermalFlux: flux, mineralGrad: mineral, predation: pred } = paramsRef.current;
      tick += 0.04;

      // Deep ocean vent viewport
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#071219');
      bgGrad.addColorStop(1, '#0c1c24');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle coordinate grid
      ctx.strokeStyle = 'rgba(102, 194, 179, 0.06)';
      ctx.lineWidth = 1;
      for (let x = 40; x < W; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }

      // Thermal plume glow from vent chimney
      const plumeGlow = ctx.createRadialGradient(W * 0.5, H - 26, 8, W * 0.5, H - 105, 165);
      plumeGlow.addColorStop(0, `rgba(234, 106, 67, ${0.14 + (flux / 100) * 0.22})`);
      plumeGlow.addColorStop(0.55, `rgba(102, 194, 179, ${0.08 + (mineral / 100) * 0.12})`);
      plumeGlow.addColorStop(1, 'rgba(7, 18, 25, 0)');
      ctx.fillStyle = plumeGlow;
      ctx.fillRect(0, 0, W, H);

      // Hydrothermal vent chimney silhouette
      ctx.fillStyle = '#18252d';
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - 56, H);
      ctx.lineTo(W * 0.5 - 24, H - 46);
      ctx.lineTo(W * 0.5 + 24, H - 46);
      ctx.lineTo(W * 0.5 + 56, H);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(234, 106, 67, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - 18, H - 46);
      ctx.lineTo(W * 0.5 + 18, H - 46);
      ctx.stroke();

      // Rising mineral particulates
      for (const p of plumes) {
        if (!paused && !reducedMotion) {
          p.y -= p.speed * (0.6 + flux / 85);
          p.x += Math.sin(tick + p.y * 0.03) * 0.35;
          if (p.y < 14) {
            p.y = H - 44;
            p.x = W * 0.5 + (Math.random() - 0.5) * 34;
          }
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.y > H * 0.55 ? 'rgba(234, 106, 67, 0.38)' : 'rgba(102, 194, 179, 0.28)';
        ctx.fill();
      }

      // Organisms with procedural inherited traits
      const showSpines = pred > 45 && ep >= 2;
      const showIonPumps = mineral > 40 && ep >= 2;
      const showFlagella = flux > 35 && ep >= 2;
      const membraneWidth = 1.2 + (flux / 100) * 2.2;

      for (const a of agents) {
        if (!paused && !reducedMotion) {
          // Gentle chemotaxis toward vent mineral plume
          const dxVent = W * 0.5 - a.x;
          const dyVent = H * 0.46 - a.y;
          a.vx += (dxVent * 0.00018 + Math.cos(tick + a.phase) * 0.03) * (0.6 + mineral / 120);
          a.vy += (dyVent * 0.00018 + Math.sin(tick * 1.1 + a.phase) * 0.03) * (0.6 + flux / 120);
          a.vx *= 0.96;
          a.vy *= 0.96;
          a.x = Math.max(24, Math.min(W - 24, a.x + a.vx));
          a.y = Math.max(24, Math.min(H - 64, a.y + a.vy));
        }

        const heading = Math.atan2(a.vy, a.vx);
        const bodyColor =
          ep === 1
            ? 'rgba(158, 173, 181, 0.5)'
            : a.lineage === 0
              ? 'rgba(102, 194, 179, 0.25)'
              : a.lineage === 1
                ? 'rgba(234, 106, 67, 0.24)'
                : 'rgba(225, 178, 93, 0.22)';
        const strokeColor =
          ep === 1
            ? '#8fa3ae'
            : a.lineage === 0
              ? '#66c2b3'
              : a.lineage === 1
                ? '#ea6a43'
                : '#e1b25d';

        ctx.save();
        ctx.translate(a.x, a.y);

        // Beating flagellum
        if (showFlagella) {
          ctx.beginPath();
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 1.1;
          const tailAngle = heading + Math.PI;
          const sway = Math.sin(tick * 4 + a.phase) * 4;
          ctx.moveTo(Math.cos(tailAngle) * a.radius, Math.sin(tailAngle) * a.radius);
          ctx.quadraticCurveTo(
            Math.cos(tailAngle) * (a.radius + 9) + sway,
            Math.sin(tailAngle) * (a.radius + 9) - sway,
            Math.cos(tailAngle) * (a.radius + 17),
            Math.sin(tailAngle) * (a.radius + 17)
          );
          ctx.stroke();
        }

        // Protective spines under high predation
        if (showSpines) {
          const count = pred > 72 ? 8 : 5;
          ctx.strokeStyle = '#eeebe2';
          ctx.lineWidth = 1;
          for (let s = 0; s < count; s++) {
            const ang = (s / count) * Math.PI * 2 + a.phase * 0.2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * a.radius, Math.sin(ang) * a.radius);
            ctx.lineTo(Math.cos(ang) * (a.radius + 4.5), Math.sin(ang) * (a.radius + 4.5));
            ctx.stroke();
          }
        }

        // Cell membrane & core
        ctx.beginPath();
        ctx.arc(0, 0, a.radius, 0, Math.PI * 2);
        ctx.fillStyle = bodyColor;
        ctx.fill();
        ctx.lineWidth = membraneWidth;
        ctx.strokeStyle = strokeColor;
        ctx.stroke();

        // Cyan ion pump nodes
        if (showIonPumps) {
          for (let k = 0; k < 3; k++) {
            const ang = a.phase + (k * Math.PI * 2) / 3;
            ctx.beginPath();
            ctx.arc(Math.cos(ang) * a.radius, Math.sin(ang) * a.radius, 1.8, 0, Math.PI * 2);
            ctx.fillStyle = '#8ef5e5';
            ctx.fill();
          }
        }

        ctx.restore();
      }

      // HUD annotation
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#9eadb5';
      ctx.fillText(`EPOCH 0${ep} · HYDROTHERMAL VENT MICROCOSM`, 12, 18);
      ctx.fillStyle = '#66c2b3';
      ctx.textAlign = 'right';
      ctx.fillText('BIT-EXACT PYTHON ↔ GODOT 4.7 PARITY', W - 12, 18);
      ctx.textAlign = 'left';

      if (!paused && !reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();
    return () => window.cancelAnimationFrame(rafId);
  }, [paused]);

  const activeEpoch = EPOCHS.find((e) => e.id === epoch) ?? EPOCHS[2];
  const dominantTrait =
    predation > 68
      ? 'Armoured spines + dense lipid walls'
      : mineralGrad > 65
        ? 'High-density cyan ion pumps'
        : thermalFlux > 65
          ? 'Heat-tolerant membranes + rapid flagella'
          : 'Balanced generalist chemotrophs';

  return (
    <article className="plate" id="fig-04">
      <div className="plate-head">
        <div>
          <div className="plate-index">
            <span>FIG 04 · EVOLUTIONARY SYSTEMS ENGINEERING</span>
            <span className="unit-chip">FIT9136 · ETC5513</span>
          </div>
          <h2 className="plate-title">LUCA: A Living Universe &amp; Primordium</h2>
          <p className="plate-subtitle">
            Five-epoch natural-selection strategy engine and deterministic hydrothermal-vent evolution simulator. Players
            steer selection pressures rather than hand-editing genomes, backed by a bit-exact Python reference model ported
            to native Godot 4.7 and Canvas 2D.
          </p>
        </div>
        <div className="plate-meta-right">
          <a
            className="plate-repo-link"
            href="https://github.com/prashorstmeas/primordium"
            target="_blank"
            rel="noopener noreferrer"
          >
            prashorstmeas/primordium ↗
          </a>
          <span className="plate-status-note">1,120+ parity checks · 59.6 FPS native RTX 4060</span>
        </div>
      </div>

      <div className="instrument-frame">
        <div className="instrument-toolbar">
          <div className="seg-group" aria-label="Select evolutionary epoch">
            {EPOCHS.map((e) => (
              <button
                key={e.id}
                type="button"
                className={`seg-btn is-accent ${epoch === e.id ? 'is-active' : ''}`}
                onClick={() => setEpoch(e.id)}
              >
                {e.label}
              </button>
            ))}
          </div>
          <button type="button" className="ctrl-btn" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Resume Sim' : 'Pause Sim'}
          </button>
        </div>

        <div className="instrument-grid">
          <div className="instrument-stage">
            <div className="stage-caption">
              <span>LIVE SELECTION-PRESSURE PHENOTYPE FIELD</span>
              <span>Adjust sliders to reshape organism morphology</span>
            </div>
            <div className="canvas-box is-dark">
              <canvas ref={canvasRef} aria-label="Live hydrothermal vent evolution microcosm simulation" />
            </div>
          </div>

          <div className="instrument-sidebar">
            <div className="readout-card">
              <div className="readout-head">
                <h3 className="readout-title" style={{ fontSize: '14px' }}>{activeEpoch.label}</h3>
                <span className="badge is-pro">{activeEpoch.subtitle}</span>
              </div>
              <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--ink-secondary)' }}>{activeEpoch.mechanism}</p>
            </div>

            <div className="slider-row">
              <div className="slider-label">
                <span>Thermal Vent Flux (Membrane &amp; Flagella)</span>
                <strong>{thermalFlux}%</strong>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={thermalFlux}
                aria-label="Thermal vent flux selection pressure"
                onChange={(e) => setThermalFlux(Number(e.target.value))}
              />
            </div>

            <div className="slider-row">
              <div className="slider-label">
                <span>Mineral Gradient (Cyan Ion Pumps)</span>
                <strong>{mineralGrad}%</strong>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={mineralGrad}
                aria-label="Mineral gradient selection pressure"
                onChange={(e) => setMineralGrad(Number(e.target.value))}
              />
            </div>

            <div className="slider-row">
              <div className="slider-label">
                <span>Grazer Predation (Protective Spines)</span>
                <strong>{predation}%</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={predation}
                aria-label="Predation selection pressure"
                onChange={(e) => setPredation(Number(e.target.value))}
              />
            </div>

            <div className="kv-grid">
              <div className="kv-cell">
                <span>Dominant Phenotype</span>
                <strong style={{ fontSize: '11.5px', fontFamily: 'var(--font-sans)' }}>{dominantTrait}</strong>
              </div>
              <div className="kv-cell">
                <span>Determinism Suite</span>
                <strong>1,120+ checks</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
