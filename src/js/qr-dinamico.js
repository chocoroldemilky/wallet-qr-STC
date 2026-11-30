/*
OBJETIVO:
Gestionar la generacion y visualizacion del QR dinamico.

RESPONSABILIDADES PREVISTAS:
- Calcular el periodo temporal de referencia.
- Solicitar el calculo del HMAC-SHA256 al modulo criptografico.
- Generar el contenido QR conforme al contrato acordado con el Modulo 6.
- Actualizar el QR en periodos de 15 segundos.
- Mostrar el contador de tiempo restante.
- Gestionar errores de generacion y cambios de periodo.

DEPENDENCIAS:
crypto.js y el Modulo 6.
*/

const PERIODO_MS = 15000;

let qrcodeInstance = null;
let frameId = null;      // ciclo de requestAnimationFrame del contador
let lastBucket = null;   // periodo del último QR dibujado
let lastSeconds = null;  // último valor mostrado en el contador

function switchView(viewId) {
  const views = ['view-login', 'view-list', 'view-detail'];
  views.forEach(id => {
    document.getElementById(id).style.display = (id === viewId) ? 'block' : 'none';
  });

  if (viewId !== 'view-detail' && frameId) {
    cancelAnimationFrame(frameId);
    frameId = null;
  }
}

function initQR() {
  if (!qrcodeInstance) {
    qrcodeInstance = new QRCode(document.getElementById("qrcode"), {
      width: 160,
      height: 160
    });
  }
  // Forzar que se dibuje el QR y el contador al entrar a la vista
  lastBucket = null;
  lastSeconds = null;
  if (frameId) cancelAnimationFrame(frameId);

  // Se actualiza en cada cuadro de pantalla para que la barra avance sin saltos
  const tick = () => {
    updateDynamicQR();
    frameId = requestAnimationFrame(tick);
  };
  tick();
}

function updateDynamicQR() {
  const nowMs = Date.now();
  const now = Math.floor(nowMs / 1000);
  const secondsLeft = 15 - (now % 15);
  const timeBucket = Math.floor(now / 15);

  if (document.getElementById('view-detail').style.display === 'block') {
    // El QR sólo cambia de contenido cada periodo, así que sólo se redibuja entonces
    if (timeBucket !== lastBucket) {
      // Estructura incorporando el TicketID BOL-001 y datos de la sección 11.3
      const payload = `TICKET:BOL-001|EVENT:Concierto_de_prueba|DATE:10/11/2026|SEAT:A12|USER:Usuario_de_prueba|BUCKET:${timeBucket}`;
      qrcodeInstance.makeCode(payload);
      lastBucket = timeBucket;
    }

    if (secondsLeft !== lastSeconds) {
      document.getElementById('timer-sec').textContent = secondsLeft;
      lastSeconds = secondsLeft;
    }

    // Fracción exacta del periodo que queda (de 1 a 0), calculada con milisegundos
    const restante = (PERIODO_MS - (nowMs % PERIODO_MS)) / PERIODO_MS;
    document.getElementById('progress-fill').style.transform = `scaleX(${restante})`;
  }
}