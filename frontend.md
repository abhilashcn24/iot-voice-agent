<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Incident Report</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Fraunces:opsz,wght@9..144,300;9..144,600&display=swap" rel="stylesheet" />
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0e0f11;
    --surface: #16181c;
    --surface-2: #1e2126;
    --border: rgba(255,255,255,0.07);
    --border-hover: rgba(255,255,255,0.14);
    --text: #f0ede8;
    --muted: #6b7280;
    --accent: #e8d5b0;

    --sev1: #4ade80;
    --sev1-bg: rgba(74,222,128,0.08);
    --sev1-border: rgba(74,222,128,0.25);
    --sev2: #facc15;
    --sev2-bg: rgba(250,204,21,0.08);
    --sev2-border: rgba(250,204,21,0.25);
    --sev3: #fb923c;
    --sev3-bg: rgba(251,146,60,0.08);
    --sev3-border: rgba(251,146,60,0.25);
    --sev4: #f87171;
    --sev4-bg: rgba(248,113,113,0.08);
    --sev4-border: rgba(248,113,113,0.25);
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'DM Mono', monospace;
    min-height: 100vh;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: 3rem 1.5rem 4rem;
  }

  .page {
    width: 100%;
    max-width: 520px;
    animation: fadeUp 0.5s ease both;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* Header */
  .header { margin-bottom: 2.5rem; }
  .header-tag {
    font-size: 10px;
    letter-spacing: 0.18em;
    color: var(--muted);
    text-transform: uppercase;
    margin-bottom: 6px;
  }
  .header h1 {
    font-family: 'Fraunces', serif;
    font-size: 36px;
    font-weight: 300;
    color: var(--text);
    line-height: 1.1;
    letter-spacing: -0.01em;
  }
  .header h1 em {
    font-style: italic;
    color: var(--accent);
  }
  .header-line {
    margin-top: 14px;
    height: 1px;
    background: linear-gradient(90deg, var(--border-hover), transparent);
  }

  /* Cards */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1.5rem;
    margin-bottom: 1rem;
    transition: border-color 0.2s;
  }
  .card:hover { border-color: var(--border-hover); }

  .card-label {
    font-size: 10px;
    letter-spacing: 0.16em;
    color: var(--muted);
    text-transform: uppercase;
    margin-bottom: 1.1rem;
  }

  /* Severity */
  .sev-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }

  .sev-btn {
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 12px 6px 10px;
    cursor: pointer;
    text-align: center;
    transition: all 0.18s;
    font-family: 'DM Mono', monospace;
  }
  .sev-btn:hover { border-color: var(--border-hover); background: #23262d; }

  .sev-num {
    display: block;
    font-size: 20px;
    font-weight: 500;
    margin-bottom: 3px;
  }
  .sev-lbl {
    display: block;
    font-size: 9px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .sev-btn[data-s="1"] .sev-num { color: var(--sev1); }
  .sev-btn[data-s="2"] .sev-num { color: var(--sev2); }
  .sev-btn[data-s="3"] .sev-num { color: var(--sev3); }
  .sev-btn[data-s="4"] .sev-num { color: var(--sev4); }

  .sev-btn.active[data-s="1"] { background: var(--sev1-bg); border-color: var(--sev1-border); }
  .sev-btn.active[data-s="2"] { background: var(--sev2-bg); border-color: var(--sev2-border); }
  .sev-btn.active[data-s="3"] { background: var(--sev3-bg); border-color: var(--sev3-border); }
  .sev-btn.active[data-s="4"] { background: var(--sev4-bg); border-color: var(--sev4-border); }
  .sev-btn.active .sev-lbl { color: var(--text); }

  .sev-bar {
    height: 2px;
    border-radius: 2px;
    margin-top: 14px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .sev-fill {
    height: 100%;
    width: 0%;
    border-radius: 2px;
    transition: all 0.3s ease;
  }

  /* Fields */
  .field { margin-bottom: 1.1rem; }
  .field:last-child { margin-bottom: 0; }

  .field label {
    display: block;
    font-size: 11px;
    color: var(--muted);
    letter-spacing: 0.08em;
    margin-bottom: 7px;
  }

  .field input, .field textarea {
    width: 100%;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: 8px;
    color: var(--text);
    font-family: 'DM Mono', monospace;
    font-size: 14px;
    padding: 11px 14px;
    outline: none;
    transition: border-color 0.18s, box-shadow 0.18s;
    -webkit-appearance: none;
  }
  .field input::placeholder, .field textarea::placeholder { color: var(--muted); }
  .field input:focus, .field textarea:focus {
    border-color: var(--border-hover);
    box-shadow: 0 0 0 3px rgba(255,255,255,0.04);
  }

  /* Remove number input arrows */
  input[type=number]::-webkit-inner-spin-button,
  input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
  input[type=number] { -moz-appearance: textfield; }

  .coord-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

  .coord-preview {
    margin-top: 10px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 10px 14px;
    font-size: 12px;
    color: var(--muted);
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 42px;
  }
  .coord-preview .dot {
    width: 7px; height: 7px;
    border-radius: 50%;
    background: var(--sev4);
    flex-shrink: 0;
    box-shadow: 0 0 6px var(--sev4);
  }
  .coord-preview.has-val { color: var(--text); }

  /* Submit */
  .submit-btn {
    width: 100%;
    padding: 14px;
    margin-top: 0.5rem;
    background: var(--accent);
    color: #0e0f11;
    border: none;
    border-radius: 10px;
    font-family: 'DM Mono', monospace;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    transition: opacity 0.15s, transform 0.15s;
  }
  .submit-btn:hover { opacity: 0.88; }
  .submit-btn:active { transform: scale(0.98); }

  .reset-btn {
    display: block;
    width: 100%;
    text-align: center;
    margin-top: 12px;
    font-size: 11px;
    color: var(--muted);
    background: none;
    border: none;
    font-family: 'DM Mono', monospace;
    letter-spacing: 0.08em;
    cursor: pointer;
    padding: 6px;
    transition: color 0.15s;
  }
  .reset-btn:hover { color: var(--text); }

  /* Success */
  .success {
    display: none;
    background: var(--surface);
    border: 1px solid rgba(74,222,128,0.2);
    border-radius: 12px;
    padding: 2.5rem 1.5rem;
    text-align: center;
    animation: fadeUp 0.4s ease both;
  }
  .success-icon {
    width: 48px; height: 48px;
    border-radius: 50%;
    background: rgba(74,222,128,0.1);
    border: 1px solid rgba(74,222,128,0.25);
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 1.2rem;
    font-size: 20px;
  }
  .success h2 {
    font-family: 'Fraunces', serif;
    font-weight: 300;
    font-size: 24px;
    color: var(--text);
    margin-bottom: 6px;
  }
  .success p { font-size: 12px; color: var(--muted); margin-bottom: 1.5rem; }
  .success-ref {
    display: inline-block;
    font-size: 11px;
    letter-spacing: 0.12em;
    color: var(--sev1);
    background: rgba(74,222,128,0.08);
    border: 1px solid rgba(74,222,128,0.2);
    border-radius: 6px;
    padding: 6px 14px;
    margin-bottom: 1.5rem;
  }

  /* Validation error */
  .err { border-color: var(--sev4) !important; }
  .err-msg { font-size: 10px; color: var(--sev4); margin-top: 5px; letter-spacing: 0.06em; }
</style>
</head>
<body>
<main class="page">

  <div id="form-wrap">
    <div class="header">
      <p class="header-tag">Field Operations</p>
      <h1>Incident <em>Report</em></h1>
      <div class="header-line"></div>
    </div>

    <!-- Severity -->
    <div class="card">
      <p class="card-label">Severity level</p>
      <div class="sev-grid">
        <button class="sev-btn" data-s="1" onclick="setSev(1)">
          <span class="sev-num">1</span>
          <span class="sev-lbl">Low</span>
        </button>
        <button class="sev-btn" data-s="2" onclick="setSev(2)">
          <span class="sev-num">2</span>
          <span class="sev-lbl">Moderate</span>
        </button>
        <button class="sev-btn" data-s="3" onclick="setSev(3)">
          <span class="sev-num">3</span>
          <span class="sev-lbl">High</span>
        </button>
        <button class="sev-btn" data-s="4" onclick="setSev(4)">
          <span class="sev-num">4</span>
          <span class="sev-lbl">Critical</span>
        </button>
      </div>
      <div class="sev-bar"><div class="sev-fill" id="sev-fill"></div></div>
      <div id="sev-err" class="err-msg" style="display:none">Please select a severity level</div>
    </div>

    <!-- Coordinates -->
    <div class="card">
      <p class="card-label">Location coordinates</p>
      <div class="coord-row">
        <div class="field">
          <label>Latitude</label>
          <input type="number" id="lat" placeholder="e.g. 12.9716" step="0.0001" min="-90" max="90" oninput="updateCoord()" />
          <div class="err-msg" id="lat-err" style="display:none">Required</div>
        </div>
        <div class="field">
          <label>Longitude</label>
          <input type="number" id="lng" placeholder="e.g. 77.5946" step="0.0001" min="-180" max="180" oninput="updateCoord()" />
          <div class="err-msg" id="lng-err" style="display:none">Required</div>
        </div>
      </div>
      <div class="coord-preview" id="coord-preview">
        <span style="color:var(--muted)">Enter coordinates to preview</span>
      </div>
    </div>

    <!-- Vehicle -->
    <div class="card">
      <p class="card-label">Vehicle details</p>
      <div class="field">
        <label>Vehicle number</label>
        <input type="text" id="vehicle" placeholder="e.g. KA-01-AB-1234" maxlength="20"
          oninput="this.value=this.value.toUpperCase()" style="letter-spacing:0.08em;" />
        <div class="err-msg" id="veh-err" style="display:none">Vehicle number is required</div>
      </div>
      <div class="field">
        <label>Description <span style="color:var(--muted)">(optional)</span></label>
        <input type="text" id="desc" placeholder="Brief incident description" />
      </div>
    </div>

    <button class="submit-btn" onclick="submit()">→ Submit report</button>
    <button class="reset-btn" onclick="reset()">Clear all fields</button>
  </div>

  <!-- Success -->
  <div class="success" id="success">
    <div class="success-icon">✓</div>
    <h2>Report logged</h2>
    <p>Incident has been submitted successfully.</p>
    <div class="success-ref" id="ref-id"></div>
    <button class="submit-btn" onclick="reset()">New report</button>
  </div>

</main>

<script>
  let sev = null;
  const sevColors = { 1:'#4ade80', 2:'#facc15', 3:'#fb923c', 4:'#f87171' };
  const sevWidths = { 1:'25%', 2:'50%', 3:'75%', 4:'100%' };

  function setSev(n) {
    sev = n;
    document.querySelectorAll('.sev-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`.sev-btn[data-s="${n}"]`).classList.add('active');
    const fill = document.getElementById('sev-fill');
    fill.style.width = sevWidths[n];
    fill.style.background = sevColors[n];
    document.getElementById('sev-err').style.display = 'none';
  }

  function updateCoord() {
    const lat = parseFloat(document.getElementById('lat').value);
    const lng = parseFloat(document.getElementById('lng').value);
    const preview = document.getElementById('coord-preview');
    const valid = !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
    if (valid) {
      preview.classList.add('has-val');
      preview.innerHTML = `<span class="dot"></span><span>${lat.toFixed(4)}° N &nbsp;/&nbsp; ${lng.toFixed(4)}° E</span>`;
    } else {
      preview.classList.remove('has-val');
      preview.innerHTML = `<span style="color:var(--muted)">Enter coordinates to preview</span>`;
    }
  }

  function validate() {
    let ok = true;
    if (!sev) { document.getElementById('sev-err').style.display='block'; ok=false; }
    const lat = document.getElementById('lat');
    const lng = document.getElementById('lng');
    const veh = document.getElementById('vehicle');
    if (!lat.value) { lat.classList.add('err'); document.getElementById('lat-err').style.display='block'; ok=false; }
    else { lat.classList.remove('err'); document.getElementById('lat-err').style.display='none'; }
    if (!lng.value) { lng.classList.add('err'); document.getElementById('lng-err').style.display='block'; ok=false; }
    else { lng.classList.remove('err'); document.getElementById('lng-err').style.display='none'; }
    if (!veh.value.trim()) { veh.classList.add('err'); document.getElementById('veh-err').style.display='block'; ok=false; }
    else { veh.classList.remove('err'); document.getElementById('veh-err').style.display='none'; }
    return ok;
  }

  function submit() {
    if (!validate()) return;
    document.getElementById('form-wrap').style.display = 'none';
    const s = document.getElementById('success');
    s.style.display = 'block';
    document.getElementById('ref-id').textContent = 'REF: INC-' + Date.now().toString().slice(-7);
  }

  function reset() {
    sev = null;
    document.querySelectorAll('.sev-btn').forEach(b => b.classList.remove('active'));
    const fill = document.getElementById('sev-fill');
    fill.style.width = '0'; fill.style.background = '';
    ['lat','lng','vehicle','desc'].forEach(id => {
      const el = document.getElementById(id);
      el.value = ''; el.classList.remove('err');
    });
    ['sev-err','lat-err','lng-err','veh-err'].forEach(id => document.getElementById(id).style.display='none');
    document.getElementById('coord-preview').classList.remove('has-val');
    document.getElementById('coord-preview').innerHTML = `<span style="color:var(--muted)">Enter coordinates to preview</span>`;
    document.getElementById('form-wrap').style.display = 'block';
    document.getElementById('success').style.display = 'none';
  }
</script>
</body>
</html>