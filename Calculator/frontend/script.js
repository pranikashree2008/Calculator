/* ═══════════════════════════════
   PARTICLE CANVAS (Splash)
═══════════════════════════════ */
const canvas = document.getElementById('particleCanvas');
const ctx    = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const colors = ['#6c63ff','#00d4aa','#a855f7','#f472b6','#38bdf8'];
for (let i = 0; i < 60; i++) {
  particles.push({
    x:     Math.random() * canvas.width,
    y:     Math.random() * canvas.height,
    r:     Math.random() * 1.8 + 0.3,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx:    (Math.random() - 0.5) * 0.4,
    vy:    (Math.random() - 0.5) * 0.4,
    alpha: Math.random() * 0.6 + 0.2,
  });
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.alpha;
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(animateParticles);
}
animateParticles();

/* ═══════════════════════════════
   SPLASH → APP TRANSITION
═══════════════════════════════ */
const splash = document.getElementById('splash');
const app    = document.getElementById('app');

function launchApp() {
  splash.classList.add('exit');
  setTimeout(() => {
    app.classList.add('visible');
    splash.style.display = 'none';
  }, 680);
}

setTimeout(launchApp, 3200);
splash.addEventListener('click', launchApp);
splash.addEventListener('touchend', launchApp, { passive: true });

/* ═══════════════════════════════
   RIPPLE EFFECT
═══════════════════════════════ */
function ripp(btn, e) {
  const r   = btn.getBoundingClientRect();
  const src = e.touches ? e.touches[0] : e;
  btn.style.setProperty('--rx', ((src.clientX - r.left) / r.width  * 100) + '%');
  btn.style.setProperty('--ry', ((src.clientY - r.top)  / r.height * 100) + '%');
}

/* ═══════════════════════════════
   SCIENTIFIC PANEL TOGGLE
═══════════════════════════════ */
const stdPad    = document.getElementById('stdPad');
const sciPad    = document.getElementById('sciPad');
const arrowIcon = document.getElementById('arrowIcon');
const arrowLabel= document.getElementById('arrowLabel');
let sciOpen     = false;

function toggleSci() {
  sciOpen = !sciOpen;
  if (sciOpen) {
    stdPad.classList.add('hidden');
    sciPad.classList.add('visible');
    arrowIcon.classList.add('rotated');
    arrowLabel.textContent = 'Close';
  } else {
    stdPad.classList.remove('hidden');
    sciPad.classList.remove('visible');
    arrowIcon.classList.remove('rotated');
    arrowLabel.textContent = 'Scientific';
  }
}

/* ═══════════════════════════════
   CALCULATOR STATE
═══════════════════════════════ */
let currentInput = '';
let operator     = '';
let prevInput    = '';
let resultShown  = false;
let degMode      = true;
let pendingSci   = null; // fn name waiting for number input

const numDisp       = document.getElementById('numDisp');
const exprEl        = document.getElementById('expr');
const typingPreview = document.getElementById('typingPreview');

/* ── Display helpers ── */
function updateDisplay(val) {
  numDisp.textContent = val || '0';
  numDisp.classList.remove('pop', 'sci-result');
  void numDisp.offsetWidth; // force reflow for animation
  numDisp.classList.add('pop');
}

function flashResult() {
  numDisp.style.color = '#00d4aa';
  setTimeout(() => numDisp.style.color = '', 300);
}

function updateExpr(val)    { exprEl.textContent        = val; }
function updatePreview(val) { typingPreview.textContent  = val; }

/* ═══════════════════════════════
   INPUT FUNCTIONS
═══════════════════════════════ */
function appendNum(n) {
  if (resultShown) {
    currentInput = '';
    resultShown  = false;
    updateExpr('');
    updatePreview('');
  }
  if (currentInput.length >= 14) return;
  currentInput += n;

  if (pendingSci) {
    // Live preview: tan(4)
    updatePreview(pendingSci + '(' + currentInput + ')');
    numDisp.textContent = currentInput;
    numDisp.classList.remove('pop');
    void numDisp.offsetWidth;
    numDisp.classList.add('pop');
  } else {
    updatePreview('');
    updateDisplay(currentInput);
  }
}

function appendDot() {
  if (currentInput.includes('.')) return;
  if (!currentInput) currentInput = '0';
  currentInput += '.';
  if (pendingSci) {
    updatePreview(pendingSci + '(' + currentInput + ')');
    numDisp.textContent = currentInput;
  } else {
    updateDisplay(currentInput);
  }
}

const opSym = { '/':'÷', '*':'×', '-':'−', '+':'+' };

function setOp(op) {
  pendingSci = null;
  updatePreview('');
  if (currentInput === '' && prevInput === '') return;
  if (currentInput !== '' && prevInput !== '') calculate(true);
  prevInput = currentInput || prevInput;
  operator  = op;
  currentInput = '';
  updateExpr(prevInput + ' ' + opSym[op]);
}

