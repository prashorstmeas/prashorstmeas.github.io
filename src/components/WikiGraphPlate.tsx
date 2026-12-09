import { useState } from 'react';
import { WIKI_EDGES, WIKI_NODES, type WikiNode } from '../data/portfolioData';

type OpMode = 'ingest' | 'query' | 'lint';

const OP_TRACES: Record<OpMode, { title: string; trace: string; invariant: string }> = {
  ingest: {
    title: 'Ingest — Immutable Raw → Atomic Concept Synthesis',
    trace: 'notes/raw/pio-lopez-2025.md → extracts claim + updates [[Basal Cognition]] + appends provenance line to notes/Index.md',
    invariant: 'Raw source files under notes/raw/ are strictly read-only and never mutated.',
  },
  query: {
    title: 'Query — Graph-Guided Traversal Over Naive Chunk RAG',
    trace: 'Follows [[LLM Wiki]] → [[Longevity Multi-Omics]] → [[Basal Cognition]] backlinks to synthesise cross-paper contradictions.',
    invariant: 'Every answer cites concrete .md filenames rather than opaque vector chunks.',
  },
  lint: {
    title: 'Lint — Vault Integrity & Orphan Detection',
    trace: 'Scans all [[wiki-links]] and [[Target|label]] tokens; flags unresolved targets, orphan notes, and stale index entries.',
    invariant: '100% plain Obsidian-compatible Markdown files with zero database lock-in.',
  },
};

export function WikiGraphPlate() {
  const [selected, setSelected] = useState<WikiNode>(WIKI_NODES[0]);
  const [opMode, setOpMode] = useState<OpMode>('ingest');

  const nodeMap = new Map(WIKI_NODES.map((n) => [n.id, n]));
  const connectedIds = new Set<string>([selected.id]);
  for (const [a, b] of WIKI_EDGES) {
    if (a === selected.id) connectedIds.add(b);
    if (b === selected.id) connectedIds.add(a);
  }

  return (
    <article className="plate" id="fig-06">
      <div className="plate-head">
        <div>
          <div className="plate-index">
            <span>FIG 06 · TOOLS FOR THOUGHT &amp; AGENTIC MEMORY</span>
            <span className="unit-chip">ETC5513 · FIT5196</span>
          </div>
          <h2 className="plate-title">Personal Knowledge Management — LLM Wiki Vault</h2>
          <p className="plate-subtitle">
            Local-first bidirectional-link Markdown knowledge vault pairing a React + TypeScript + Express editor with
            the three-operation LLM Wiki pattern (Ingest · Query · Lint) for persistent research synthesis without
            database lock-in.
          </p>
        </div>
        <div className="plate-meta-right">
          <a
            className="plate-repo-link"
            href="https://github.com/prashorstmeas/Personal-Knowledge-Management"
            target="_blank"
            rel="noopener noreferrer"
          >
            prashorstmeas/Personal-Knowledge-Management ↗
          </a>
          <span className="plate-status-note">Obsidian-compatible plain .md · Custom [[wiki-link]] parser</span>
        </div>
      </div>

      <div className="instrument-frame">
        <div className="instrument-toolbar">
          <div className="seg-group" role="tablist" aria-label="LLM Wiki operation modes">
            {(['ingest', 'query', 'lint'] as OpMode[]).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={opMode === m}
                className={`seg-btn is-accent ${opMode === m ? 'is-active' : ''}`}
                onClick={() => setOpMode(m)}
              >
                {m.toUpperCase()}
              </button>
            ))}
          </div>
          <span className="mono" style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
            Click any vault node to trace bidirectional backlinks
          </span>
        </div>

        <div className="instrument-grid">
          <div className="instrument-stage">
            <div className="stage-caption">
              <span>INTERACTIVE VAULT TOPOLOGY</span>
              <span>Selected: {selected.path}</span>
            </div>

            <div className="canvas-box">
              <svg viewBox="0 0 540 264" style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Interactive bidirectional wiki-link knowledge graph">
                {WIKI_EDGES.map(([aId, bId]) => {
                  const a = nodeMap.get(aId)!;
                  const b = nodeMap.get(bId)!;
                  const isHighlighted = aId === selected.id || bId === selected.id;
                  return (
                    <line
                      key={`${aId}-${bId}`}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={isHighlighted ? 'var(--accent)' : 'var(--rule-strong)'}
                      strokeWidth={isHighlighted ? 2 : 1.1}
                      strokeOpacity={isHighlighted ? 0.92 : 0.55}
                    />
                  );
                })}

                {WIKI_NODES.map((node) => {
                  const isSel = node.id === selected.id;
                  const isConn = connectedIds.has(node.id);
                  const w = Math.max(110, node.title.length * 7.2 + 20);
                  const h = 30;
                  const fill = isSel
                    ? 'var(--accent)'
                    : node.kind === 'raw' || node.kind === 'index'
                      ? 'var(--teal-soft)'
                      : 'var(--surface)';
                  const stroke = isSel
                    ? 'var(--accent)'
                    : isConn
                      ? 'var(--teal)'
                      : 'var(--rule-strong)';
                  const textFill = isSel ? '#ffffff' : 'var(--ink)';

                  return (
                    <g
                      key={node.id}
                      style={{ cursor: 'pointer', opacity: isConn ? 1 : 0.45 }}
                      onClick={() => setSelected(node)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect note ${node.title}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelected(node);
                        }
                      }}
                    >
                      <rect
                        x={node.x - w / 2}
                        y={node.y - h / 2}
                        width={w}
                        height={h}
                        rx="3"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isSel ? 2 : 1.2}
                      />
                      <text
                        x={node.x}
                        y={node.y + 4}
                        textAnchor="middle"
                        fill={textFill}
                        fontSize="10.5"
                        fontWeight={isSel ? 600 : 500}
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {node.title}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="instrument-sidebar">
            <div className="readout-card">
              <div className="readout-head">
                <h3 className="readout-title" style={{ fontSize: '14.5px' }}>{selected.title}</h3>
                <span className="badge is-pro">{selected.kind}</span>
              </div>
              <div className="mono" style={{ fontSize: '11px', color: 'var(--ink-muted)', marginBottom: '8px' }}>
                {selected.path}
              </div>
              <p style={{ margin: '0 0 8px', fontSize: '12.5px', color: 'var(--ink)' }}>{selected.summary}</p>
              <p style={{ margin: '0 0 10px', fontSize: '12px', color: 'var(--ink-secondary)' }}>{selected.excerpt}</p>
              <div className="mono" style={{ fontSize: '10px', color: 'var(--ink-muted)', marginBottom: '5px' }}>
                BACKLINKS ({selected.backlinks.length})
              </div>
              <div className="chip-strip">
                {selected.backlinks.map((bl) => (
                  <span key={bl} className="badge">{bl}</span>
                ))}
              </div>
            </div>

            <div className="readout-card" style={{ borderColor: 'var(--teal-border)' }}>
              <div className="mono" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--teal)', marginBottom: '5px' }}>
                {OP_TRACES[opMode].title}
              </div>
              <div className="mono" style={{ fontSize: '11px', color: 'var(--ink)', marginBottom: '6px' }}>
                {OP_TRACES[opMode].trace}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{OP_TRACES[opMode].invariant}</div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
