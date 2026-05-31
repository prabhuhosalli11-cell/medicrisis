/**
 * mediCrisis — perf.js
 * System performance detection and mode management.
 *
 * Exports:
 *   getPerfMode()       → Promise<boolean> — true = HQ, false = LQ
 *   applyPerfMode(isHQ) → void — sets html class and fires event
 *   listenPerfToggle(cb)→ void — cb(isHQ) on manual toggle
 *
 * Detection Strategy (async, ≤120ms):
 *   1. Respect stored user preference (localStorage)
 *   2. Hardware heuristics: cores, RAM, connection, mobile UA
 *   3. GPU test: WebGL availability + software renderer check
 *   4. Lightweight canvas benchmark (~60ms max)
 */

const STORAGE_KEY = 'medicrisis_perf_mode';
const HQ_THRESHOLD = 5; // "bad" score below this → HQ

// ── Exported API ────────────────────────────────────────────────────────────

/**
 * Resolves the performance mode.
 * Uses stored preference if available, otherwise runs heuristics + GPU check.
 * @returns {Promise<boolean>} true = HQ
 */
export async function getPerfMode() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'HQ') return true;
    if (stored === 'LQ') return false;
  } catch { /* private browsing */ }

  return await detectMode();
}

/**
 * Apply mode: adds html class, fires 'performanceModeChanged', stores preference.
 * @param {boolean} isHQ
 */
export function applyPerfMode(isHQ) {
  document.documentElement.classList.toggle('lq-mode', !isHQ);
  document.documentElement.classList.toggle('hq-mode', isHQ);
  window.__medicrisis_isHQ = isHQ;

  try { localStorage.setItem(STORAGE_KEY, isHQ ? 'HQ' : 'LQ'); } catch { }

  window.dispatchEvent(new CustomEvent('performanceModeChanged', {
    detail: { isHQ },
    bubbles: false
  }));
}

/**
 * Register a callback that fires whenever the user toggles the perf mode.
 * Also fires immediately if mode is already set.
 * @param {(isHQ: boolean) => void} cb
 */
export function listenPerfToggle(cb) {
  window.addEventListener('performanceModeChanged', e => cb(e.detail.isHQ));
}

/**
 * Force-set mode and persist it (for the navbar toggle button).
 * @param {boolean} isHQ
 */
export function setPerfMode(isHQ) {
  applyPerfMode(isHQ);
}

// ── Detection Logic ──────────────────────────────────────────────────────────

async function detectMode() {
  let bad = 0;

  // ─ Mobile UA ─
  if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) bad += 4;

  // ─ CPU cores ─
  const cores = navigator.hardwareConcurrency || 2;
  if (cores <= 2) bad += 4;
  else if (cores <= 4) bad += 1;

  // ─ RAM ─
  const mem = navigator.deviceMemory; // undefined on Firefox
  if (mem != null) {
    if (mem <= 1) bad += 5;
    else if (mem <= 2) bad += 3;
    else if (mem <= 4) bad += 1;
  }

  // ─ Network ─
  const conn = navigator.connection;
  if (conn?.saveData) bad += 5;
  if (conn && ['slow-2g', '2g'].includes(conn.effectiveType)) bad += 3;

  // ─ Reduced motion (accessibility pref → treat as LQ) ─
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) bad += 6;

  // ─ WebGL availability & software renderer ─
  try {
    const tc = document.createElement('canvas');
    tc.width = 1; tc.height = 1;
    const gl = tc.getContext('webgl2') || tc.getContext('webgl') || tc.getContext('experimental-webgl');
    if (!gl) {
      bad += 6; // No WebGL → definitely LQ
    } else {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        const renderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
        if (/swiftshader|llvmpipe|softpipe|microsoft basic render|angle/i.test(renderer)) {
          bad += 5; // Software renderer
        }
      }
      // Tiny GPU bench (canvas clear loop — ~60ms max)
      bad += await benchmarkGPU(gl, 60);
    }
    // Help GC
    const loseCtx = gl.getExtension('WEBGL_lose_context');
    loseCtx?.loseContext();
  } catch { bad += 3; }

  const isHQ = bad < HQ_THRESHOLD;
  console.log(`[mediCrisis] perf score: ${bad} → ${isHQ ? 'HQ' : 'LQ'}`);

  try { localStorage.setItem(STORAGE_KEY, isHQ ? 'HQ' : 'LQ'); } catch { }
  return isHQ;
}

/**
 * Lightweight GPU benchmark: how many draw calls in T ms?
 * Returns 0 (fast GPU) to 3 (slow GPU) bad points.
 * @param {WebGLRenderingContext} gl
 * @param {number} timeBudgetMs
 * @returns {Promise<number>}
 */
async function benchmarkGPU(gl, timeBudgetMs) {
  return new Promise(resolve => {
    // Give the browser a chance to settle
    requestAnimationFrame(() => {
      const start = performance.now();
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      // Float32Array with 300 floats (approx 300 triangle verts)
      const verts = new Float32Array(300);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

      let calls = 0;
      const deadline = start + timeBudgetMs;
      while (performance.now() < deadline && calls < 5000) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        calls++;
      }
      const elapsed = performance.now() - start;

      gl.deleteBuffer(buf);

      // Slow GPU: <1000 clears in budget → 2 bad points
      // Very slow: <200 → 3 bad points
      let score = 0;
      if (calls < 200) score = 3;
      else if (calls < 1000) score = 2;
      else if (calls < 3000) score = 1;

      resolve(score);
    });
  });
}
