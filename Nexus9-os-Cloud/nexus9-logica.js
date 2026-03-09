/* ============================================
   NEXUS-9 OS — MOTOR DE INTENCIÓN CON IA REAL
   Archivo: nexus9-logica.js
   Autor: Asdrúbal / IA — Madrid 2026

   Cada búsqueda es generada en tiempo real
   por Claude AI. Sin base de datos estática.
   ============================================ */


/* ---- RELOJ EN TIEMPO REAL ---- */
function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent =
    now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
setInterval(updateClock, 1000);
updateClock();


/* ---- NAVEGACIÓN LATERAL ---- */
function setNav(el) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  el.classList.add('active');
}


/* ---- CHIPS RÁPIDOS ---- */
function fillCmd(text) {
  document.getElementById('cmdInput').value = text;
  processCommand();
}


/* ---- SELECTOR DE NIVEL COGNITIVO ---- */
function setLevel(tab, id) {
  document.querySelectorAll('.level-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.level-content').forEach(c => c.classList.remove('active'));
  tab.classList.add('active');
  document.getElementById(id).classList.add('active');
}


/* ============================================
   MOTOR IA — LLAMADA A CLAUDE EN TIEMPO REAL
   ============================================ */

async function callClaude(userQuery) {

  const systemPrompt = `Eres el motor inteligente de Nexus-9 OS, un portal cognitivo universal creado por Asdrúbal.

Tu tarea es analizar la consulta del usuario y responder ÚNICAMENTE con un objeto JSON válido. Sin texto previo, sin explicaciones, sin bloques de código markdown. Solo el JSON puro.

Estructura obligatoria:

{
  "titulo": "TÍTULO EN MAYÚSCULAS que resume la respuesta (máximo 8 palabras)",
  "herramientas": [
    {
      "icono": "emoji relevante",
      "nombre": "Nombre real de la herramienta o recurso",
      "descripcion": "Descripción útil en máximo 10 palabras",
      "url": "https://url-real-y-verificada.com"
    }
  ],
  "niveles": {
    "n1": "Explicación para un niño de 7 años. Analogía simple. Máximo 2 frases cortas.",
    "n2": "Explicación para adulto sin conocimientos del tema. Clara, directa y práctica. Máximo 3 frases.",
    "n3": "Explicación técnica con términos del área. Bien estructurada. Máximo 4 frases.",
    "n4": "Explicación para expertos. Conceptos avanzados, marcos teóricos, metodologías. Máximo 5 frases."
  },
  "promptIA": "Una frase corta invitando a usar una IA para profundizar más",
  "promptTexto": "\"El prompt exacto y completo que el usuario puede copiar y usar en otra IA\"",
  "enlacesIA": [
    { "nombre": "→ Nombre de la IA", "url": "https://url-ia.com" }
  ]
}

Reglas estrictas:
- Entre 3 y 5 herramientas. Deben ser herramientas reales con URLs que funcionen.
- Los 4 niveles cognitivos son obligatorios y deben variar claramente en profundidad.
- Incluir 2 o 3 IAs externas en enlacesIA (Claude, Copilot, Gemini, ChatGPT).
- Responder siempre en español.
- El JSON debe ser completamente válido: sin comas finales, sin caracteres rotos.
- Si la consulta es vaga o general, interpreta la intención más probable y responde igual.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [
        { role: "user", content: userQuery }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  const rawText = data.content
    .filter(b => b.type === 'text')
    .map(b => b.text)
    .join('')
    .trim();

  // Eliminar posibles bloques de código que la IA pueda añadir
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  return JSON.parse(cleaned);
}


/* ---- ESTADO DE CARGA ---- */
function showLoading() {
  document.getElementById('welcomeState').style.display = 'none';
  document.getElementById('responseBlock').classList.remove('visible');

  let el = document.getElementById('loadingState');
  if (!el) {
    el = document.createElement('div');
    el.id = 'loadingState';
    el.innerHTML = `
      <div style="
        display:flex; flex-direction:column;
        align-items:center; justify-content:center;
        height:200px; gap:18px;
      ">
        <div style="
          width:28px; height:28px;
          border:2px solid var(--border);
          border-top-color:var(--accent);
          border-radius:50%;
          animation:n9spin 0.75s linear infinite;
        "></div>
        <div style="font-size:0.68rem; letter-spacing:0.18em; color:var(--accent);">
          NEXUS‑9 PROCESANDO
        </div>
        <div style="font-size:0.6rem; color:var(--text-dim);">
          Motor cognitivo activo · Generando respuesta
        </div>
      </div>
      <style>@keyframes n9spin { to { transform:rotate(360deg); } }</style>
    `;
    document.querySelector('.response-area').appendChild(el);
  }
  el.style.display = 'block';
}

function hideLoading() {
  const el = document.getElementById('loadingState');
  if (el) el.style.display = 'none';
}


/* ---- ESTADO DE ERROR ---- */
function showError(msg) {
  hideLoading();
  document.getElementById('welcomeState').style.display = 'none';

  const response = document.getElementById('responseBlock');
  response.classList.add('visible');

  document.getElementById('responseHeader').textContent = 'ERROR DEL SISTEMA';
  document.getElementById('toolGrid').innerHTML = `
    <div style="
      grid-column:1/-1; padding:20px;
      border:1px solid rgba(255,80,80,0.3);
      border-radius:8px;
      background:rgba(255,80,80,0.05);
      color:#ff8080;
      font-size:0.75rem; line-height:1.7;
    ">
      <div style="font-weight:700; margin-bottom:8px;">⚠ No se pudo conectar con el motor IA</div>
      <div style="color:var(--text-dim); font-size:0.68rem;">${msg}</div>
    </div>`;

  ['n1','n2','n3','n4'].forEach((id, i) => {
    document.getElementById(id).innerHTML = [
      'Hubo un problema. Inténtalo de nuevo.',
      'El sistema no pudo obtener respuesta. Verifica tu conexión e inténtalo otra vez.',
      'Error en la llamada a la API. Puede ser red, disponibilidad del servicio o clave inválida.',
      'API call failed. Possible causes: network error, CORS policy, API key missing, or rate limit reached.'
    ][i];
  });

  document.querySelectorAll('.level-tab').forEach((t, i) => t.classList.toggle('active', i === 0));
  document.querySelectorAll('.level-content').forEach((c, i) => c.classList.toggle('active', i === 0));

  document.getElementById('aiBridgeText').innerHTML =
    `<span style="color:var(--text-dim); font-size:0.7rem">Mientras tanto puedes consultar directamente:</span>`;
  document.getElementById('aiChips').innerHTML = `
    <a class="ai-chip" href="https://claude.ai" target="_blank">→ Claude</a>
    <a class="ai-chip" href="https://copilot.microsoft.com" target="_blank">→ Copilot</a>
    <a class="ai-chip" href="https://gemini.google.com" target="_blank">→ Gemini</a>`;
}


/* ---- RENDERIZAR RESPUESTA DE LA IA ---- */
function renderResponse(data) {
  hideLoading();

  const response = document.getElementById('responseBlock');
  response.classList.add('visible');

  // Título
  document.getElementById('responseHeader').textContent = data.titulo;

  // Herramientas generadas por la IA
  document.getElementById('toolGrid').innerHTML = data.herramientas.map(t => `
    <a class="tool-card" href="${t.url}" target="_blank" rel="noopener">
      <div class="tool-card-icon">${t.icono}</div>
      <div class="tool-card-name">${t.nombre}</div>
      <div class="tool-card-desc">${t.descripcion}</div>
    </a>
  `).join('');

  // Niveles cognitivos N1–N4
  document.getElementById('n1').innerHTML = data.niveles.n1;
  document.getElementById('n2').innerHTML = data.niveles.n2;
  document.getElementById('n3').innerHTML = data.niveles.n3;
  document.getElementById('n4').innerHTML = data.niveles.n4;

  // Resetear siempre a N1
  document.querySelectorAll('.level-tab').forEach((t, i) => t.classList.toggle('active', i === 0));
  document.querySelectorAll('.level-content').forEach((c, i) => c.classList.toggle('active', i === 0));

  // Puente IA con prompt generado
  document.getElementById('aiBridgeText').innerHTML =
    `<em style="color:var(--text-dim); font-size:0.68rem">${data.promptIA}</em><br><br>` +
    `<span style="color:var(--accent3); font-size:0.72rem">${data.promptTexto}</span>`;

  document.getElementById('aiChips').innerHTML = data.enlacesIA.map(l =>
    `<a class="ai-chip" href="${l.url}" target="_blank" rel="noopener">${l.nombre}</a>`
  ).join('');
}


/* ---- PROCESADOR PRINCIPAL ---- */
async function processCommand() {
  const input = document.getElementById('cmdInput').value.trim();
  if (!input) return;

  showLoading();

  try {
    const data = await callClaude(input);
    renderResponse(data);
  } catch (err) {
    console.error('[Nexus-9]', err);
    showError(err.message || 'Error desconocido.');
  }
}


/* ---- TECLA ENTER ---- */
document.getElementById('cmdInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') processCommand();
});

/* ---- TECLA ENTER EN EL CAMPO DE COMANDO ---- */
document.getElementById('cmdInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') processCommand();
});
