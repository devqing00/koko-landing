// koko — Pure Fluid Single-Canvas Choreography
//  - Bouncy volume-preserving squash-and-stretch All-Seeing Optical Eyes (`◉ ◉`) throughout every scene
//  - Zero-pop RGB color & solid geometric radius morphing
//  - Multi-tab Windows desktop (Contract PDF -> TypeScript server.ts -> Budget Excel)
//  - Fused Rolling Ink Track + Suspended All-Seeing X-Ray Aperture underneath (live beam + clip-path circle)
//  - Audio-reactive bouncy modes + Bottom-Right Windows Tray Corner Watcher + Closing iris swallow

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const VERMILION_RGB = [255, 77, 28];
const INK_RGB = [17, 16, 14];
const CREAM_RGB = [247, 243, 234];
const VERMILION = '#FF4D1C';
const INK = '#11100E';
const PAPER_INK = '#161411';
const CREAM = '#F7F3EA';

const mqMobile = matchMedia('(max-width: 760px), (max-aspect-ratio: 9/10)');
const mqReduced = matchMedia('(prefers-reduced-motion: reduce)');

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const norm = (a, b, x) => clamp((x - a) / (b - a));
const smooth = (a, b, x) => {
  const t = norm(a, b, x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const easeOut = (a, b, x) => 1 - (1 - norm(a, b, x)) ** 3;
const expLerp = (a, b, t) => a * (b / a) ** +t;
const mixRGB = (c1, c2, t) => {
  const k = clamp(t);
  return `rgb(${Math.round(lerp(c1[0], c2[0], k))}, ${Math.round(lerp(c1[1], c2[1], k))}, ${Math.round(lerp(c1[2], c2[2], k))})`;
};

const canvas = $('#actor');
const ctx = canvas.getContext('2d');
const hero = $('#hero');
const heroCta = $('#hero-cta');
const stage = $('#stage');
const view = $('#view');
const wordEl = $('#word');
const wordSpans = $$('#word span');
const wordNote = $('#word-note');
const steps = $$('.step');
const pc = $('#pc');
const pcTabs = $$('[data-pc-tab]');
const pcBarTag = $('#pc-bar-tag');
const pcBarSub = $('#pc-bar-sub');
const docTrack = $('#doc-track');
const notes = $$('.note');
const island = $('#island');
const islEm = $$('.isl-text em');
const islStrong = $$('.isl-text strong');
const micEl = $('.mic');
const micBars = $$('.mic i');
const edgePaths = $$('#edge path');
const lassoRect = $('#lasso-rect rect');
const paperEl = $('#paper');
const xrayIntro = $('#xray-intro');
const xrayQs = $$('#xray .q');
const xraySyms = $$('#xray .sym');
const xrayLast = $('#xray .last');
const xrayRawLayer = $('#xray-raw');
const xrayClearLayer = $('#xray-clear');
const xrayRawItems = $$('#xray-raw .xitem');
const xrayClearItems = $$('#xray-clear .xitem');
const modeSpot = $('#mode-spot');
const needEl = $('#need');
const factRows = $$('#facts div');
const closeEl = $('#close');
const closeIn = $('.close-in');
const navEl = $('#nav');
const markEl = $('.mark');
const navLinksEl = $('.nav nav');

const saidEl = $('.said');
const saidWords = saidEl.textContent.split(' ').map((w) => {
  const s = document.createElement('span');
  s.textContent = w + ' ';
  return s;
});
saidEl.replaceChildren(...saidWords);

const N3_RECT = { x: 86, y: 306, w: 392, h: 248 };
const PC_SIZE = { w: 1120, h: 700 };

let W = 0;
let H = 0;
let isMobile = false;
let scaleN = 1;
let stageScrollMax = 0;
let pcScale = 1;
let pcX = 0;
let pcY = 0;

let HERO_A = { x: 0, y: 0, r: 900, ringR: 120, sep: 1.14, tilt: 0 };
let WORD_K = { x: 0, y: 0, r: 60, ringR: 60, sep: 2.2, tilt: 0 };

function measure() {
  W = document.documentElement.clientWidth;
  H = view.clientHeight || window.innerHeight;
  isMobile = mqMobile.matches;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const navH = navEl.offsetHeight;
  const sideTop = Math.min(...$$(isMobile ? '.hero h1, .close-in h2' : '.hero-side').map((el) => el.offsetTop));
  const availH = Math.max(48, sideTop - navH);
  const midY = navH + availH * 0.5;
  const cx = W * (isMobile ? 0.5 : 0.71);
  const cy = isMobile ? midY : Math.min(H * 0.34, midY);

  HERO_A = {
    x: cx,
    y: cy,
    r: Math.hypot(Math.max(cx, W - cx), H - cy) * 1.14,
    ringR: Math.min(H * (isMobile ? 0.11 : 0.165), W * 0.145, availH * 0.35),
    sep: 1.14,
    tilt: 0,
  };

  const wordSize = parseFloat(getComputedStyle(wordEl).fontSize);
  wordEl.style.top = `${H * (isMobile ? 0.37 : 0.43) - wordSize * 0.5}px`;
  for (const s of wordSpans) s.style.transform = '';

  const vRect = view.getBoundingClientRect();
  const o1 = wordSpans[1].getBoundingClientRect();
  const o2 = wordSpans[3].getBoundingClientRect();
  const o1x = o1.left + o1.width * 0.5;
  const o2x = o2.left + o2.width * 0.5;
  const oy = o1.top - vRect.top + o1.height * 0.63;
  const oR = o1.width * 0.495;

  WORD_K = {
    x: (o1x + o2x) * 0.5,
    y: oy,
    r: oR,
    ringR: oR,
    sep: (o2x - o1x) / (2 * Math.max(1, oR)),
    tilt: 0,
  };

  pcScale = isMobile
    ? Math.min((W - 24) / 700, (H * 0.56) / PC_SIZE.h)
    : Math.min((W * 0.65) / PC_SIZE.w, (H * 0.8) / PC_SIZE.h);
  pcX = isMobile ? 12 - 40 * pcScale : W - PC_SIZE.w * pcScale - Math.max(20, W * 0.045);
  pcY = isMobile ? H - PC_SIZE.h * pcScale - 24 : (H - PC_SIZE.h * pcScale) / 2 + 14;

  const leftPad = parseFloat(getComputedStyle(wordNote).left);
  for (const st of steps) {
    st.style.width = isMobile ? '' : `${pcX - leftPad - 36}px`;
    st.style.top = isMobile ? '78px' : `${(H - st.offsetHeight) / 2}px`;
  }

  const pw = PC_SIZE.w;
  const ph = PC_SIZE.h;
  edgePaths[0].setAttribute('d', `M352 ${ph} H16 A16 16 0 0 1 0 ${ph - 16} V16 A16 16 0 0 1 16 0 H${pw / 2}`);
  edgePaths[1].setAttribute('d', `M352 ${ph} H${pw - 16} A16 16 0 0 0 ${pw} ${ph - 16} V16 A16 16 0 0 0 ${pw - 16} 0 H${pw / 2}`);

  scaleN = (H / 900) * (isMobile ? 0.54 : 1);
  stageScrollMax = stage.offsetHeight - H;
  xrayIntro.style.setProperty('--x', String((W * (isMobile ? 0.05 : 0.045) - trackAnchorX()) / scaleN));
}

function showEl(el, opacity, transform = '') {
  el.style.visibility = opacity > 0.002 ? 'visible' : 'hidden';
  el.style.opacity = opacity.toFixed(3);
  el.style.transform = transform;
}

// ============================================================
// FUSED ROLLING INK TRACK + SUSPENDED X-RAY APERTURE UNDERNEATH
//  - Top half: crisp 8-word question
//  - Middle (~43% H): living curving ink line; koko physically rolls, tilts & bounces over it
//  - Below line (~73% H): suspended dark X-Ray circular aperture connected by a live vermilion scan cone!
// ============================================================
const BRIDGE = { a: 760, b: 1740, sag: 56 };
const LEDGER = { a: 2150, b: 3050 };
const SCRUB = { from: 3480, crest: 3860, to: 4380, drop: 64 };
const CURVE = { from: 4720, to: 5760, rise: 64 };
const WORLD = { from: 0, to: 6200, r: 40 };

function bridgeSag(x, loadX) {
  const len = BRIDGE.b - BRIDGE.a;
  const r = clamp((loadX - BRIDGE.a) / len);
  const f = (u, v) => 8 * v * u * (1 - v * v - u * u);
  const a = (x - BRIDGE.a) / len;
  return BRIDGE.sag * (a <= r ? f(a, 1 - r) : f(1 - a, r));
}

function terrainY(x, loadX) {
  if (x > BRIDGE.a && x < BRIDGE.b) return bridgeSag(x, loadX);
  if (x > LEDGER.a && x < LEDGER.b) {
    const u = (x - LEDGER.a) / (LEDGER.b - LEDGER.a);
    return -Math.sin(u * Math.PI) * 44 - Math.sin(u * Math.PI * 5) * 12;
  }
  if (x > SCRUB.crest && x < CURVE.from) {
    const t = clamp((x - SCRUB.crest) / 230);
    return SCRUB.drop * (t < 0.62 ? 1.613 * t * t : 1 - 2.632 * (1 - t) * (1 - t));
  }
  if (x >= CURVE.from && x < CURVE.to) {
    const t = (x - CURVE.from) / 60;
    const z = 0.59;
    const wd = Math.sqrt(1 - z * z);
    return SCRUB.drop - CURVE.rise * (1 - Math.exp(-z * t) * (Math.cos(wd * t) + (z / wd) * Math.sin(wd * t)));
  }
  return 0;
}

function envelopeY(x, loadX, rad) {
  let best = Infinity;
  for (let i = -12; i <= 12; i++) {
    const dx = (i / 12) * rad;
    const y = terrainY(x + dx, loadX);
    best = Math.min(best, y - Math.sqrt(Math.max(0, rad * rad - dx * dx)));
  }
  return best;
}

const trackAnchorX = () => W * (isMobile ? 0.5 : 0.44);
const trackLineY = () => H * (isMobile ? 0.43 : 0.44);
const lensCenterY = () => H * (isMobile ? 0.72 : 0.73);
const lensRadius = () => (isMobile ? Math.min(106, W * 0.31) : Math.min(134, H * 0.195, W * 0.13));
const worldXFor = (r) => lerp(WORLD.from, WORLD.to, norm(7.0, 12.35, r));

function trackActorState(wx) {
  const rad = WORLD.r;
  const cy = (envelopeY(wx - 12, wx, rad) + envelopeY(wx, wx, rad) + envelopeY(wx + 12, wx, rad)) / 3;
  const slope = (envelopeY(wx + 36, wx, rad) - envelopeY(wx - 36, wx, rad)) / 72;
  return {
    x: trackAnchorX(),
    y: trackLineY() + (cy - 4) * scaleN,
    r: rad * scaleN,
    ringR: rad * scaleN * 0.43,
    sep: 0.94,
    tilt: clamp(Math.atan(slope), -0.55, 0.55),
    slope,
  };
}

function drawTrackAndXrayBeam(wx, reveal, yShift, actorPos, lensX, lensY, lensR, xrayAlpha, now) {
  const base = trackLineY() + yShift;
  const ax = trackAnchorX();
  const toX = (x) => (x - wx) * scaleN + ax;
  const minX = wx - ax / scaleN - 20;
  const maxX = Math.min(wx + (W - ax) / scaleN + 20, minX + (W / scaleN + 40) * reveal);
  const vis = (a, b) => b > minX && a < maxX;

  ctx.save();

  // 1. Subtle vermilion optical projection cone connecting rolling koko -> top rim of suspended X-Ray aperture!
  if (xrayAlpha > 0.02) {
    ctx.save();
    // Clip out the circular X-Ray lens interior so the scan cone stops cleanly along the curved rim!
    ctx.beginPath();
    ctx.rect(0, 0, W, canvas.clientHeight);
    ctx.arc(lensX, lensY, lensR, 0, Math.PI * 2, true);
    ctx.clip('evenodd');

    const grad = ctx.createLinearGradient(actorPos.x, actorPos.y + actorPos.r * 0.5, lensX, lensY);
    grad.addColorStop(0, `rgba(255, 77, 28, ${(0.24 * xrayAlpha).toFixed(3)})`);
    grad.addColorStop(1, `rgba(255, 77, 28, ${(0.03 * xrayAlpha).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(actorPos.x - actorPos.r * 0.42, actorPos.y + actorPos.r * 0.5);
    ctx.lineTo(actorPos.x + actorPos.r * 0.42, actorPos.y + actorPos.r * 0.5);
    ctx.lineTo(lensX + lensR * 0.96, lensY);
    ctx.lineTo(lensX - lensR * 0.96, lensY);
    ctx.closePath();
    ctx.fill();

    // Crisp vertical vermilion optical laser spine linking orb to lens top rim
    ctx.strokeStyle = `rgba(255, 77, 28, ${(0.55 * xrayAlpha).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(actorPos.x, actorPos.y + actorPos.r);
    ctx.lineTo(lensX, lensY - lensR);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 2. Continuous Living Ink Track (curves dynamically under koko!)
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(22, 20, 17, 0.2)';
  ctx.lineWidth = 2 * scaleN;
  ctx.setLineDash([10 * scaleN, 10 * scaleN]);
  ctx.beginPath();
  if (vis(BRIDGE.a, BRIDGE.b)) {
    ctx.moveTo(toX(BRIDGE.a), base);
    ctx.lineTo(toX(BRIDGE.b), base);
  }
  if (vis(CURVE.from, CURVE.to)) {
    ctx.moveTo(toX(CURVE.from), base);
    ctx.lineTo(toX(CURVE.to), base);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Clean ink track line
  ctx.strokeStyle = PAPER_INK;
  ctx.lineWidth = Math.max(4.5, 6.5 * scaleN);
  ctx.beginPath();
  let started = false;
  for (let x = minX; x <= maxX; x += 4) {
    const py = base + terrainY(x, wx) * scaleN;
    if (!started) {
      ctx.moveTo(toX(x), py);
      started = true;
    } else {
      ctx.lineTo(toX(x), py);
    }
  }
  ctx.stroke();

  // 3. Crisp Vermilion Optical Rim around the Suspended X-Ray Aperture below the line
  if (xrayAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = xrayAlpha;
    ctx.translate(lensX, lensY);

    ctx.strokeStyle = VERMILION;
    ctx.lineWidth = isMobile ? 3.5 : 4.5;
    ctx.beginPath();
    ctx.arc(0, 0, lensR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(now * 0.0004);
    ctx.strokeStyle = 'rgba(255, 77, 28, 0.36)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    ctx.arc(0, 0, lensR + 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.strokeStyle = VERMILION;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * (lensR - 7), Math.sin(ang) * (lensR - 7));
      ctx.lineTo(Math.cos(ang) * (lensR + 6), Math.sin(ang) * (lensR + 6));
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================
// BOUNCY VOLUME-PRESERVING SQUASH-AND-STRETCH EYE ENGINE (`◉ ◉`)
// Every eye bounce squishes wide & dips slightly, then springs tall & hops!
// ============================================================
const gaze = { x: 0, y: 0, tx: 0, ty: 0 };
const ptr = { x: -1, y: -1 };
let ctaHover = false;
let holdFocus = 0;
let holdTarget = 0;

// Real damped harmonic spring for bouncy squash-and-stretch!
// squashPos > 0 => squashed wide & short (pressed down like a bouncy ball)
// squashPos < 0 => stretched tall & narrow (rebounding up!)
let squashPos = 0;
let squashVel = 0;
let nextIdleBounce = performance.now() + 2100;
let prevScrollSpeed = 0;
let prevSlope = 0;

let audioAmp = 0;
let lassoMorph = 0;
let lassoTarget = 0;
let silentMorph = 0;
let silentTarget = 0;

function triggerBounce(strength = 4.6) {
  if (!mqReduced.matches) squashVel += strength;
}

function drawActor(a, now, opts = {}) {
  const { bodyScale = 1, wordmarkMode = 0, spiralAngle = 0, allowModes = false } = opts;
  const breath = mqReduced.matches ? 0 : Math.sin(now / 1150) * 0.02;
  const lm = allowModes ? lassoMorph : 0;
  const sm = allowModes ? silentMorph : 0;

  // Compute juicy volume-preserving squash-and-stretch scale factors!
  // Pressed down (squash > 0) -> wider X, shorter Y, slight downward dip
  const totalSquash = clamp(squashPos + holdFocus * 0.24 - audioAmp * 0.14, -0.32, 0.42);
  const syBody = clamp(1 - totalSquash * 0.55, 0.72, 1.24);
  const sxBody = 1 / Math.sqrt(syBody);
  const hopY = totalSquash * Math.min(26, a.r * 0.22); // dips down on squish, hops up on stretch!

  // 1. 100% SOLID bouncy vermilion orb driven purely by geometric bodyScale (zero muddy brown!)
  const solidR = a.r * bodyScale;
  if (solidR > 1.5) {
    ctx.save();
    ctx.translate(a.x, a.y + (a.r < 280 ? hopY * 0.45 : 0));
    ctx.rotate(a.tilt);
    // Keep huge Hero/Closing full-screen circle full-coverage; give medium/small orbs full jelly bounce!
    const orbElastic = a.r < 280 ? 1 : 0;
    ctx.scale(lerp(1, sxBody, orbElastic), lerp(1, syBody, orbElastic));
    ctx.fillStyle = VERMILION;
    ctx.beginPath();
    ctx.arc(0, 0, solidR * (1 + audioAmp * 0.07), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Twin Bouncy All-Seeing Optical Eyes (`◉ ◉`) or Precision Viewfinder (`Lasso`)
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.tilt + spiralAngle);

  if (lm > 0.02 && bodyScale > 0.6) {
    const bw = a.r * (1.16 + 0.08 * Math.sin(now / 420));
    const bh = a.r * (0.78 + 0.05 * Math.cos(now / 520));
    const arm = Math.min(bw, bh) * 0.24;
    const hw = bw / 2;
    const hh = bh / 2;
    ctx.save();
    ctx.globalAlpha = lm;
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(3, a.r * 0.07);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-hw, -hh + arm); ctx.lineTo(-hw, -hh); ctx.lineTo(-hw + arm, -hh);
    ctx.moveTo(hw - arm, -hh); ctx.lineTo(hw, -hh); ctx.lineTo(hw, -hh + arm);
    ctx.moveTo(hw, hh - arm); ctx.lineTo(hw, hh); ctx.lineTo(hw - arm, hh);
    ctx.moveTo(-hw + arm, hh); ctx.lineTo(-hw, hh); ctx.lineTo(-hw, hh - arm);
    ctx.stroke();

    const scanY = Math.sin(now / 480) * (hh * 0.55);
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = Math.max(2, a.r * 0.028);
    ctx.beginPath();
    ctx.moveTo(-hw * 0.72, scanY);
    ctx.lineTo(hw * 0.72, scanY);
    ctx.stroke();
    ctx.restore();
  }

  const eyeAlpha = Math.max(0, 1 - lm * 1.45);
  if (eyeAlpha > 0.01) {
    ctx.globalAlpha = eyeAlpha;

    const compactRingR = Math.min(a.ringR, Math.max(4, a.r * 0.43));
    const rr = lerp(compactRingR, a.ringR, wordmarkMode);
    const strokeW = Math.max(2.2, rr * lerp(0.31, 0.34, wordmarkMode));
    // During a squish-bounce, the twin eyes playfully squeeze slightly closer together then spring apart!
    const halfDist = rr * a.sep * (1 - totalSquash * 0.12 * (1 - wordmarkMode * 0.75) + audioAmp * 0.1);

    const ringShiftWeight = 1 - wordmarkMode;
    const ringGx = gaze.x * rr * 0.16 * ringShiftWeight;
    const ringGy = gaze.y * rr * 0.14 * ringShiftWeight;

    const ringColor = mixRGB(INK_RGB, VERMILION_RGB, wordmarkMode);
    const pupilColor = mixRGB(INK_RGB, CREAM_RGB, wordmarkMode);

    // Volume-preserving bouncy squash on the eyes (replaces stiff flat blinking!)
    const eyeSquash = totalSquash * lerp(1, 0.52, wordmarkMode);
    const eyeSy = clamp((1 - eyeSquash * 0.78) * (1 - sm * 0.54), 0.34, 1.28);
    const eyeSx = 1 / Math.sqrt(Math.max(0.45, 1 - eyeSquash * 0.78));
    const eyeHopY = eyeSquash * rr * 0.28;

    for (const side of [-1, 1]) {
      // Slight staggered bounce phase between left & right eye for extra playful life!
      const sideWave = mqReduced.matches ? 0 : Math.sin(now / 950 + (side === -1 ? 0 : 0.7)) * 0.025 * (1 - wordmarkMode);
      const ex = side * halfDist + ringGx;
      const ey = ringGy + eyeHopY;
      const outerR = Math.max(2, rr * 0.72 * (1 + breath + sideWave + audioAmp * 0.08 * (side === -1 ? 1 : 0.85)));

      ctx.save();
      ctx.translate(ex, ey);

      // A. Outer bold bouncy geometric 'o' ring
      ctx.save();
      ctx.scale(eyeSx, eyeSy);
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (rr >= 10) {
        const innerSpace = Math.max(2, outerR - strokeW * 0.52);

        // B. Counter-rotating celestial/camera focus reticle (squashes inside the eye cleanly!)
        if (rr >= 22 && sm < 0.7) {
          const rotSpeed = 0.00045 + holdFocus * 0.0045 + audioAmp * 0.0025 + Math.abs(squashPos) * 0.004;
          const reticleR = innerSpace * lerp(0.84, 0.68, holdFocus);
          const retGx = gaze.x * innerSpace * 0.16;
          const retGy = gaze.y * innerSpace * 0.14;
          ctx.save();
          ctx.scale(eyeSx, eyeSy);
          ctx.translate(retGx, retGy);
          ctx.rotate(side * now * rotSpeed);
          ctx.globalAlpha = eyeAlpha * (1 - sm) * lerp(0.32, 0.75, holdFocus);
          ctx.strokeStyle = mixRGB([17, 16, 14], [247, 243, 234], wordmarkMode);
          ctx.lineWidth = Math.max(1.2, rr * 0.028);
          ctx.setLineDash([reticleR * 0.42, reticleR * 0.34]);
          ctx.beginPath();
          ctx.arc(0, 0, reticleR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        // C. Bouncy 3D-parallax All-Seeing Pupil (extra jelly rebound!)
        const maxTravel = innerSpace * 0.44;
        const px = gaze.x * maxTravel;
        const py = gaze.y * maxTravel * 0.88 + eyeSquash * innerSpace * 0.18;
        const dilate = (ctaHover ? 0.1 : 0) + holdFocus * 0.14 + audioAmp * 0.18 - sm * 0.1;
        const pupilR = clamp(innerSpace * (0.4 + dilate), 1.8, innerSpace * 0.64);

        ctx.save();
        ctx.translate(px, py);
        ctx.scale(eyeSx, eyeSy);
        ctx.fillStyle = pupilColor;
        ctx.beginPath();
        ctx.arc(0, 0, pupilR, 0, Math.PI * 2);
        ctx.fill();

        if (pupilR >= 5) {
          const glintR = pupilR * (0.28 + audioAmp * 0.12);
          ctx.fillStyle = VERMILION;
          ctx.beginPath();
          ctx.arc(-pupilR * 0.24, -pupilR * 0.24, Math.max(1.4, glintR), 0, Math.PI * 2);
          ctx.fill();

          if (pupilR >= 14) {
            ctx.strokeStyle = wordmarkMode > 0.5 ? 'rgba(255, 77, 28, 0.55)' : 'rgba(247, 243, 234, 0.48)';
            ctx.lineWidth = Math.max(1.2, pupilR * 0.08);
            ctx.beginPath();
            ctx.arc(0, 0, pupilR * lerp(0.48, 0.32, holdFocus), 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        ctx.restore();
      } else {
        const dotR = Math.max(1.2, outerR * 0.28);
        ctx.fillStyle = pupilColor;
        ctx.beginPath();
        ctx.arc(gaze.x * outerR * 0.25, gaze.y * outerR * 0.22, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  ctx.restore();
}

const REDUCED_STOPS = [0, 1.5, 3, 4.1, 5.2, 6, 7.35, 8.2, 9.4, 10.6, 11.7, 12.6];
const insideCircle = (a, px, py, scale = 1) => Math.hypot(px - a.x, py - a.y) < a.r * scale;
const blendActor = (a, b, t) => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  r: expLerp(Math.max(1, a.r), Math.max(1, b.r), t),
  ringR: expLerp(Math.max(1, a.ringR), Math.max(1, b.ringR), t),
  sep: lerp(a.sep, b.sep, t),
  tilt: lerp(a.tilt, b.tilt, t),
});

const PC_TABS_META = [
  { tag: 'Page 4 of 18', sub: 'Renewal & Billing Terms' },
  { tag: 'Line 42 · TS', sub: 'src/api/sync.ts' },
  { tag: 'Sheet 2 · XLSX', sub: '36-Month Cost Forecast' },
];
let curTabIdx = -1;
let lastMilestone = 0;

function setPcTab(idx) {
  if (idx === curTabIdx) return;
  curTabIdx = idx;
  pcTabs.forEach((t, i) => t.classList.toggle('is-active', i === idx));
  if (pcBarTag) pcBarTag.textContent = PC_TABS_META[idx].tag;
  if (pcBarSub) pcBarSub.textContent = PC_TABS_META[idx].sub;
  triggerBounce(3.2);
}

// Smooth pendulum lag for the suspended X-Ray lens underneath the rolling line!
let lensLagY = 0;

function render(scrollVal, now) {
  let r = Math.min(scrollVal, stageScrollMax) / H;
  if (mqReduced.matches) {
    r = REDUCED_STOPS.reduce((best, s) => (Math.abs(s - r) < Math.abs(best - r) ? s : best));
  }

  // Trigger subtle tactile bounce when landing on major narrative milestones!
  const milestone = r < 1.15 ? 0 : r < 2.5 ? 1 : r < 6.9 ? 2 : 3;
  if (milestone !== lastMilestone) {
    lastMilestone = milestone;
    triggerBounce(4.0);
  }

  const inStage = scrollVal < stageScrollMax + H;
  let theme = 'light';

  // Phase 1: Hero -> Fluid Bloom into `k [◉] k [◉]` -> Gravitational Spiral into PC
  const shrinkT = smooth(0.16, 0.88, r);
  const bloomT = smooth(0.72, 1.24, r);
  const exitSpiralT = smooth(1.9, 2.6, r);

  let bodyScale = 1 - smooth(0.58, 0.88, r) + smooth(2.14, 2.52, r);
  bodyScale = clamp(bodyScale, 0, 1);

  let wordmarkMode = smooth(0.62, 0.96, r) * (1 - smooth(2.04, 2.48, r));

  const MID_ORB = {
    x: WORD_K.x,
    y: WORD_K.y,
    r: WORD_K.r * 1.04,
    ringR: WORD_K.ringR * 0.44,
    sep: 0.92,
    tilt: 0,
  };

  let a = blendActor(HERO_A, MID_ORB, shrinkT);
  a.x = lerp(HERO_A.x, WORD_K.x, smooth(0.16, 0.82, r));
  if (bloomT > 0) a = blendActor(a, WORD_K, bloomT);

  const pcSlide = smooth(1.9, 2.75, r);
  const mobShiftRight = isMobile ? smooth(4.45, 4.85, r) * (1 - smooth(5.4, 5.75, r)) : 0;
  const maxMobShift = Math.max(0, PC_SIZE.w * pcScale - W + 24);
  const curPcX = pcX - mobShiftRight * maxMobShift;
  const curPcY = pcY + H * 1.15 * (1 - pcSlide);

  const ISLAND_POS = {
    x: curPcX + 356 * pcScale,
    y: curPcY + 616 * pcScale,
    r: 18 * pcScale,
    ringR: 7.5 * pcScale,
    sep: 0.9,
    tilt: 0,
  };

  let spiralAngle = 0;
  if (exitSpiralT > 0) {
    const merged = blendActor(WORD_K, ISLAND_POS, exitSpiralT);
    merged.y =
      lerp(WORD_K.y, pcY + 616 * pcScale, exitSpiralT * exitSpiralT) -
      H * 0.14 * Math.sin(Math.PI * exitSpiralT) * (1 - exitSpiralT);
    spiralAngle = Math.PI * (1 - Math.cos(Math.PI * exitSpiralT)) * 0.5 * (1 - smooth(0.75, 1, exitSpiralT));
    a = merged;
  }

  // Phase 3: Fused Rolling Ink Track + Suspended X-Ray Aperture Underneath!
  const paperExpand = smooth(6.4, 7.05, r);
  const wx = worldXFor(r);
  let xrayAlpha = 0;
  let trackPos = null;
  if (r > 6.4) {
    trackPos = trackActorState(wx);
    // Gentle terrain-bump bounce when crossing crests/valleys!
    const slopeDelta = Math.abs(trackPos.slope - prevSlope);
    if (slopeDelta > 0.14 && r > 7.1) triggerBounce(Math.min(3.5, slopeDelta * 6));
    prevSlope = trackPos.slope;

    a = blendActor(ISLAND_POS, trackPos, smooth(6.4, 7.1, r));
    bodyScale = 1;
    wordmarkMode = 0;
    spiralAngle = 0;
    xrayAlpha = smooth(6.95, 7.35, r);
  }

  const curLensR = lensRadius();
  const targetLensOffset = trackPos ? clamp((trackPos.y - trackLineY()) * 0.28, -22, 22) : 0;
  lensLagY += (targetLensOffset - lensLagY) * 0.12;
  const curLensX = trackAnchorX();
  let curLensY = lensCenterY() + lensLagY;

  if (inStage) {
    theme = r < 6.85 ? 'dark' : 'light';

    const kEnter = easeOut(0.86, 1.22, r);
    const kVisible = r > 0.85 && r < 2.25;
    wordEl.style.visibility = kVisible ? 'visible' : 'hidden';
    wordSpans.forEach((sp, idx) => {
      if (sp.classList.contains('o-slot')) return;
      const kExit = smooth(1.66 + idx * 0.04, 2.02 + idx * 0.04, r);
      const yIn = 54 * (1 - kEnter);
      const yOut = -H * 0.65 * kExit;
      sp.style.opacity = (kEnter * (1 - smooth(1.76 + idx * 0.03, 2.04 + idx * 0.03, r))).toFixed(3);
      sp.style.transform = `translateY(${(yIn + yOut).toFixed(1)}px)`;
    });

    showEl(
      wordNote,
      easeOut(1.12, 1.4, r) * (1 - smooth(1.66, 1.92, r)),
      `translateY(${(28 * (1 - easeOut(1.12, 1.4, r)) - H * 0.25 * smooth(1.66, 2.08, r)).toFixed(1)}px)`
    );

    pc.style.visibility = r < 7.1 ? 'visible' : 'hidden';
    pc.style.transform = `translate(${curPcX.toFixed(1)}px, ${curPcY.toFixed(1)}px) scale(${pcScale.toFixed(4)})`;

    const tabSlide = smooth(4.55, 4.92, r) + smooth(5.48, 5.85, r);
    docTrack.style.transform = `translateX(${(-tabSlide * 652).toFixed(1)}px)`;
    setPcTab(r < 4.72 ? 0 : r < 5.65 ? 1 : 2);

    const stops = [2.55, 3.45, 4.6, 5.55, 6.45];
    steps.forEach((st, idx) => {
      const enter = easeOut(stops[idx], stops[idx] + 0.22, r);
      const exit = smooth(stops[idx + 1] - 0.17, stops[idx + 1] + 0.01, r);
      showEl(st, enter * (1 - exit), `translateY(${(44 * (1 - enter) - 44 * exit).toFixed(1)}px)`);
    });

    saidWords.forEach((w, idx) => {
      w.style.opacity = lerp(0.3, 1, norm(0, 1, norm(3.62, 4.32, r) * (saidWords.length + 3) - idx)).toFixed(2);
    });

    const lassoProg = smooth(2.65, 3.25, r);
    if (lassoRect) {
      lassoRect.style.visibility = lassoProg > 0.01 ? 'visible' : 'hidden';
      lassoRect.style.strokeDasharray = `${lassoProg.toFixed(4)} 2`;
      lassoRect.style.strokeDashoffset = '0';
      lassoRect.style.fillOpacity = (lassoProg * 0.08).toFixed(3);
    }

    const islOpen = smooth(2.52, 2.86, r);
    island.style.visibility = r > 2.5 && r < 7.1 ? 'visible' : 'hidden';
    island.style.clipPath = `inset(0 ${(416 * (1 - islOpen)).toFixed(1)}px 0 0 round 32px)`;

    const islIdx = r < 3.45 ? 0 : r < 4.65 ? 1 : r < 5.55 ? 2 : 3;
    islEm.forEach((el, idx) => (el.style.opacity = idx === islIdx ? '1' : '0'));
    islStrong.forEach((el, idx) => (el.style.opacity = idx === islIdx ? '1' : '0'));
    micEl.style.opacity = islOpen.toFixed(2);
    micBars.forEach((bar, idx) => {
      const sy =
        islIdx === 0 || mqReduced.matches
          ? 0.25
          : 0.3 + 0.55 * Math.abs(Math.sin(now / 210 + idx * 1.3) * Math.sin(now / 530 + idx));
      bar.style.transform = `scaleY(${sy.toFixed(2)})`;
    });

    const eLead = smooth(3.35, 3.95, r);
    const eTrail = smooth(3.55, 4.15, r);
    for (const p of edgePaths) {
      p.style.visibility = eLead > 0.002 && eTrail < 0.998 ? 'visible' : 'hidden';
      p.style.strokeDasharray = `${Math.max(0.001, eLead - eTrail).toFixed(4)} 2`;
      p.style.strokeDashoffset = (-eTrail).toFixed(4);
    }

    [
      [3.95, 0],
      [4.75, 1],
      [5.6, 2],
    ].forEach(([startR, idx]) => {
      const t = easeOut(startR, startR + 0.34, r);
      const card = notes[idx];
      const origins = [
        { x: 726, y: 94 },
        { x: 738, y: 326 },
        { x: 86, y: 306 },
      ];
      const o = origins[idx];
      card.style.visibility = r < 7.1 && t > 0 ? 'visible' : 'hidden';
      card.style.opacity = t > 0 ? '1' : '0';
      card.style.transform =
        t === 0
          ? 'none'
          : `translate(${((356 - o.x) * (1 - t)).toFixed(1)}px, ${((616 - o.y) * (1 - t)).toFixed(1)}px) scale(${lerp(0.06, 1, t).toFixed(3)})`;
      card.style.transformOrigin = '0 0';
    });

    paperEl.style.visibility = paperExpand > 0 ? 'visible' : 'hidden';
    paperEl.style.opacity = norm(6.4, 6.52, r).toFixed(3);
    const nx = curPcX + N3_RECT.x * pcScale;
    const ny = curPcY + N3_RECT.y * pcScale;
    const inv = 1 - paperExpand;
    paperEl.style.clipPath = `inset(${(ny * inv).toFixed(1)}px ${((W - nx - N3_RECT.w * pcScale) * inv).toFixed(1)}px ${((H - ny - N3_RECT.h * pcScale) * inv).toFixed(1)}px ${(nx * inv).toFixed(1)}px round ${(10 * inv).toFixed(1)}px)`;

    // Fused Rolling Track + Suspended X-Ray Text Layers
    const showXray = r > 6.95;
    const placeX = (el, worldX, yPx, speed = 1) => {
      const sx = (worldX - wx) * scaleN * speed + trackAnchorX();
      el.style.visibility = showXray && sx < W + 120 && sx > -W ? 'visible' : 'hidden';
      el.style.transform = `translate(${sx.toFixed(1)}px, ${yPx.toFixed(1)}px)`;
    };

    placeX(
      xrayIntro,
      parseFloat(getComputedStyle(xrayIntro).getPropertyValue('--x')) || 0,
      H * 0.13 + 36 * (1 - easeOut(6.98, 7.22, r))
    );
    xrayIntro.style.opacity = easeOut(6.98, 7.22, r).toFixed(3);

    const xSpots = [1250, 2600, 3950, 5250];
    const qSpeed = isMobile ? 0.65 : 1;
    const qOff = isMobile ? (20 - trackAnchorX()) / (scaleN * qSpeed) : -240;

    const rawW = Math.min(W * 0.82, 480);
    const clearW = Math.min(W * 0.52, 236);

    xSpots.forEach((pos, idx) => {
      placeX(xrayQs[idx], pos + qOff, H * (isMobile ? 0.12 : 0.13), qSpeed);
      const symX = W * (isMobile ? 0.5 : 0.68) + (pos - wx) * scaleN * 0.45;
      xraySyms[idx].style.visibility = showXray && Math.abs(symX - W / 2) < W ? 'visible' : 'hidden';
      xraySyms[idx].style.transform = `translate(${symX.toFixed(1)}px, ${trackLineY().toFixed(1)}px) translate(-50%, -45%)`;

      const centerX = (pos - wx) * scaleN + trackAnchorX();
      const rawX = centerX - rawW * 0.5;
      const clearX = centerX - clearW * 0.5;
      const vis = showXray && centerX < W + rawW && centerX > -rawW ? 'visible' : 'hidden';
      xrayRawItems[idx].style.visibility = vis;
      xrayRawItems[idx].style.transform = `translate(${rawX.toFixed(1)}px, ${(curLensY - 48).toFixed(1)}px)`;
      xrayClearItems[idx].style.visibility = vis;
      xrayClearItems[idx].style.transform = `translate(${clearX.toFixed(1)}px, ${(curLensY - 48).toFixed(1)}px)`;
    });

    placeX(xrayLast, WORLD.to - (isMobile ? 120 : 160), H * (isMobile ? 0.15 : 0.16));
    xrayRawLayer.style.visibility = showXray ? 'visible' : 'hidden';
    xrayClearLayer.style.visibility = showXray && xrayAlpha > 0.04 ? 'visible' : 'hidden';
  }

  // Phase 4: Detach from stage -> #modes -> Bottom-Right Corner Watcher (#need) -> Closing Iris (#close)
  const stageBottom = stage.getBoundingClientRect().bottom;
  const stageExitY = Math.min(0, stageBottom - H);
  view.style.visibility = stageExitY <= -H ? 'hidden' : 'visible';
  view.style.transform = stageExitY < 0 ? `translateY(${stageExitY.toFixed(1)}px)` : '';

  const spotRect = modeSpot.getBoundingClientRect();
  const needTop = needEl.getBoundingClientRect().top;
  const closeTop = closeEl.getBoundingClientRect().top;
  let closeIris = 0;

  const inModesZone = stageExitY < -H * 0.25 && needTop > H * 0.62;
  if (!inModesZone && (lassoTarget > 0 || silentTarget > 0)) {
    lassoTarget = 0;
    silentTarget = 0;
    for (const b of modeButtons) b.setAttribute('aria-pressed', 'false');
  }

  if (stageExitY < 0) {
    bodyScale = 1;
    wordmarkMode = 0;
    spiralAngle = 0;
    xrayAlpha = Math.max(0, 1 - smooth(0, H * 0.4, -stageExitY));
    curLensY += stageExitY;

    const sr = spotRect.width * 0.5;
    const MODE_POS = { x: spotRect.left + sr, y: spotRect.top + sr, r: sr, ringR: sr * 0.42, sep: 0.98, tilt: 0 };
    a.y += stageExitY;
    a = blendActor(a, MODE_POS, smooth(0, H * 0.85, -stageExitY));

    const cr = isMobile ? 22 : 34;
    const CORNER_WATCHER = {
      x: W - cr - (isMobile ? 20 : 42),
      y: H - cr - (isMobile ? 22 : 38),
      r: cr,
      ringR: cr * 0.46,
      sep: 0.94,
      tilt: 0,
    };
    a = blendActor(a, CORNER_WATCHER, smooth(H * 0.95, H * 0.35, needTop));

    closeIris = mqReduced.matches ? +(closeTop < H * 0.5) : smooth(H * 0.5, -H * 0.7, closeTop);
    a = blendActor(a, { ...HERO_A }, closeIris);
  }

  // Sync live circular X-Ray clip-path strictly to the suspended lens under the rolling line!
  if (xrayAlpha > 0.02 && stageExitY > -H) {
    const clipY = curLensY - stageExitY;
    xrayClearLayer.style.clipPath = `circle(${(curLensR * xrayAlpha).toFixed(1)}px at ${curLensX.toFixed(1)}px ${clipY.toFixed(1)}px)`;
  } else {
    xrayClearLayer.style.clipPath = 'circle(0px at 50% 50%)';
  }

  ctx.clearRect(0, 0, W, canvas.clientHeight);
  if (r > 6.95 && stageExitY > -H) {
    drawTrackAndXrayBeam(wx, smooth(6.95, 7.5, r), stageExitY, a, curLensX, curLensY, curLensR * xrayAlpha, xrayAlpha, now);
  }
  drawActor(a, now, { bodyScale, wordmarkMode, spiralAngle, allowModes: inModesZone });

  const showHero = stageExitY === 0 && r < 0.78;
  hero.style.visibility = showHero ? 'visible' : 'hidden';
  if (showHero) {
    const s = a.r / HERO_A.r;
    hero.style.opacity = (1 - smooth(0.38, 0.72, r)).toFixed(3);
    hero.style.transform = `translate(${(a.x - HERO_A.x * s).toFixed(1)}px, ${(a.y - HERO_A.y * s).toFixed(1)}px) scale(${s.toFixed(4)})`;
  }

  closeIn.style.visibility = closeIris > 0.3 ? 'visible' : 'hidden';
  if (closeIris > 0.3) {
    closeIn.style.clipPath = `circle(${a.r.toFixed(1)}px at ${a.x.toFixed(1)}px ${a.y.toFixed(1)}px)`;
  }

  navEl.classList.toggle('solid', stageExitY < 0 && closeIris < 0.3);
  markEl.dataset.on = theme === 'dark' && (bodyScale < 0.35 || !insideCircle(a, 90, 40, bodyScale)) ? 'dark' : 'light';
  navLinksEl.dataset.on = theme === 'dark' && (bodyScale < 0.35 || !insideCircle(a, W - 160, 40, bodyScale)) ? 'dark' : 'light';

  // Choreographed All-Seeing Gaze
  const inNeedZone = needTop < H * 0.5 && closeTop > H * 0.55;
  if (ctaHover && showHero) {
    const cr = heroCta.getBoundingClientRect();
    const dx = cr.left + cr.width * 0.5 - a.x;
    const dy = cr.top + cr.height * 0.5 - a.y;
    const d = Math.hypot(dx, dy) || 1;
    gaze.tx = (dx / d) * 0.9;
    gaze.ty = (dy / d) * 0.9;
  } else if (inStage && r >= 3.3 && r < 4.55) {
    gaze.tx = Math.sin((r - 3.3) * 14) * 0.82;
    gaze.ty = -0.35 + ((r - 3.3) % 0.4) * 0.6;
  } else if (inStage && r >= 4.55 && r < 6.4) {
    gaze.tx = r < 5.5 ? 0.85 : -0.65;
    gaze.ty = -0.45;
  } else if (inNeedZone) {
    let focusY = H * 0.45;
    let bestDist = Infinity;
    for (const row of factRows) {
      const rr = row.getBoundingClientRect();
      const mid = rr.top + rr.height * 0.5;
      const dist = Math.abs(mid - H * 0.46);
      if (dist < bestDist) {
        bestDist = dist;
        focusY = mid;
      }
    }
    const dx = W * 0.35 - a.x;
    const dy = focusY - a.y;
    const d = Math.hypot(dx, dy) || 1;
    gaze.tx = (dx / d) * 0.9;
    gaze.ty = (dy / d) * 0.9;
  } else if (xrayAlpha > 0.2) {
    // While rolling over the line, eyes glance down-forward right into the X-Ray aperture below!
    gaze.tx = 0.28 + Math.sin(now / 800) * 0.16;
    gaze.ty = 0.78;
  } else if (ptr.x >= 0) {
    const dx = ptr.x - a.x;
    const dy = ptr.y - a.y;
    const dist = Math.hypot(dx, dy) || 1;
    const mag = Math.min(1, dist / (W * 0.3));
    gaze.tx = (dx / dist) * mag;
    gaze.ty = (dy / dist) * mag;
  } else if (!mqReduced.matches) {
    gaze.tx = Math.sin(now / 1900) * 0.42;
    gaze.ty = Math.cos(now / 2600) * 0.24;
  } else {
    gaze.tx = 0;
    gaze.ty = 0;
  }
}

// ============================================================
// INTERACTIVE MODES & REAL WEB AUDIO ANALYSER CADENCE (#modes)
// ============================================================
const modeButtons = $$('[data-mode]');
let audioCtx = null;
let analyser = null;
let activeTimer = 0;
const fftBuf = new Float32Array(256);

const VOICE_PROFILES = {
  kore: [240, 290, 265, 310, 250, 280],
  puck: [340, 410, 380, 460, 420, 490],
  charon: [155, 175, 162, 188, 150, 168],
};

function stopVoiceCadence() {
  clearTimeout(activeTimer);
  lassoTarget = 0;
  silentTarget = 0;
}

function playModePreview(mode, btn) {
  stopVoiceCadence();
  triggerBounce(5.4);
  if (mode === 'silent') {
    silentTarget = 1;
    activeTimer = setTimeout(() => {
      silentTarget = 0;
      btn.setAttribute('aria-pressed', 'false');
    }, 3000);
    return;
  }
  if (mode === 'lasso') {
    lassoTarget = 1;
    activeTimer = setTimeout(() => {
      lassoTarget = 0;
      btn.setAttribute('aria-pressed', 'false');
    }, 3600);
    return;
  }

  const notesSeq = VOICE_PROFILES[mode] || VOICE_PROFILES.kore;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (!analyser) {
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(audioCtx.destination);
    }
    audioCtx.resume();
    const t0 = audioCtx.currentTime;
    notesSeq.forEach((freq, idx) => {
      const start = t0 + idx * 0.24;
      const osc = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 1.5, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.21);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(analyser);
      osc.start(start);
      osc2.start(start);
      osc.stop(start + 0.22);
      osc2.stop(start + 0.22);
    });
    activeTimer = setTimeout(() => btn.setAttribute('aria-pressed', 'false'), notesSeq.length * 240 + 200);
  } catch {
    activeTimer = setTimeout(() => btn.setAttribute('aria-pressed', 'false'), 1600);
  }
}

for (const btn of modeButtons) {
  btn.setAttribute('aria-pressed', 'false');
  btn.addEventListener('click', () => {
    const wasOn = btn.getAttribute('aria-pressed') === 'true';
    for (const b of modeButtons) b.setAttribute('aria-pressed', 'false');
    stopVoiceCadence();
    if (wasOn) return;
    btn.setAttribute('aria-pressed', 'true');
    playModePreview(btn.dataset.mode, btn);
  });
}

function sampleAudioRMS() {
  if (!analyser || !audioCtx || audioCtx.state !== 'running') return 0;
  analyser.getFloatTimeDomainData(fftBuf);
  let sum = 0;
  for (let i = 0; i < fftBuf.length; i++) sum += fftBuf[i] * fftBuf[i];
  return clamp(Math.sqrt(sum / fftBuf.length) * 6.5);
}

heroCta?.addEventListener('pointerenter', () => {
  ctaHover = true;
  triggerBounce(3.6);
});
heroCta?.addEventListener('pointerleave', () => (ctaHover = false));

addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'mouse') {
      ptr.x = e.clientX;
      ptr.y = e.clientY;
    }
  },
  { passive: true }
);
document.documentElement.addEventListener('pointerleave', () => {
  ptr.x = -1;
});
addEventListener('pointerdown', (e) => {
  if (e.target.closest('a, button')) return;
  if (!mqReduced.matches) {
    holdTarget = 1;
    triggerBounce(6.5);
  }
});
const releaseHold = () => {
  if (holdTarget > 0) triggerBounce(-4.2);
  holdTarget = 0;
};
addEventListener('pointerup', releaseHold);
addEventListener('pointercancel', releaseHold);

$('#dl-final')?.addEventListener('click', () => {
  triggerBounce(5.5);
  const note = $('#dl-note');
  if (note) {
    note.textContent =
      'Downloading koko-windows-x64.zip (Windows 10 & 11 · 64-bit) — extract all files and run koko.exe.';
  }
  const a = document.createElement('a');
  a.href = './koko-windows-x64.zip';
  a.download = 'koko-windows-x64.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
});

let smoothScroll = Math.max(0, -stage.getBoundingClientRect().top);
let lastNow = performance.now();

function tick(now) {
  const dt = Math.min(64, now - lastNow);
  lastNow = now;
  const sec = dt / 1000;

  const rawScroll = Math.max(0, -stage.getBoundingClientRect().top);
  const dScroll = rawScroll - smoothScroll;
  smoothScroll =
    mqReduced.matches || Math.abs(dScroll) > H * 2.5 || Math.abs(dScroll) < 0.05
      ? rawScroll
      : smoothScroll + dScroll * (1 - Math.exp(-dt / 90));

  const scrollSpeed = Math.abs(dScroll) / Math.max(8, dt);
  // Landing squish when fast scrolling decelerates cleanly!
  if (prevScrollSpeed > 1.8 && scrollSpeed < 0.45) {
    triggerBounce(Math.min(4.2, prevScrollSpeed * 1.1));
  }
  prevScrollSpeed = scrollSpeed;

  const kGaze = 1 - Math.exp(-dt / 105);
  if (!mqReduced.matches) {
    gaze.x += (gaze.tx - gaze.x) * kGaze;
    gaze.y += (gaze.ty - gaze.y) * kGaze;

    // Playful periodic idle squish-bounce every 2.6s - 4.8s (replaces stiff blink!)
    if (now > nextIdleBounce) {
      nextIdleBounce = now + 2600 + Math.random() * 2200;
      triggerBounce(5.0);
    }

    // Damped spring harmonic oscillator for juicy squash-and-stretch elasticity
    // stiffness = 210, damping = 11.5 -> lively 2-3 bounce jelly settle!
    squashVel += (-210 * squashPos - 11.5 * squashVel) * sec;
    squashPos += squashVel * sec;

    holdFocus += (holdTarget - holdFocus) * (1 - Math.exp(-dt / 95));
    const rms = sampleAudioRMS();
    if (rms > audioAmp + 0.18) triggerBounce(rms * 3.2);
    audioAmp += (rms - audioAmp) * (1 - Math.exp(-dt / 45));
    lassoMorph += (lassoTarget - lassoMorph) * (1 - Math.exp(-dt / 120));
    silentMorph += (silentTarget - silentMorph) * (1 - Math.exp(-dt / 120));
  } else {
    gaze.x = gaze.y = squashPos = squashVel = holdFocus = audioAmp = 0;
    lassoMorph = lassoTarget;
    silentMorph = silentTarget;
  }

  render(smoothScroll, now);
  requestAnimationFrame(tick);
}

// Boot immediately and re-measure once webfonts finish loading
measure();
document.documentElement.classList.add('ready');
let lastDim = [W, H];
new ResizeObserver(() => {
  if (document.documentElement.clientWidth === lastDim[0] && Math.abs(view.clientHeight - lastDim[1]) < 2) return;
  measure();
  lastDim = [W, H];
}).observe(view);
requestAnimationFrame(tick);

document.fonts?.ready?.then(() => {
  measure();
});
