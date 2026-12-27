/* ==========================================================================
   CineFlix Demo — Interactive 10-Movie Cinematic Trailer Engine
   HTML5 Canvas 2D + Procedural Web Audio API Soundscapes
   Zero API keys • Zero external media • 10 completely unique trailers (18s)
   ========================================================================== */

(() => {
  'use strict';

  const DURATION = 18; // seconds per trailer loop
  const CW = 1280;
  const CH = 720;

  /* ------------------------------------------------------------------------
     DETERMINISTIC PRNG (stable particle positions across seeks & loops)
     ------------------------------------------------------------------------ */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashId(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  }

  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  /* ------------------------------------------------------------------------
     PER-MOVIE TRAILER DIRECTORIES (Visual mood, palette, shots & copy)
     ------------------------------------------------------------------------ */
  const TRAILER_CONFIGS = {
    'shadows-of-mumbai': {
      badge: 'CRIME NOIR • MUMBAI',
      primary: '#0ea5e9',
      secondary: '#e11d48',
      bgTop: '#030b14',
      bgBot: '#09040b',
      titleFont: '900 76px Inter, sans-serif',
      shots: [
        { s: 0, e: 3.2, z0: 1.18, z1: 1.28, x0: 0, x1: 0, y0: -0.06, y1: -0.1, label: 'Cold Open' },
        { s: 3.2, e: 7.8, z0: 1.08, z1: 1.24, x0: -0.05, x1: 0.04, y0: -0.16, y1: -0.08, label: 'Neon Streets' },
        { s: 7.8, e: 12.2, z0: 1.32, z1: 1.16, x0: 0.06, x1: -0.04, y0: -0.05, y1: -0.12, label: 'The Ledger' },
        { s: 12.2, e: 18, z0: 1.12, z1: 1.2, x0: 0, x1: 0, y0: -0.1, y1: -0.14, label: 'Title Reveal' }
      ],
      captions: [
        { s: 3.5, e: 7.3, top: 'SOUTH MUMBAI • 02:14 AM', main: 'Every neon alley hides a witness.' },
        { s: 8.0, e: 11.7, top: 'DIRECTED BY VIKRAMADITYA SEN', main: 'One ledger. One night. Zero trust.' }
      ],
      audioPreset: 'mumbai'
    },
    'the-midnight-viaduct': {
      badge: 'MYSTERY THRILLER • 11:47 PM',
      primary: '#10b981',
      secondary: '#f59e0b',
      bgTop: '#041311',
      bgBot: '#07090d',
      titleFont: '900 66px Inter, sans-serif',
      shots: [
        { s: 0, e: 3.2, z0: 1.14, z1: 1.22, x0: -0.05, x1: 0.01, y0: -0.04, y1: -0.08, label: 'Cold Open' },
        { s: 3.2, e: 7.8, z0: 1.24, z1: 1.12, x0: -0.08, x1: 0.07, y0: -0.08, y1: -0.02, label: 'Fogfall Crossing' },
        { s: 7.8, e: 12.2, z0: 1.16, z1: 1.3, x0: 0.05, x1: -0.05, y0: -0.14, y1: -0.06, label: 'Carriage Four' },
        { s: 12.2, e: 18, z0: 1.1, z1: 1.18, x0: 0, x1: 0, y0: -0.08, y1: -0.1, label: 'Title Reveal' }
      ],
      captions: [
        { s: 3.5, e: 7.3, top: 'PLATFORM ZERO', main: 'Do not look outside after fogfall.' },
        { s: 8.0, e: 11.7, top: '3 SEASONS • 24 EPISODES', main: 'The destination vanished decades ago.' }
      ],
      audioPreset: 'viaduct'
    },
    'skywhale-isles': {
      badge: 'ANIMATED ADVENTURE • FAMILY',
      primary: '#22d3ee',
      secondary: '#fbbf24',
      bgTop: '#061a36',
      bgBot: '#0d2638',
      titleFont: '900 76px Inter, sans-serif',
      shots: [
        { s: 0, e: 3.2, z0: 1.2, z1: 1.08, x0: 0, x1: 0, y0: 0.08, y1: -0.06, label: 'Cold Open' },
        { s: 3.2, e: 7.8, z0: 1.08, z1: 1.22, x0: -0.06, x1: 0.05, y0: -0.14, y1: -0.02, label: 'Lantern Isles' },
        { s: 7.8, e: 12.2, z0: 1.26, z1: 1.12, x0: 0.04, x1: -0.04, y0: -0.05, y1: -0.15, label: 'Sky Voyage' },
        { s: 12.2, e: 18, z0: 1.08, z1: 1.16, x0: 0, x1: 0, y0: -0.08, y1: -0.12, label: 'Title Reveal' }
      ],
      captions: [
        { s: 3.5, e: 7.3, top: 'ABOVE THE TWILIGHT CLOUDS', main: 'Beyond the clouds, adventure floats.' },
        { s: 8.0, e: 11.7, top: 'U • KIDS & FAMILY SAFE', main: 'Follow the lanterns to the sky whale.' }
      ],
      audioPreset: 'skywhale'
    },
    'last-light': {
      badge: 'SURVIVAL THRILLER • STORM',
      primary: '#38bdf8',
      secondary: '#f8fafc',
      bgTop: '#030914',
      bgBot: '#041219',
      titleFont: '900 84px Inter, sans-serif',
      shots: [
        { s: 0, e: 3.2, z0: 1.25, z1: 1.12, x0: 0, x1: 0, y0: -0.1, y1: -0.04, label: 'Cold Open' },
        { s: 3.2, e: 7.8, z0: 1.12, z1: 1.28, x0: 0.05, x1: -0.05, y0: -0.06, y1: -0.14, label: 'Cyclone Surge' },
        { s: 7.8, e: 12.2, z0: 1.26, z1: 1.1, x0: -0.06, x1: 0.04, y0: -0.12, y1: -0.04, label: 'The Beacon' },
        { s: 12.2, e: 18, z0: 1.12, z1: 1.22, x0: 0, x1: 0, y0: -0.1, y1: -0.06, label: 'Title Reveal' }
      ],
      captions: [
        { s: 3.5, e: 7.3, top: 'STORM WARNING • 140 KM/H', main: 'Keep the beacon burning until dawn.' },
        { s: 8.0, e: 11.7, top: 'ONE KEEPER. NO RESCUE.', main: 'Every wave counts when darkness falls.' }
      ],
      audioPreset: 'lighthouse'
    },
    'monsoon-letters': {
      badge: 'ROMANTIC DRAMA • KOLKATA',
      primary: '#fbbf24',
      secondary: '#fb7185',
      bgTop: '#160d07',
      bgBot: '#0b0706',
      titleFont: '900 74px Inter, sans-serif',
      shots: [
        { s: 0, e: 3.2, z0: 1.14, z1: 1.22, x0: -0.02, x1: 0.02, y0: -0.08, y1: -0.12, label: 'Cold Open' },
        { s: 3.2, e: 7.8, z0: 1.22, z1: 1.1, x0: 0.04, x1: -0.04, y0: -0.1, y1: -0.02, label: 'Park Street Rain' },
        { s: 7.8, e: 12.2, z0: 1.14, z1: 1.26, x0: -0.05, x1: 0.03, y0: -0.14, y1: -0.08, label: 'Unsent Postcards' },
        { s: 12.2, e: 18, z0: 1.1, z1: 1.17, x0: 0, x1: 0, y0: -0.08, y1: -0.12, label: 'Title Reveal' }
      ],
      captions: [
        { s: 3.5, e: 7.3, top: 'JULY 1998 — PARK STREET', main: 'Some conversations arrive years too late.' },
        { s: 8.0, e: 11.7, top: 'DIRECTED BY APARNA CHATTERJEE', main: 'Two strangers. One monsoon. Lost letters.' }
      ],
      audioPreset: 'monsoon'
    },
    'peaks-of-silence': {
      badge: 'NATURE DOCUMENTARY • HIMALAYAS',
      primary: '#a78bfa',
      secondary: '#fdba74',
      bgTop: '#141028',
      bgBot: '#0b0d17',
      titleFont: '900 74px Inter, sans-serif',
      shots: [
        { s: 0, e: 3.2, z0: 1.2, z1: 1.08, x0: -0.04, x1: 0.02, y0: -0.1, y1: -0.04, label: 'Cold Open' },
        { s: 3.2, e: 7.8, z0: 1.1, z1: 1.24, x0: 0.05, x1: -0.05, y0: -0.08, y1: -0.14, label: '16,000 Feet' },
        { s: 7.8, e: 12.2, z0: 1.28, z1: 1.14, x0: -0.04, x1: 0.04, y0: -0.15, y1: -0.06, label: 'Dawn Ridge' },
        { s: 12.2, e: 18, z0: 1.08, z1: 1.16, x0: 0, x1: 0, y0: -0.1, y1: -0.1, label: 'Title Reveal' }
      ],
      captions: [
        { s: 3.5, e: 7.3, top: 'FOUR WINTERS IN THE CLOUDS', main: 'Life above the treeline.' },
        { s: 8.0, e: 11.7, top: 'NARRATED BY KABIR BEDI', main: 'Meet the ghost of the granite peaks.' }
      ],
      audioPreset: 'peaks'
    },
    'orbit-nine': {
      badge: 'SCI-FI EPIC • IMAX EDITION',
      primary: '#f59e0b',
      secondary: '#38bdf8',
      bgTop: '#020612',
      bgBot: '#050814',
      titleFont: '900 84px Inter, sans-serif',
      shots: [
        { s: 0, e: 3.2, z0: 1.18, z1: 1.06, x0: 0, x1: 0, y0: 0.06, y1: -0.06, label: 'Cold Open' },
        { s: 3.2, e: 7.8, z0: 1.12, z1: 1.28, x0: -0.05, x1: 0.05, y0: -0.12, y1: -0.02, label: 'Total Eclipse' },
        { s: 7.8, e: 12.2, z0: 1.24, z1: 1.1, x0: 0.06, x1: -0.04, y0: -0.04, y1: -0.12, label: 'Last Beacon' },
        { s: 12.2, e: 18, z0: 1.08, z1: 1.18, x0: 0, x1: 0, y0: -0.06, y1: -0.1, label: 'Title Reveal' }
      ],
      captions: [
        { s: 3.5, e: 7.3, top: '6 LIGHT-YEARS FROM EARTH', main: 'When the signal stops, the mission begins.' },
        { s: 8.0, e: 11.7, top: 'DIRECTED BY ELENA VANCE', main: 'Follow the eclipse to survive.' }
      ],
      audioPreset: 'orbit'
    },
    'crown-of-ash': {
      badge: 'EPIC FANTASY • ACTION',
      primary: '#f97316',
      secondary: '#facc15',
      bgTop: '#160803',
      bgBot: '#070404',
      titleFont: '900 78px Inter, sans-serif',
      shots: [
        { s: 0, e: 3.2, z0: 1.22, z1: 1.1, x0: 0, x1: 0, y0: -0.14, y1: -0.04, label: 'Cold Open' },
        { s: 3.2, e: 7.8, z0: 1.1, z1: 1.28, x0: -0.06, x1: 0.06, y0: -0.06, y1: -0.14, label: 'Ember Citadel' },
        { s: 7.8, e: 12.2, z0: 1.26, z1: 1.14, x0: 0.05, x1: -0.05, y0: -0.14, y1: -0.06, label: 'Ashen Storm' },
        { s: 12.2, e: 18, z0: 1.1, z1: 1.2, x0: 0, x1: 0, y0: -0.08, y1: -0.12, label: 'Title Reveal' }
      ],
      captions: [
        { s: 3.5, e: 7.3, top: 'SEVEN MOUNTAIN KINGDOMS', main: 'Forged in storm. Claimed in fire.' },
        { s: 8.0, e: 11.7, top: 'SEASON 1 • 10 EPISODES', main: 'One exiled oath-keeper returns.' }
      ],
      audioPreset: 'crown'
    },
    'redline-drift': {
      badge: 'CYBERPUNK ACTION • NIGHT',
      primary: '#e50914',
      secondary: '#ec4899',
      bgTop: '#0b0316',
      bgBot: '#040208',
      titleFont: '900 82px Inter, sans-serif',
      shots: [
        { s: 0, e: 3.2, z0: 1.15, z1: 1.26, x0: -0.03, x1: 0.03, y0: 0.04, y1: -0.06, label: 'Cold Open' },
        { s: 3.2, e: 7.8, z0: 1.28, z1: 1.14, x0: 0.06, x1: -0.06, y0: -0.04, y1: 0.04, label: 'Midnight Run' },
        { s: 7.8, e: 12.2, z0: 1.12, z1: 1.3, x0: -0.05, x1: 0.04, y0: 0.02, y1: -0.08, label: 'Neon Border' },
        { s: 12.2, e: 18, z0: 1.12, z1: 1.22, x0: 0, x1: 0, y0: -0.02, y1: -0.04, label: 'Title Reveal' }
      ],
      captions: [
        { s: 3.5, e: 7.3, top: 'EXPRESSWAY SECTOR 9', main: 'Sixty seconds to cross the neon border.' },
        { s: 8.0, e: 11.7, top: 'DIRECTED BY KENJI SATO', main: 'No brakes. No backup. Full redline.' }
      ],
      audioPreset: 'redline'
    },
    'zero-protocol': {
      badge: 'SPY ESPIONAGE • CLASSIFIED',
      primary: '#ef4444',
      secondary: '#38bdf8',
      bgTop: '#020814',
      bgBot: '#04060d',
      titleFont: '900 76px Inter, sans-serif',
      shots: [
        { s: 0, e: 3.2, z0: 1.14, z1: 1.24, x0: 0, x1: 0, y0: -0.06, y1: -0.1, label: 'Cold Open' },
        { s: 3.2, e: 7.8, z0: 1.28, z1: 1.12, x0: -0.06, x1: 0.06, y0: -0.1, y1: -0.04, label: 'Terminal Four' },
        { s: 7.8, e: 12.2, z0: 1.12, z1: 1.26, x0: 0.05, x1: -0.05, y0: -0.04, y1: -0.12, label: 'Red Clearance' },
        { s: 12.2, e: 18, z0: 1.1, z1: 1.18, x0: 0, x1: 0, y0: -0.06, y1: -0.08, label: 'Title Reveal' }
      ],
      captions: [
        { s: 3.5, e: 7.3, top: 'FLIGHT 408 • RADAR LOST', main: 'Trust expires at boarding.' },
        { s: 8.0, e: 11.7, top: 'CLEARANCE CODE: ZERO', main: 'The leak came from inside headquarters.' }
      ],
      audioPreset: 'spy'
    }
  };

  /* ------------------------------------------------------------------------
     IMAGE CACHE (preload posters cleanly for zero stutter)
     ------------------------------------------------------------------------ */
  const imgCache = new Map();

  function getImage(src) {
    if (!src) return null;
    if (imgCache.has(src)) return imgCache.get(src);
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    imgCache.set(src, img);
    return img;
  }

  /* ------------------------------------------------------------------------
     PARTICLE POOL GENERATOR (unique per movie seed)
     ------------------------------------------------------------------------ */
  function buildParticles(id) {
    const rand = mulberry32(hashId(id));
    const list = [];
    const count = id === 'shadows-of-mumbai' || id === 'last-light' ? 190 : 120;
    for (let i = 0; i < count; i++) {
      list.push({
        x: rand(),
        y: rand(),
        s: 0.4 + rand() * 2.2,
        v: 0.12 + rand() * 0.88,
        p: rand() * Math.PI * 2,
        a: 0.25 + rand() * 0.75,
        c: rand()
      });
    }
    return list;
  }

  /* ------------------------------------------------------------------------
     BESPOKE VISUAL EFFECTS — ONE UNIQUE SCENE RENDERER PER MOVIE
     ------------------------------------------------------------------------ */
  function renderMumbaiFX(ctx, t, particles, w, h) {
    // Pulsating teal & crimson neon rim glow sweeps
    const sweep = (t * 0.25) % 1;
    const redGlow = ctx.createRadialGradient(w * (0.2 + Math.sin(t * 0.7) * 0.1), h * 0.35, 20, w * 0.2, h * 0.35, w * 0.5);
    redGlow.addColorStop(0, `rgba(225, 29, 72, ${0.22 + 0.08 * Math.sin(t * 2.3)})`);
    redGlow.addColorStop(1, 'rgba(225, 29, 72, 0)');
    ctx.fillStyle = redGlow;
    ctx.fillRect(0, 0, w, h);

    const tealGlow = ctx.createRadialGradient(w * (0.82 + Math.cos(t * 0.6) * 0.08), h * 0.28, 20, w * 0.82, h * 0.28, w * 0.48);
    tealGlow.addColorStop(0, `rgba(14, 165, 233, ${0.22 + 0.08 * Math.cos(t * 1.9)})`);
    tealGlow.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = tealGlow;
    ctx.fillRect(0, 0, w, h);

    // Anamorphic horizontal neon flare
    const flareY = h * (0.26 + Math.sin(t * 0.45) * 0.05);
    const flare = ctx.createLinearGradient(0, flareY, w, flareY);
    flare.addColorStop(0, 'rgba(14,165,233,0)');
    flare.addColorStop(clamp(sweep, 0.15, 0.85), 'rgba(56,189,248,0.42)');
    flare.addColorStop(1, 'rgba(225,29,72,0)');
    ctx.fillStyle = flare;
    ctx.fillRect(0, flareY - 2, w, 4);

    // Slanted heavy monsoon rain streaks
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const rx = ((p.x * w - t * 140 * p.v) % w + w) % w;
      const ry = ((p.y * h + t * 880 * (0.55 + p.v * 0.55)) % (h + 60)) - 30;
      const len = 18 + p.s * 14;
      ctx.strokeStyle = p.c > 0.72
        ? `rgba(251, 113, 133, ${p.a * 0.45})`
        : `rgba(186, 230, 253, ${p.a * 0.5})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.22, ry + len);
      ctx.stroke();
    }

    // Wet rooftop splash ripples along bottom
    for (let i = 0; i < 10; i++) {
      const p = particles[i];
      const phase = (t * (1.2 + p.v) + p.p) % 1;
      const rx = p.x * w;
      const ry = h * (0.76 + (p.y * 0.18));
      ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - phase) * 0.35})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 6 + phase * 36, 2 + phase * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function renderViaductFX(ctx, t, particles, w, h) {
    // Volumetric silver fog banks rolling slowly across valley
    for (let i = 0; i < 5; i++) {
      const fx = ((i * 340 + t * (28 + i * 9)) % (w + 520)) - 260;
      const fy = h * (0.52 + i * 0.085);
      const fg = ctx.createRadialGradient(fx, fy, 40, fx, fy, 320);
      fg.addColorStop(0, `rgba(209, 250, 229, ${0.14 + (i % 2) * 0.06})`);
      fg.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, fy - 240, w, 480);
    }

    // Distant viaduct silhouette & moving amber carriage windows
    const vy = h * 0.67;
    ctx.fillStyle = 'rgba(4, 10, 12, 0.58)';
    ctx.fillRect(0, vy, w, 16);
    for (let ax = 0; ax < w + 80; ax += 90) {
      ctx.fillRect(ax, vy + 16, 18, h - vy);
    }
    const trainX = ((t * 105) % (w + 680)) - 420;
    for (let car = 0; car < 6; car++) {
      const cx = trainX + car * 64;
      ctx.fillStyle = 'rgba(10, 14, 18, 0.9)';
      ctx.fillRect(cx, vy - 18, 56, 18);
      for (let win = 0; win < 4; win++) {
        ctx.fillStyle = `rgba(251, 191, 36, ${0.75 + 0.2 * Math.sin(t * 5 + car + win)})`;
        ctx.fillRect(cx + 6 + win * 12, vy - 13, 8, 7);
      }
      // Subtle glow pool under each lit carriage
      const wg = ctx.createRadialGradient(cx + 28, vy - 8, 2, cx + 28, vy - 8, 42);
      wg.addColorStop(0, 'rgba(245, 158, 11, 0.25)');
      wg.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = wg;
      ctx.fillRect(cx - 24, vy - 54, 104, 92);
    }

    // Rising locomotive steam puffs & golden sparks
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (i < 42) {
        const sx = ((p.x * w + t * (22 + p.v * 20)) % (w + 200)) - 100;
        const sy = h * 0.62 - ((t * 24 * p.v + p.p * 80) % 260);
        const r = 18 + p.s * 24;
        const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
        sg.addColorStop(0, `rgba(226, 232, 240, ${p.a * 0.14})`);
        sg.addColorStop(1, 'rgba(226, 232, 240, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const ex = ((p.x * w + t * 50 * p.v) % w);
        const ey = ((p.y * h - t * 38 * p.v) % h + h) % h;
        ctx.fillStyle = `rgba(251, 191, 36, ${p.a * 0.45 * (0.5 + 0.5 * Math.sin(t * 4 + p.p))})`;
        ctx.beginPath();
        ctx.arc(ex, ey, p.s * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function renderSkywhaleFX(ctx, t, particles, w, h) {
    // Shimmering turquoise-gold aurora ribbon
    ctx.save();
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      const baseY = h * (0.18 + band * 0.08);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= w; x += 32) {
        const y = baseY + Math.sin(x * 0.005 + t * (0.9 + band * 0.25) + band) * 34;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = band === 1
        ? `rgba(251, 191, 36, ${0.14 + 0.05 * Math.sin(t)})`
        : `rgba(34, 211, 238, ${0.18 + 0.06 * Math.cos(t * 1.1)})`;
      ctx.lineWidth = 28 + band * 10;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();

    // Gentle luminous skywhale silhouette gliding across clouds
    const wx = ((t * 58) % (w + 460)) - 220;
    const wy = h * 0.34 + Math.sin(t * 1.2) * 20;
    ctx.save();
    ctx.translate(wx, wy);
    const wg = ctx.createRadialGradient(0, 0, 10, 0, 0, 130);
    wg.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
    wg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(0, 0, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
    ctx.beginPath();
    ctx.moveTo(-70, 0);
    ctx.quadraticCurveTo(-10, -34, 72, 2);
    ctx.quadraticCurveTo(10, 30, -70, 0);
    ctx.fill();
    const tailWag = Math.sin(t * 3.1) * 14;
    ctx.beginPath();
    ctx.moveTo(-66, 0);
    ctx.lineTo(-106, -18 + tailWag);
    ctx.lineTo(-96, 2 + tailWag * 0.6);
    ctx.lineTo(-106, 22 + tailWag);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Rising glowing sky lanterns
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const lx = ((p.x * w + Math.sin(t * 0.9 + p.p) * 32) % w + w) % w;
      const ly = ((p.y * h - t * (28 + p.v * 48)) % (h + 40) + (h + 40)) % (h + 40) - 20;
      const r = 3 + p.s * 3.4;
      const lg = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, r * 4);
      if (p.c > 0.32) {
        lg.addColorStop(0, `rgba(254, 240, 138, ${p.a * 0.92})`);
        lg.addColorStop(0.4, `rgba(251, 191, 36, ${p.a * 0.38})`);
        lg.addColorStop(1, 'rgba(251, 191, 36, 0)');
      } else {
        lg.addColorStop(0, `rgba(165, 243, 252, ${p.a * 0.85})`);
        lg.addColorStop(1, 'rgba(34, 211, 238, 0)');
      }
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, r * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderLighthouseFX(ctx, t, particles, w, h) {
    // Sweeping lighthouse piercing searchlight beam
    const ox = w * 0.5;
    const oy = h * 0.32;
    const angle = -0.25 + Math.sin(t * 0.85) * 0.78;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, w * 0.95, 0);
    beam.addColorStop(0, 'rgba(248, 250, 252, 0.55)');
    beam.addColorStop(0.4, 'rgba(125, 211, 252, 0.22)');
    beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(w * 0.95, -180);
    ctx.lineTo(w * 0.95, 180);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Synchronized lightning flashes at dramatic beats
    const flashes = [2.4, 6.2, 10.6, 13.0, 15.8];
    let flashPower = 0;
    let boltSeed = 0;
    for (let i = 0; i < flashes.length; i++) {
      const d = t - flashes[i];
      if (d >= 0 && d < 0.42) {
        const strength = (1 - d / 0.42) * (d < 0.08 ? 1 : 0.6);
        if (strength > flashPower) {
          flashPower = strength;
          boltSeed = i + 1;
        }
      }
    }
    if (flashPower > 0.01) {
      ctx.fillStyle = `rgba(224, 242, 254, ${flashPower * 0.32})`;
      ctx.fillRect(0, 0, w, h);
      const rand = mulberry32(boltSeed * 9973);
      let bx = w * (0.2 + rand() * 0.6);
      let by = 0;
      ctx.strokeStyle = `rgba(240, 249, 255, ${flashPower * 0.95})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      for (let s = 0; s < 9; s++) {
        bx += (rand() - 0.5) * 90;
        by += h * 0.065;
        ctx.lineTo(bx, by);
      }
      ctx.stroke();
    }

    // Violent diagonal ocean storm spray & rain
    ctx.lineWidth = 1.6;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const rx = ((p.x * w - t * 420 * p.v) % w + w) % w;
      const ry = ((p.y * h + t * 760 * p.v) % (h + 40)) - 20;
      ctx.strokeStyle = `rgba(186, 230, 253, ${p.a * 0.46})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14 - p.s * 6, ry + 18 + p.s * 8);
      ctx.stroke();
    }

    // Towering animated wave crests at lower edge
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      const base = h * (0.82 + layer * 0.06);
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 24) {
        const wy = base + Math.sin(x * 0.012 + t * (2.2 + layer) + layer * 2) * (20 - layer * 4) +
          Math.cos(x * 0.025 - t * 1.6) * 8;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = `rgba(8, ${32 + layer * 10}, ${48 + layer * 14}, ${0.42 + layer * 0.16})`;
      ctx.fill();
    }
  }

  function renderMonsoonFX(ctx, t, particles, w, h) {
    // Warm amber golden streetlamp bokeh orbs
    for (let i = 0; i < 24; i++) {
      const p = particles[i];
      const bx = ((p.x * w + Math.sin(t * 0.35 + p.p) * 35) % w + w) % w;
      const by = h * (0.14 + p.y * 0.62) + Math.cos(t * 0.4 + p.p) * 16;
      const r = 18 + p.s * 24;
      const bg = ctx.createRadialGradient(bx, by, 2, bx, by, r);
      const warm = p.c > 0.35 ? '251, 191, 36' : '251, 113, 133';
      bg.addColorStop(0, `rgba(${warm}, ${0.14 + 0.08 * Math.sin(t * 1.4 + p.p)})`);
      bg.addColorStop(1, `rgba(${warm}, 0)`);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle golden-lit monsoon drizzle
    ctx.lineWidth = 1.1;
    for (let i = 24; i < particles.length; i++) {
      const p = particles[i];
      const rx = ((p.x * w - t * 70 * p.v) % w + w) % w;
      const ry = ((p.y * h + t * 440 * (0.45 + p.v * 0.5)) % (h + 40)) - 20;
      ctx.strokeStyle = `rgba(254, 243, 199, ${p.a * 0.32})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 18 + p.s * 8);
      ctx.stroke();
    }

    // Shimmering puddle reflection ripples in lower third
    for (let i = 0; i < 8; i++) {
      const p = particles[i];
      const ph = (t * 0.8 + p.p) % 1;
      const rx = p.x * w;
      const ry = h * (0.76 + (p.y * 0.16));
      ctx.strokeStyle = `rgba(253, 224, 71, ${(1 - ph) * 0.28})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 10 + ph * 42, 3 + ph * 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function renderPeaksFX(ctx, t, particles, w, h) {
    // Diagonal golden sunrise shafts
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const rx = w * (0.12 + i * 0.22 + Math.sin(t * 0.25 + i) * 0.04);
      const rg = ctx.createLinearGradient(rx, 0, rx + 260, h * 0.85);
      rg.addColorStop(0, `rgba(254, 215, 170, ${0.14 + 0.04 * Math.sin(t * 0.9 + i)})`);
      rg.addColorStop(1, 'rgba(167, 139, 250, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 120, 0);
      ctx.lineTo(rx + 420, h);
      ctx.lineTo(rx + 160, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Slow drifting cloud sea along bottom horizon
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 310 + t * (16 + i * 6)) % (w + 480)) - 240;
      const cy = h * (0.74 + (i % 2) * 0.08);
      const cg = ctx.createRadialGradient(cx, cy, 30, cx, cy, 290);
      cg.addColorStop(0, 'rgba(245, 208, 254, 0.16)');
      cg.addColorStop(1, 'rgba(167, 139, 250, 0)');
      ctx.fillStyle = cg;
      ctx.fillRect(0, cy - 180, w, 360);
    }

    // Crisp wind-blown Himalayan snowflakes
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const sx = ((p.x * w + t * (40 + p.v * 65) + Math.sin(t * 1.4 + p.p) * 18) % w + w) % w;
      const sy = ((p.y * h + t * (28 + p.v * 44)) % h);
      ctx.fillStyle = `rgba(255, 255, 255, ${p.a * 0.72})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.9 + p.s * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderOrbitFX(ctx, t, particles, w, h) {
    // Twinkling multi-layer starfield + shooting star streaks
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const sx = ((p.x * w - t * (4 + p.v * 14)) % w + w) % w;
      const sy = p.y * h;
      const tw = 0.4 + 0.6 * Math.sin(t * (2 + p.v * 2) + p.p);
      ctx.fillStyle = p.c > 0.7 ? `rgba(254, 240, 138, ${p.a * tw})` : `rgba(224, 242, 254, ${p.a * tw})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.6 + p.s * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Occasional meteor streak
    const mPhase = (t * 0.35) % 1;
    if (mPhase < 0.16) {
      const k = mPhase / 0.16;
      const mx = w * (0.15 + k * 0.55);
      const my = h * (0.08 + k * 0.32);
      const mg = ctx.createLinearGradient(mx - 120, my - 65, mx, my);
      mg.addColorStop(0, 'rgba(251, 191, 36, 0)');
      mg.addColorStop(1, 'rgba(255, 251, 235, 0.95)');
      ctx.strokeStyle = mg;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(mx - 120, my - 65);
      ctx.lineTo(mx, my);
      ctx.stroke();
    }

    // Rotating solar eclipse corona & golden bloom flare
    const cx = w * 0.5;
    const cy = h * 0.34;
    const corona = ctx.createRadialGradient(cx, cy, 80, cx, cy, 290 + Math.sin(t * 1.1) * 18);
    corona.addColorStop(0, 'rgba(254, 243, 199, 0.38)');
    corona.addColorStop(0.45, 'rgba(245, 158, 11, 0.18)');
    corona.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, 310, 0, Math.PI * 2);
    ctx.fill();

    // Minimalist sci-fi orbital telemetry arcs
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.14);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([12, 18]);
    ctx.beginPath();
    ctx.arc(0, 0, 170, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-t * 0.36);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.setLineDash([28, 34]);
    ctx.beginPath();
    ctx.arc(0, 0, 224, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function renderCrownFX(ctx, t, particles, w, h) {
    // Roaring volcanic firelight pulse from bottom horizon
    const pulse = 0.26 + 0.1 * Math.sin(t * 3.1) + 0.05 * Math.cos(t * 7.2);
    const fg = ctx.createLinearGradient(0, h, 0, h * 0.25);
    fg.addColorStop(0, `rgba(234, 88, 12, ${pulse})`);
    fg.addColorStop(0.55, `rgba(249, 115, 22, ${pulse * 0.35})`);
    fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, w, h);

    // Storm cloud amber rift flash
    const flash = Math.max(0, Math.sin(t * 1.45) - 0.86) * 5;
    if (flash > 0) {
      ctx.fillStyle = `rgba(253, 186, 116, ${flash * 0.18})`;
      ctx.fillRect(0, 0, w, h * 0.55);
    }

    // Rising swirling vortex of fiery embers & dark ash
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const ex = ((p.x * w + Math.sin(t * 1.8 + p.p) * 65 + t * 26) % w + w) % w;
      const ey = ((p.y * h - t * (90 + p.v * 200)) % (h + 40) + (h + 40)) % (h + 40) - 20;
      if (i % 5 === 0) {
        ctx.fillStyle = `rgba(28, 25, 23, ${p.a * 0.55})`;
        ctx.fillRect(ex, ey, 3 + p.s, 2 + p.s * 0.7);
      } else {
        const r = 1.6 + p.s * 2.2;
        const eg = ctx.createRadialGradient(ex, ey, 0.2, ex, ey, r * 3.2);
        eg.addColorStop(0, `rgba(254, 240, 138, ${p.a * 0.95})`);
        eg.addColorStop(0.45, `rgba(249, 115, 22, ${p.a * 0.5})`);
        eg.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, ey, r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function renderRedlineFX(ctx, t, particles, w, h) {
    // High-speed neon perspective highway grid rushing forward
    const horizon = h * 0.56;
    const vx = w * 0.5 + Math.sin(t * 1.1) * 40;
    ctx.save();
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.34)';
    ctx.lineWidth = 1.4;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(vx, horizon);
      ctx.lineTo(vx + i * 165, h);
      ctx.stroke();
    }
    for (let k = 0; k < 10; k++) {
      const z = ((t * 2.2 + k * 0.1) % 1);
      const y = horizon + Math.pow(z, 2.2) * (h - horizon);
      ctx.strokeStyle = `rgba(229, 9, 20, ${z * 0.52})`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();

    // Electric red/magenta/cyan horizontal speed streaks
    for (let i = 0; i < 42; i++) {
      const p = particles[i];
      const len = 80 + p.s * 180;
      const sx = ((p.x * w - t * (900 + p.v * 950)) % (w + len) + (w + len)) % (w + len) - len;
      const sy = p.y * h;
      const color = p.c > 0.65 ? '229, 9, 20' : p.c > 0.32 ? '236, 72, 153' : '56, 189, 248';
      const sg = ctx.createLinearGradient(sx, sy, sx + len, sy);
      sg.addColorStop(0, `rgba(${color}, 0)`);
      sg.addColorStop(0.5, `rgba(${color}, ${p.a * 0.62})`);
      sg.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = sg;
      ctx.fillRect(sx, sy, len, 1.5 + p.s * 1.4);
    }

    // Bass-synced glitch slice pulse
    if (Math.sin(t * 9.5) > 0.94) {
      const gy = (Math.sin(t * 43) * 0.5 + 0.5) * h;
      ctx.fillStyle = 'rgba(229, 9, 20, 0.22)';
      ctx.fillRect(0, gy, w, 6);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.fillRect(0, gy + 8, w, 3);
    }
  }

  function renderSpyFX(ctx, t, particles, w, h) {
    // Sweeping scarlet emergency scanner laser beam
    const scanX = w * (0.5 + Math.sin(t * 1.05) * 0.48);
    const beam = ctx.createLinearGradient(scanX - 110, 0, scanX + 110, 0);
    beam.addColorStop(0, 'rgba(239, 68, 68, 0)');
    beam.addColorStop(0.5, 'rgba(239, 68, 68, 0.28)');
    beam.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(scanX - 110, 0, 220, h);
    ctx.fillStyle = 'rgba(248, 113, 113, 0.72)';
    ctx.fillRect(scanX - 1, 0, 2, h);

    // Subtle geometric dossier grid & corner targeting reticle
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 1;
    const rx = w * (0.5 + Math.cos(t * 0.55) * 0.18);
    const ry = h * (0.44 + Math.sin(t * 0.42) * 0.1);
    ctx.beginPath();
    ctx.arc(rx, ry, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.42)';
    ctx.beginPath();
    ctx.moveTo(rx - 74, ry); ctx.lineTo(rx - 44, ry);
    ctx.moveTo(rx + 44, ry); ctx.lineTo(rx + 74, ry);
    ctx.moveTo(rx, ry - 74); ctx.lineTo(rx, ry - 44);
    ctx.moveTo(rx, ry + 44); ctx.lineTo(rx, ry + 74);
    ctx.stroke();

    // Subtle floating data motes & vertical scanline flicker
    for (let i = 0; i < 36; i++) {
      const p = particles[i];
      const dx = p.x * w;
      const dy = ((p.y * h + t * 44 * p.v) % h);
      ctx.fillStyle = p.c > 0.7 ? `rgba(239, 68, 68, ${p.a * 0.5})` : `rgba(148, 163, 184, ${p.a * 0.35})`;
      ctx.fillRect(dx, dy, 2, 10 + p.s * 6);
    }

    // Brief classified alert perimeter pulse
    const alertPulse = Math.max(0, Math.sin(t * 3.1)) * 0.2;
    ctx.strokeStyle = `rgba(239, 68, 68, ${alertPulse})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
  }

  const FX_MAP = {
    'shadows-of-mumbai': renderMumbaiFX,
    'the-midnight-viaduct': renderViaductFX,
    'skywhale-isles': renderSkywhaleFX,
    'last-light': renderLighthouseFX,
    'monsoon-letters': renderMonsoonFX,
    'peaks-of-silence': renderPeaksFX,
    'orbit-nine': renderOrbitFX,
    'crown-of-ash': renderCrownFX,
    'redline-drift': renderRedlineFX,
    'zero-protocol': renderSpyFX
  };

  /* ------------------------------------------------------------------------
     PROCEDURAL WEB AUDIO SOUNDSCAPE ENGINE (10 unique audio moods)
     ------------------------------------------------------------------------ */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.noiseBuf = null;
      this.preset = 'mumbai';
      this.volume = 0.8;
      this.muted = false;
      this.speed = 1;
      this.activeNodes = [];
      this.pendingTimers = [];
      this.running = false;
      this.stepTimer = null;
      this.stepCount = 0;
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return true;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : this.volume * 0.42;
        this.master.connect(this.ctx.destination);

        // Reusable 2s white noise buffer
        const len = this.ctx.sampleRate * 2;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const ch = this.noiseBuf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          ch[i] = (last + 0.04 * white) / 1.04;
          last = ch[i];
          ch[i] *= 2.4;
        }
        return true;
      } catch {
        return false;
      }
    }

    track(node) {
      this.activeNodes.push(node);
      return node;
    }

    addDrone(freq, type = 'sine', gainVal = 0.12, filterFreq = 420) {
      const osc = this.track(this.ctx.createOscillator());
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
      gain.gain.value = gainVal;
      osc.connect(filter).connect(gain).connect(this.master);
      osc.start();
      return { osc, filter, gain };
    }

    addNoise(filterType, freq, q, gainVal) {
      const src = this.track(this.ctx.createBufferSource());
      src.buffer = this.noiseBuf;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = this.ctx.createGain();
      gain.gain.value = gainVal;
      src.connect(filter).connect(gain).connect(this.master);
      src.start();
      return { src, filter, gain };
    }

    playTone(freq, duration = 0.8, type = 'sine', gainVal = 0.14) {
      if (!this.ctx || !this.master || !this.running) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gainVal, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g).connect(this.master);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    }

    start(preset) {
      this.stop();
      this.preset = preset;
      this.stepCount = 0;
      if (!this.ensureContext()) return;
      this.running = true;
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.updateGain();

      const intervalMs = Math.max(180, Math.round(
        preset === 'redline' ? 230 / this.speed :
        preset === 'spy' ? 380 / this.speed :
        preset === 'viaduct' ? 420 / this.speed :
        900 / this.speed
      ));

      if (preset === 'mumbai') {
        this.addNoise('bandpass', 1100, 0.7, 0.2);
        this.addDrone(55, 'sawtooth', 0.1, 180);
        this.addDrone(58.27, 'triangle', 0.06, 260);
        this.stepTimer = setInterval(() => {
          const n = [110, 116.5, 130.8, 98][this.stepCount++ % 4];
          this.playTone(n, 1.8, 'triangle', 0.09);
        }, 2200 / this.speed);
      } else if (preset === 'viaduct') {
        this.addNoise('bandpass', 480, 1.2, 0.14);
        this.addDrone(73.42, 'triangle', 0.08, 220);
        this.stepTimer = setInterval(() => {
          const beat = this.stepCount++ % 4;
          if (beat < 3) this.playTone(58, 0.1, 'square', 0.04);
          if (beat === 0 && this.stepCount % 16 === 1) this.playTone(440, 1.6, 'sine', 0.05);
        }, intervalMs);
      } else if (preset === 'skywhale') {
        this.addNoise('lowpass', 500, 0.5, 0.06);
        this.addDrone(130.81, 'sine', 0.1, 360);
        this.addDrone(196.0, 'sine', 0.06, 480);
        const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 392.0, 329.63];
        this.stepTimer = setInterval(() => {
          this.playTone(notes[this.stepCount++ % notes.length], 1.35, 'sine', 0.11);
        }, 620 / this.speed);
      } else if (preset === 'lighthouse') {
        const surf = this.addNoise('lowpass', 320, 0.8, 0.28);
        this.addNoise('bandpass', 720, 1.6, 0.11);
        this.addDrone(46.25, 'sine', 0.14, 140);
        this.stepTimer = setInterval(() => {
          const s = this.stepCount++;
          if (this.ctx && surf.filter) {
            surf.filter.frequency.setTargetAtTime(s % 2 === 0 ? 520 : 240, this.ctx.currentTime, 0.5);
          }
          if (s % 4 === 2) this.playTone(41.2, 1.1, 'sawtooth', 0.12);
        }, 1250 / this.speed);
      } else if (preset === 'monsoon') {
        this.addNoise('bandpass', 1500, 0.6, 0.11);
        const chords = [[174.61, 220, 261.63, 329.63], [146.83, 174.61, 220, 261.63], [116.54, 174.61, 220, 293.66], [130.81, 164.81, 196, 233.08]];
        this.stepTimer = setInterval(() => {
          const ch = chords[this.stepCount++ % chords.length];
          ch.forEach((f, idx) => {
            const id = setTimeout(() => this.playTone(f, 1.9, 'sine', 0.065), idx * 90);
            this.pendingTimers.push(id);
          });
        }, 2100 / this.speed);
      } else if (preset === 'peaks') {
        this.addNoise('bandpass', 820, 2.2, 0.1);
        this.addDrone(110, 'triangle', 0.09, 340);
        this.addDrone(164.81, 'sine', 0.07, 460);
        this.stepTimer = setInterval(() => {
          const f = [220, 246.94, 329.63, 293.66][this.stepCount++ % 4];
          this.playTone(f, 2.2, 'sine', 0.07);
        }, 1900 / this.speed);
      } else if (preset === 'orbit') {
        this.addDrone(48.99, 'sine', 0.16, 180);
        this.addDrone(73.42, 'triangle', 0.08, 260);
        this.addNoise('lowpass', 220, 0.6, 0.08);
        this.stepTimer = setInterval(() => {
          this.playTone(587.33, 1.8, 'sine', 0.055);
        }, 2400 / this.speed);
      } else if (preset === 'crown') {
        this.addNoise('bandpass', 1800, 1.0, 0.06);
        this.addDrone(65.41, 'sawtooth', 0.1, 210);
        this.addDrone(98.0, 'sawtooth', 0.07, 260);
        this.stepTimer = setInterval(() => {
          const beat = this.stepCount++ % 4;
          this.playTone(beat === 0 ? 55 : 49, 0.35, 'triangle', beat === 0 ? 0.22 : 0.12);
          if (beat === 0) this.playTone(130.81, 1.2, 'sawtooth', 0.05);
        }, 680 / this.speed);
      } else if (preset === 'redline') {
        const bass = [55, 55, 65.41, 55, 73.42, 55, 82.41, 73.42];
        this.addDrone(55, 'sawtooth', 0.06, 200);
        this.stepTimer = setInterval(() => {
          const idx = this.stepCount++;
          const freq = bass[idx % bass.length];
          this.playTone(freq, 0.19, 'sawtooth', 0.11);
          if (idx % 2 === 0) this.playTone(46, 0.12, 'sine', 0.18);
          if (idx % 4 === 3) this.playTone(freq * 4, 0.14, 'square', 0.035);
        }, intervalMs);
      } else if (preset === 'spy') {
        const motif = [82.41, 87.31, 92.5, 87.31, 82.41, 73.42, 82.41, 65.41];
        this.addDrone(41.2, 'triangle', 0.09, 180);
        this.stepTimer = setInterval(() => {
          const idx = this.stepCount++;
          this.playTone(idx % 2 === 0 ? 1200 : 950, 0.04, 'square', 0.025);
          if (idx % 2 === 0) this.playTone(motif[(idx / 2) % motif.length], 0.35, 'sawtooth', 0.08);
        }, intervalMs);
      }
    }

    updateGain() {
      if (!this.master || !this.ctx) return;
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.42, this.ctx.currentTime, 0.06);
    }

    setVolume(v) {
      this.volume = clamp(v, 0, 1);
      this.updateGain();
    }

    setMuted(m) {
      this.muted = Boolean(m);
      this.updateGain();
    }

    setSpeed(rate) {
      this.speed = clamp(rate, 0.5, 2);
      if (this.activeNodes.length) {
        this.start(this.preset);
      }
    }

    stop() {
      this.running = false;
      if (this.stepTimer) {
        clearInterval(this.stepTimer);
        this.stepTimer = null;
      }
      if (this.pendingTimers.length) {
        this.pendingTimers.forEach((id) => clearTimeout(id));
        this.pendingTimers = [];
      }
      this.activeNodes.forEach((node) => {
        try {
          node.stop?.();
          node.disconnect?.();
        } catch {
          // ignore already-stopped nodes
        }
      });
      this.activeNodes = [];
    }
  }

  /* ------------------------------------------------------------------------
     TRAILER PLAYER CONTROLLER
     ------------------------------------------------------------------------ */
  class TrailerPlayer {
    constructor(canvas, callbacks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.callbacks = callbacks;
      this.sound = new SoundEngine();

      this.item = null;
      this.cfg = null;
      this.particles = [];
      this.img = null;

      this.currentTime = 0;
      this.duration = DURATION;
      this.paused = true;
      this.speed = 1;
      this.rafId = null;
      this.lastFrameTs = 0;
      this.lastChapter = '';

      this.canvas.width = CW;
      this.canvas.height = CH;
    }

    load(item) {
      this.item = item;
      this.cfg = TRAILER_CONFIGS[item.id] || TRAILER_CONFIGS['shadows-of-mumbai'];
      this.particles = buildParticles(item.id);
      const img = getImage(item.poster);
      this.img = img;
      if (img && !img.complete) {
        img.addEventListener('load', () => {
          if (this.img === img && this.item) this.renderFrame();
        }, { once: true });
      }
      this.currentTime = 0;
      this.lastChapter = '';
      this.renderFrame();
      this.emitTime();
    }

    play() {
      if (!this.item) return;
      this.paused = false;
      this.lastFrameTs = performance.now();
      this.sound.start(this.cfg.audioPreset);
      this.callbacks.onStateChange?.(false);
      this.loop();
    }

    pause() {
      this.paused = true;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.sound.stop();
      this.callbacks.onStateChange?.(true);
    }

    seek(sec) {
      this.currentTime = ((sec % this.duration) + this.duration) % this.duration;
      this.renderFrame();
      this.emitTime();
    }

    setVolume(v) {
      this.sound.setVolume(v);
    }

    setMuted(m) {
      this.sound.setMuted(m);
    }

    setSpeed(rate) {
      this.speed = clamp(rate, 0.5, 2);
      this.sound.setSpeed(this.speed);
    }

    destroy() {
      this.pause();
      this.item = null;
    }

    getChapter(t) {
      if (!this.cfg) return '';
      const shot = this.cfg.shots.find((s) => t >= s.s && t < s.e) || this.cfg.shots[this.cfg.shots.length - 1];
      return shot ? shot.label : '';
    }

    emitTime() {
      const ch = this.getChapter(this.currentTime);
      if (ch !== this.lastChapter) {
        this.lastChapter = ch;
        this.callbacks.onChapterChange?.(ch);
      }
      this.callbacks.onTimeUpdate?.(this.currentTime, this.duration);
    }

    loop() {
      if (this.paused) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - this.lastFrameTs) / 1000) * this.speed;
      this.lastFrameTs = now;
      this.currentTime = (this.currentTime + dt) % this.duration;
      this.renderFrame();
      this.emitTime();
      this.rafId = requestAnimationFrame(() => this.loop());
    }

    drawPosterLayer(shot, localT, alpha) {
      const ctx = this.ctx;
      const img = this.img;
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const scale = shot.z0 + (shot.z1 - shot.z0) * smoothstep(0, 1, localT);
      const ox = (shot.x0 + (shot.x1 - shot.x0) * localT) * CW;
      const oy = (shot.y0 + (shot.y1 - shot.y0) * localT) * CH;

      // Ambient blurred widescreen backdrop fill
      ctx.save();
      ctx.globalAlpha = alpha * 0.62;
      const bgScale = Math.max(CW / img.naturalWidth, CH / img.naturalHeight) * 1.15;
      const bw = img.naturalWidth * bgScale;
      const bh = img.naturalHeight * bgScale;
      ctx.filter = 'blur(26px) saturate(1.25) brightness(0.55)';
      ctx.drawImage(img, (CW - bw) / 2 + ox * 0.35, (CH - bh) / 2 + oy * 0.25, bw, bh);
      ctx.restore();

      // Main cinematic cover-framed hero shot
      ctx.save();
      ctx.globalAlpha = alpha;
      const base = Math.max(CW / img.naturalWidth, CH / img.naturalHeight) * scale;
      const dw = img.naturalWidth * base;
      const dh = img.naturalHeight * base;
      ctx.drawImage(img, (CW - dw) / 2 + ox, (CH - dh) / 2 + oy, dw, dh);
      ctx.restore();
    }

    renderFrame() {
      const ctx = this.ctx;
      const cfg = this.cfg;
      const item = this.item;
      if (!cfg || !item) return;

      const t = this.currentTime;

      // Base movie gradient canvas
      const bg = ctx.createLinearGradient(0, 0, 0, CH);
      bg.addColorStop(0, cfg.bgTop);
      bg.addColorStop(1, cfg.bgBot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CW, CH);

      // Subtle bass shake for Redline Drift
      ctx.save();
      if (item.id === 'redline-drift') {
        const shake = Math.sin(t * 26) * Math.max(0, Math.sin(t * 5.2)) * 2.5;
        ctx.translate(shake, shake * 0.6);
      }

      // Draw active shot with cross-dissolve between shots
      const shots = cfg.shots;
      const activeIdx = Math.max(0, shots.findIndex((s) => t >= s.s && t < s.e));
      const shot = shots[activeIdx];
      const localT = clamp((t - shot.s) / Math.max(0.1, shot.e - shot.s), 0, 1);
      const fadeLen = 0.55;
      if (activeIdx > 0 && t - shot.s < fadeLen) {
        const prev = shots[activeIdx - 1];
        this.drawPosterLayer(prev, 1, 1);
        this.drawPosterLayer(shot, localT, smoothstep(0, fadeLen, t - shot.s));
      } else {
        this.drawPosterLayer(shot, localT, 1);
      }

      // Color grade wash unique per movie
      const grade = ctx.createLinearGradient(0, 0, CW, CH);
      grade.addColorStop(0, hexToRgba(cfg.primary, 0.2));
      grade.addColorStop(0.5, 'rgba(0,0,0,0.22)');
      grade.addColorStop(1, hexToRgba(cfg.secondary, 0.22));
      ctx.fillStyle = grade;
      ctx.fillRect(0, 0, CW, CH);

      // Execute unique movie FX layer
      const fxFn = FX_MAP[item.id];
      if (fxFn) fxFn(ctx, t, this.particles, CW, CH);

      // Cinematic vignette for strong text legibility
      const vig = ctx.createRadialGradient(CW / 2, CH / 2, CH * 0.26, CW / 2, CH / 2, CW * 0.64);
      vig.addColorStop(0, 'rgba(0,0,0,0.08)');
      vig.addColorStop(1, 'rgba(0,0,0,0.78)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, CW, CH);

      ctx.restore();

      // 1) COLD OPEN BUMPER (0.0 – 3.0s)
      if (t < 3.1) {
        const a = smoothstep(0.1, 0.75, t) * (1 - smoothstep(2.4, 3.05, t));
        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${0.46 * a})`;
        ctx.fillRect(0, 0, CW, CH);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.globalAlpha = a;
        ctx.fillStyle = '#e50914';
        ctx.font = '900 42px "Bebas Neue", Inter, sans-serif';
        ctx.fillText('C', CW / 2 - 122, CH / 2 - 18);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 22px Inter, sans-serif';
        ctx.fillText(item.type === 'series' ? 'ORIGINAL SERIES' : 'ORIGINAL FILM', CW / 2 + 16, CH / 2 - 18);

        ctx.fillStyle = hexToRgba(cfg.primary, 0.95);
        ctx.font = '700 16px Inter, sans-serif';
        ctx.fillText(cfg.badge, CW / 2, CH / 2 + 24, CW - 120);
        ctx.restore();
      }

      // 2) STORY CAPTIONS (3.5 – 11.7s)
      for (const cap of cfg.captions) {
        if (t >= cap.s && t <= cap.e) {
          const a = smoothstep(cap.s, cap.s + 0.5, t) * (1 - smoothstep(cap.e - 0.5, cap.e, t));
          const lift = (1 - easeOutCubic((t - cap.s) / 0.7)) * 18;
          ctx.save();
          ctx.globalAlpha = a;
          ctx.textAlign = 'center';

          ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
          const boxW = Math.min(CW - 120, 820);
          ctx.fillRect((CW - boxW) / 2, CH * 0.52 + lift - 46, boxW, 108);

          ctx.fillStyle = cfg.primary;
          ctx.font = '800 15px Inter, sans-serif';
          ctx.fillText(cap.top, CW / 2, CH * 0.52 + lift - 12, boxW - 40);

          ctx.fillStyle = '#ffffff';
          ctx.font = '700 32px Inter, sans-serif';
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = 18;
          ctx.fillText(cap.main, CW / 2, CH * 0.52 + lift + 30, boxW - 40);
          ctx.restore();
        }
      }

      // 3) CLIMAX TITLE REVEAL (12.2 – 18.0s)
      if (t >= 12.1) {
        const enter = smoothstep(12.2, 13.0, t);
        const exit = 1 - smoothstep(17.15, 17.95, t);
        const a = enter * exit;
        const scale = 0.92 + easeOutCubic((t - 12.2) / 1.1) * 0.08;

        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${0.42 * a})`;
        ctx.fillRect(0, 0, CW, CH);
        ctx.translate(CW / 2, CH / 2);
        ctx.scale(scale, scale);
        ctx.globalAlpha = a;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Accent flare rule above title
        const rw = 160 * easeOutCubic((t - 12.3) / 0.8);
        ctx.fillStyle = cfg.primary;
        ctx.fillRect(-rw / 2, -66, rw, 4);

        ctx.font = cfg.titleFont;
        ctx.shadowColor = hexToRgba(cfg.primary, 0.72);
        ctx.shadowBlur = 32;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(item.title.toUpperCase(), 0, -6, CW - 140);

        ctx.shadowBlur = 0;
        ctx.font = '700 18px Inter, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.86)';
        ctx.fillText(`${item.match}% MATCH   •   ${item.year}   •   ${item.rating}   •   ${item.duration.toUpperCase()}`, 0, 52, CW - 140);

        if (t > 14.2) {
          const sa = smoothstep(14.2, 14.9, t);
          ctx.globalAlpha = a * sa;
          ctx.font = '800 15px Inter, sans-serif';
          ctx.fillStyle = '#e50914';
          ctx.fillText('NOW STREAMING  •  ANIMATED PREVIEW TRAILER', 0, 92, CW - 140);
        }
        ctx.restore();
      }

      // Cinematic subtle 2.39:1 letterbox bars
      const barH = 44;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, CW, barH);
      ctx.fillRect(0, CH - barH, CW, barH);

      // Gentle loop fade-in / fade-out
      if (t < 0.45) {
        ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.45})`;
        ctx.fillRect(0, 0, CW, CH);
      } else if (t > DURATION - 0.55) {
        ctx.fillStyle = `rgba(0,0,0,${(t - (DURATION - 0.55)) / 0.55})`;
        ctx.fillRect(0, 0, CW, CH);
      }
    }
  }

  window.CINEFLIX_TRAILERS = {
    DURATION,
    TrailerPlayer,
    hasTrailer: (id) => Boolean(TRAILER_CONFIGS[id]),
    getBadge: (id) => (TRAILER_CONFIGS[id] && TRAILER_CONFIGS[id].badge) || 'ANIMATED PREVIEW'
  };
})();
