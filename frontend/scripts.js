const DEFAULT_FUNCTION_URL = "https://motivar.azurewebsites.net/api/frasesfunction";
let FUNCTION_URL = DEFAULT_FUNCTION_URL;

const fraseEl = document.getElementById('frase');
const statusEl = document.getElementById('status');
const functionUrlInput = document.getElementById('function-url');
const btnTest = document.getElementById('btn-test');
const chkFallback = document.getElementById('chk-fallback');
let categoriaActual = 'motivacion';
let useFallback = false;

// Local fallback phrases so the UI still works when the function is unavailable
const LOCAL_QUOTES = {
  motivacion: [
        { frase: "No sueñes tu vida, vive tu sueño.", autor: "Anonimo" },
        { frase: "El éxito es la suma de pequeños esfuerzos repetidos día a día.", autor: "Robert Collier" },
        { frase: "La mejor manera de predecir el futuro es crearlo.", autor: "Peter Drucker" }
      ],
      amor_propio: [
        { frase: "Ámate lo suficiente como para marcar límites.", autor: "Brené Brown" },
        { frase: "Eres suficiente tal como eres.", autor: "Anonimo" },
        { frase: "Quiérete a ti mismo primero.", autor: "Lucille Ball" }
      ],
      estudio: [
        { frase: "No dejes para mañana lo que puedas aprender hoy.", autor: "Anonimo" },
        { frase: "La educación es el arma más poderosa.", autor: "Nelson Mandela" },
        { frase: "Estudia con disciplina, triunfa con constancia.", autor: "Anonimo" }
      ],
      superacion: [
        { frase: "Caerse está permitido, levantarse es obligatorio.", autor: "Anonimo" },
        { frase: "Los límites solo existen en tu mente.", autor: "Anonimo" },
        { frase: "Si te caes siete veces, levántate ocho.", autor: "Proverbio japonés" }
      ],
      gym: [
        { frase: "El dolor de hoy será la fuerza de mañana.", autor: "Anonimo" },
        { frase: "Más peso, menos excusas.", autor: "Anonimo" },
        { frase: "Hazlo por la versión futura de ti.", autor: "Anonimo" }
      ]
};

function getLocalFrase(cat) {
  const list = LOCAL_QUOTES[cat] || LOCAL_QUOTES['motivacion'];
  return list[Math.floor(Math.random() * list.length)];
}

function mostrarFrase(obj) {
  fraseEl.classList.add('fade');
  setTimeout(() => {
    // Use template literals (backticks) so interpolation works as expected
    fraseEl.innerHTML = `“${obj.frase}”<br><small>- ${obj.autor}</small>`;
    fraseEl.classList.remove('fade');
  }, 300);
}

function setStatus(message, isError = false, url = null) {
  if (!statusEl) return;
  // Clear inner content then set message
  statusEl.textContent = message || '';
  statusEl.style.color = isError ? '#c00' : '#666';
  // If url provided, append a small link for convenience
  if (url) {
    const a = document.createElement('a');
    a.href = url;
    a.textContent = 'Abrir URL de la función';
    a.target = '_blank';
    a.rel = 'noopener';
    a.style.display = 'block';
    a.style.marginTop = '4px';
    statusEl.appendChild(a);
  }
}

async function cargarFrase(cat) {
  const categoria = cat || categoriaActual || 'motivacion';
  try {
    // If the user explicitly wants the local fallback, skip the network call
    if (useFallback) {
      const local = getLocalFrase(categoria);
      mostrarFrase(local);
      setStatus('Cargado (fallback local).');
      return;
    }
    // Build URL with template literals
    const url = `${FUNCTION_URL}?categoria=${encodeURIComponent(categoria)}`;
    console.log('[cargarFrase] Fetching', url);
    fraseEl.textContent = 'Cargando...';
    setStatus('Conectando: ' + url, false, url);
    const res = await fetch(url);
    if (!res.ok) {
      // Attempt to read the response body for a more helpful error message
      const body = await res.text().catch(() => '');
      throw new Error(`Error HTTP ${res.status} ${res.statusText} - ${body}`);
    }
    const data = await res.json();
    mostrarFrase(data);
    setStatus('Última carga: ' + new Date().toLocaleTimeString());
  } catch (err) {
    console.error('[cargarFrase] Error:', err);
    // Provide clearer guidance to the user when an error occurs
    fraseEl.textContent = 'Error al cargar la frase: ' + err.message;
    // Connection issues appear as "Failed to fetch" in the console.
    let msg = `Error: ${err.message}`;
    if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError') || err.message.includes('ECONNREFUSED') || err.message.includes('ECONNRESET')) {
      msg += '\nPistas: parece que no hay respuesta desde el servidor. Verifica que la Azure Function esté en ejecución y escucha en el puerto 7071.';
      msg += ' Ejecuta `func start` en tu proyecto de funciones (o revisa la URL de la función si está desplegada).';
      setStatus(msg, true, `${FUNCTION_URL}?categoria=${encodeURIComponent(categoria)}`);
      // Use a local fallback so the UI still functions
      const local = getLocalFrase(categoria);
      mostrarFrase(local);
    } else {
      setStatus(msg, true);
    }
  }
}

// botones de categoría
document.querySelectorAll('.categorias button').forEach(btn => {
  btn.addEventListener('click', (e) => {
    // Toggle active class
    document.querySelectorAll('.categorias button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    categoriaActual = btn.getAttribute('data-cat');
    cargarFrase(categoriaActual);
  });
});

// botón "nueva frase"
document.getElementById('btn-nueva').addEventListener('click', () => {
  cargarFrase(categoriaActual);
});

// Change listener for function URL input
if (functionUrlInput) {
  functionUrlInput.value = FUNCTION_URL;
  functionUrlInput.addEventListener('change', (e) => {
    FUNCTION_URL = e.target.value || DEFAULT_FUNCTION_URL;
    setStatus('Function URL actualizado: ' + FUNCTION_URL);
  });
}

// Test connection button
if (btnTest) {
  btnTest.addEventListener('click', async () => {
    const testUrl = `${FUNCTION_URL}?categoria=motivacion`;
    setStatus('Probando conexión: ' + testUrl);
    try {
      const res = await fetch(testUrl);
      if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + res.statusText);
      setStatus('Conexión OK (200).');
    } catch (err) {
      setStatus('Conexión fallida: ' + err.message, true, testUrl);
    }
  });
}

// Fallback checkbox
if (chkFallback) {
  chkFallback.addEventListener('change', (e) => {
    useFallback = e.target.checked;
    setStatus(useFallback ? 'Modo fallback local activado' : 'Modo fallback local desactivado');
  });
}

// carga inicial
window.addEventListener('load', () => cargarFrase('motivacion'));