function calculate(chained = false) {
  // If sci fn is pending with a typed number, compute it
  if (pendingSci && currentInput !== '') {
    _computeSci(pendingSci);
    pendingSci = null;
    return;
  }
  if (!operator || prevInput === '' || currentInput === '') return;

  const a = parseFloat(prevInput);
  const b = parseFloat(currentInput);
  let res;
  switch (operator) {
    case '+': res = a + b; break;
    case '-': res = a - b; break;
    case '*': res = a * b; break;
    case '/': res = b !== 0 ? a / b : 'ERR:DIV/0'; break;
  }

  if (!chained) updateExpr(prevInput + ' ' + opSym[operator] + ' ' + currentInput + ' =');
  const out = typeof res === 'number' ? parseFloat(res.toFixed(10)).toString() : res;
  updateDisplay(out);
  updatePreview('');
  if (!chained) flashResult();
  currentInput = out;
  prevInput    = '';
  operator     = '';
  resultShown  = !chained;
}

function clearAll() {
  currentInput = '';
  prevInput    = '';
  operator     = '';
  resultShown  = false;
  pendingSci   = null;
  updateDisplay('0');
  updateExpr('');
  updatePreview('');
}

function toggleSign() {
  if (!currentInput || currentInput === '0') return;
  currentInput = currentInput.startsWith('-') ? currentInput.slice(1) : '-' + currentInput;
  updateDisplay(currentInput);
  if (pendingSci) updatePreview(pendingSci + '(' + currentInput + ')');
}

function percent() {
  if (!currentInput) return;
  currentInput = (parseFloat(currentInput) / 100).toString();
  updateDisplay(currentInput);
}

/* ═══════════════════════════════
   SCIENTIFIC FUNCTIONS
═══════════════════════════════ */
function toRad(d) { return d * Math.PI / 180; }
function toDeg(r) { return r * 180 / Math.PI; }

function sciFunc(fn) {
  // No number typed yet → set pending, show "fn(" as live preview
  if (currentInput === '') {
    pendingSci = fn;
    updatePreview(fn + '(');
    numDisp.textContent = '';
    resultShown = false;
    return;
  }
  // Number already typed → compute immediately
  pendingSci = null;
  _computeSci(fn);
}

function _computeSci(fn) {
  const val = parseFloat(currentInput);
  if (isNaN(val)) return;

  let res, label;
  switch (fn) {
    case 'sin':   res = Math.sin(degMode ? toRad(val) : val);             label = `sin(${val})`;   break;
    case 'cos':   res = Math.cos(degMode ? toRad(val) : val);             label = `cos(${val})`;   break;
    case 'tan':   res = Math.tan(degMode ? toRad(val) : val);             label = `tan(${val})`;   break;
    case 'asin':  res = degMode ? toDeg(Math.asin(val)) : Math.asin(val); label = `sin⁻¹(${val})`; break;
    case 'acos':  res = degMode ? toDeg(Math.acos(val)) : Math.acos(val); label = `cos⁻¹(${val})`; break;
    case 'atan':  res = degMode ? toDeg(Math.atan(val)) : Math.atan(val); label = `tan⁻¹(${val})`; break;
    case 'log':   res = val > 0  ? Math.log10(val) : 'ERR';              label = `log(${val})`;   break;
    case 'ln':    res = val > 0  ? Math.log(val)   : 'ERR';              label = `ln(${val})`;    break;
    case 'sqrt':  res = val >= 0 ? Math.sqrt(val)  : 'ERR';              label = `√(${val})`;     break;
    case 'cbrt':  res = Math.cbrt(val);                                   label = `∛(${val})`;     break;
    case 'sq':    res = val * val;                                        label = `(${val})²`;     break;
    case 'cube':  res = val * val * val;                                  label = `(${val})³`;     break;
    case 'inv':   res = val !== 0 ? 1 / val : 'ERR';                     label = `1/${val}`;      break;
    case 'abs':   res = Math.abs(val);                                    label = `|${val}|`;      break;
    case 'fact':
      if (val < 0 || val !== Math.floor(val)) { res = 'ERR'; }
      else { let f = 1; for (let i = 2; i <= val; i++) f *= i; res = f; }
      label = `${val}!`; break;
    case 'exp10': res = Math.pow(10, val); label = `10^(${val})`; break;
    case 'exp':   res = Math.exp(val);     label = `e^(${val})`;  break;
  }

  const out = typeof res === 'number' ? parseFloat(res.toFixed(10)).toString() : res;
  updateExpr(label + ' =');
  updatePreview('');
  updateDisplay(out);
  numDisp.classList.add('sci-result');
  flashResult();
  currentInput = out;
  resultShown  = true;
}

function insertConst(c) {
  if (resultShown) { currentInput = ''; resultShown = false; }
  const val = c === 'pi' ? Math.PI.toString() : Math.E.toString();
  currentInput = val;
  updateDisplay(val);
  updateExpr(c === 'pi' ? 'π' : 'e');
}

function toggleDeg() {
  degMode = !degMode;
  const b = document.getElementById('degBtn');
  b.textContent = degMode ? 'DEG' : 'RAD';
  b.style.color = degMode ? '' : '#00d4aa';
}

/* ═══════════════════════════════
   KEYBOARD SUPPORT
═══════════════════════════════ */
document.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9') appendNum(e.key);
  else if (e.key === '.')                     appendDot();
  else if (e.key === '+')                     setOp('+');
  else if (e.key === '-')                     setOp('-');
  else if (e.key === '*')                     setOp('*');
  else if (e.key === '/') { e.preventDefault(); setOp('/'); }
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Backspace') {
    currentInput = currentInput.slice(0, -1);
    updateDisplay(currentInput || '0');
  }
  else if (e.key === 'Escape') clearAll();
});