import { useState } from 'react';
import { AAC_TILES, type AacTile } from '../data/portfolioData';

function TileIcon({ icon }: { icon: AacTile['icon'] }) {
  const props = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (icon) {
    case 'water':
      return (
        <svg {...props} aria-hidden="true">
          <path d="M12 3.5C12 3.5 6 10.2 6 14.5a6 6 0 0 0 12 0C18 10.2 12 3.5 12 3.5Z" />
        </svg>
      );
    case 'coffee':
      return (
        <svg {...props} aria-hidden="true">
          <path d="M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9Z" />
          <path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2" />
        </svg>
      );
    case 'help':
      return (
        <svg {...props} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
    case 'pain':
      return (
        <svg {...props} aria-hidden="true">
          <path d="M12 3 21 19H3L12 3Z" />
          <path d="M12 10v4M12 16.8h.01" />
        </svg>
      );
    case 'rest':
      return (
        <svg {...props} aria-hidden="true">
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
        </svg>
      );
    case 'yes':
      return (
        <svg {...props} aria-hidden="true">
          <path d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'stop':
      return (
        <svg {...props} aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      );
    case 'thanks':
      return (
        <svg {...props} aria-hidden="true">
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
        </svg>
      );
  }
}

export function AphasiaPlate() {
  const [strip, setStrip] = useState<AacTile[]>([AAC_TILES[0]]);
  const [mode, setMode] = useState<'aac' | 'privacy'>('aac');
  const [spokenStatus, setSpokenStatus] = useState<string>('Tap any tile to build a phrase');

  const handleTileTap = (tile: AacTile) => {
    setStrip((prev) => [...prev.slice(-3), tile]);
    setSpokenStatus(`Added “${tile.label}” (${tile.gesture})`);
  };

  const handleSpeak = () => {
    const text = strip.length === 1 ? strip[0].phrase : strip.map((t) => t.label).join(' — ');
    if (!text) return;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-AU';
        utter.rate = 0.92;
        window.speechSynthesis.speak(utter);
        setSpokenStatus(`Synthesising speech (en-AU): “${text}”`);
        return;
      }
    } catch {
      // Fallback status if speech synthesis unavailable
    }
    setSpokenStatus(`Ready to speak: “${text}”`);
  };

  const sentencePreview =
    strip.length === 0
      ? ''
      : strip.length === 1
        ? strip[0].phrase
        : strip.map((t) => t.label).join(' · ');

  return (
    <article className="plate" id="fig-05">
      <div className="plate-head">
        <div>
          <div className="plate-index">
            <span>FIG 05 · CLINICAL ACCESSIBILITY &amp; LOCAL-FIRST HEALTH TECH</span>
            <span className="unit-chip">MPH5289 · EPM5032</span>
          </div>
          <h2 className="plate-title">Aphasia Aid — Local-First AAC &amp; Speech Therapy PWA</h2>
          <p className="plate-subtitle">
            Installable progressive web application supporting people with aphasia and speech pathologists—uniting
            high-contrast AAC communication boards, five adaptive therapy drills, on-device MediaPipe gesture &amp;
            expression vision, and a PIN-protected therapist analytics dashboard.
          </p>
        </div>
        <div className="plate-meta-right">
          <a
            className="plate-repo-link"
            href="https://github.com/prashorstmeas/aphasia-aid"
            target="_blank"
            rel="noopener noreferrer"
          >
            prashorstmeas/aphasia-aid ↗
          </a>
          <span className="plate-status-note">Public repo · React 19 · TypeScript · MediaPipe · Dexie IndexedDB</span>
        </div>
      </div>

      <div className="instrument-frame">
        <div className="instrument-toolbar">
          <div className="seg-group" role="tablist" aria-label="Aphasia Aid interface views">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'aac'}
              className={`seg-btn is-accent ${mode === 'aac' ? 'is-active' : ''}`}
              onClick={() => setMode('aac')}
            >
              Patient AAC Sandbox
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'privacy'}
              className={`seg-btn is-accent ${mode === 'privacy' ? 'is-active' : ''}`}
              onClick={() => setMode('privacy')}
            >
              On-Device Privacy Architecture
            </button>
          </div>
          <span className="mono" style={{ fontSize: '11px', color: 'var(--teal)' }}>
            ● Zero login friction · Video never leaves device
          </span>
        </div>

        {mode === 'aac' ? (
          <div className="instrument-grid">
            <div className="instrument-stage">
              <div className="stage-caption">
                <span>LIVE INTERACTIVE AAC COMMUNICATION BOARD</span>
                <span>{spokenStatus}</span>
              </div>

              <div className="aac-strip" aria-live="polite">
                {sentencePreview ? (
                  <span className="aac-strip-text">{sentencePreview}</span>
                ) : (
                  <span className="aac-strip-placeholder">Tap tiles below to compose an utterance…</span>
                )}
                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                  <button type="button" className="ctrl-btn is-primary" onClick={handleSpeak} disabled={strip.length === 0}>
                    Speak
                  </button>
                  <button
                    type="button"
                    className="ctrl-btn"
                    onClick={() => {
                      setStrip([]);
                      setSpokenStatus('Cleared sentence strip');
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="aac-grid">
                {AAC_TILES.map((tile) => {
                  const isInStrip = strip.some((t) => t.id === tile.id);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      className={`aac-tile-btn ${isInStrip ? 'is-selected' : ''}`}
                      onClick={() => handleTileTap(tile)}
                    >
                      <span style={{ color: isInStrip ? 'var(--accent)' : 'var(--teal)' }}>
                        <TileIcon icon={tile.icon} />
                      </span>
                      <div>
                        <strong>{tile.label}</strong>
                        <small style={{ display: 'block' }}>{tile.gesture}</small>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="instrument-sidebar">
              <div className="stage-caption" style={{ marginBottom: 0 }}>
                <span>CLINICAL DESIGN CONSTRAINTS</span>
              </div>
              <div className="readout-card">
                <strong className="mono" style={{ fontSize: '11.5px', display: 'block', marginBottom: '4px' }}>
                  5 Adaptive Therapy Drills
                </strong>
                <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                  Name the picture, Repeat the word, Finish the sentence, Yes/No comprehension, and word-coverage Read aloud—dealt adaptively from local accuracy history.
                </p>
              </div>
              <div className="readout-card">
                <strong className="mono" style={{ fontSize: '11.5px', display: 'block', marginBottom: '4px' }}>
                  PIN-Protected Therapist Mode
                </strong>
                <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                  Tracks 7-day accuracy trajectories, hardest-item rankings, custom picture boards, and backwards-compatible JSON backup/restore in IndexedDB.
                </p>
              </div>
              <div className="kv-grid">
                <div className="kv-cell">
                  <span>Persistence</span>
                  <strong>Dexie / PWA</strong>
                </div>
                <div className="kv-cell">
                  <span>Vision Boundary</span>
                  <strong>Browser WASM</strong>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="instrument-stage" style={{ borderRight: 'none' }}>
            <div className="stage-caption">
              <span>LOCAL-FIRST CLINICAL DATA FLOW (SENSITIVE HEALTH DATA BOUNDARY)</span>
              <span>No raw video or patient identifiers transmitted</span>
            </div>
            <svg viewBox="0 0 820 155" style={{ width: '100%', height: 'auto' }} role="img" aria-label="Local-first on-device MediaPipe privacy boundary diagram">
              <rect x="12" y="14" width="548" height="126" rx="4" fill="var(--teal-soft)" stroke="var(--teal)" strokeDasharray="5 4" />
              <text x="26" y="34" fill="var(--teal)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                ON-DEVICE SANDBOX (PATIENT BROWSER / INDEXEDDB)
              </text>

              <rect x="28" y="52" width="144" height="66" rx="3" fill="var(--surface)" stroke="var(--rule-strong)" />
              <text x="100" y="79" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600" fontFamily="Instrument Sans, sans-serif">
                Camera &amp; Mic
              </text>
              <text x="100" y="98" textAnchor="middle" fill="var(--ink-muted)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                MediaPipe WASM
              </text>

              <line x1="172" y1="85" x2="206" y2="85" stroke="var(--teal)" strokeWidth="1.8" />

              <rect x="206" y="52" width="160" height="66" rx="3" fill="var(--surface)" stroke="var(--rule-strong)" />
              <text x="286" y="79" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600" fontFamily="Instrument Sans, sans-serif">
                Gesture &amp; Expression
              </text>
              <text x="286" y="98" textAnchor="middle" fill="var(--ink-muted)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                Yes / No / Stop / Pain
              </text>

              <line x1="366" y1="85" x2="400" y2="85" stroke="var(--teal)" strokeWidth="1.8" />

              <rect x="400" y="52" width="144" height="66" rx="3" fill="var(--surface)" stroke="var(--rule-strong)" />
              <text x="472" y="79" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600" fontFamily="Instrument Sans, sans-serif">
                Dexie IndexedDB
              </text>
              <text x="472" y="98" textAnchor="middle" fill="var(--ink-muted)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                Local JSON backups
              </text>

              {/* Optional boundary */}
              <line x1="560" y1="85" x2="612" y2="85" stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="3 3" />
              <rect x="612" y="42" width="194" height="86" rx="3" fill="var(--accent-soft)" stroke="var(--accent)" />
              <text x="709" y="70" textAnchor="middle" fill="var(--ink)" fontSize="11.5" fontWeight="600" fontFamily="Instrument Sans, sans-serif">
                Opt-in Role-Play Companion
              </text>
              <text x="709" y="90" textAnchor="middle" fill="var(--ink-secondary)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                Text prompt + single
              </text>
              <text x="709" y="106" textAnchor="middle" fill="var(--ink-secondary)" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                explicit snapshot only
              </text>
            </svg>
          </div>
        )}
      </div>
    </article>
  );
}
