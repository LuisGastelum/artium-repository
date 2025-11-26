//Confetti

// 1. Incluir el gestor de estado para prevenir ejecuciones múltiples
let isConfettiRunning = false;

// Configuración de la animación
const ANIMATION_DURATION_MS = 4 * 1000; // 4 segundos
const colors = ['#0074BA', '#00CD6E']; // Colores de ejemplo


/**
 * Inicia la animación de confeti si no hay ninguna otra en curso.
 * Previene la saturación de memoria por múltiples llamadas simultáneas.
 */
function startConfettiAnimation() {
    // Verificar el estado: si ya está corriendo, salir inmediatamente.
    if (typeof confetti === 'undefined') {
        console.error("ERROR: La función 'confetti' no está definida. La librería CDN no se cargó.");
        return;
    }else{
        console.log("✅ Éxito: La librería de confeti (confetti.js) se cargó correctamente.");
    }
    if (isConfettiRunning) {
        console.log("Confeti ya está corriendo. Bloqueando nueva ejecución.");
        return;
    }

    // 2. Establecer el indicador a verdadero e iniciar el temporizador de finalización
    isConfettiRunning = true;
    let end = Date.now() + ANIMATION_DURATION_MS;
    const x = event.clientX / window.innerWidth;
    const y = event.clientY / window.innerHeight;
    console.log("Iniciando animación de confeti por 15 segundos.");

    // Función de bucle recursivo
    (function frame() {
        // Ejecuta la animación de confeti
        confetti({
            particleCount: 2,
            angle: 60,
            spread: 55,
            origin: { x: 0, y:0.8 }, // Lado izquierdo
            colors: colors
        });
        confetti({
            particleCount: 2,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.8  }, // Lado derecho
            colors: colors
        });

        // Comprueba si el tiempo ha terminado
        if (Date.now() < end) {
            requestAnimationFrame(frame);
        } else {
            // 3. Cuando la animación termine, restablecer el indicador
            isConfettiRunning = false;
            console.log("Animación de confeti finalizada. Listo para iniciar de nuevo.");
        }
    }());
}


// === LÓGICA DE CONTROL DE SONIDO ===

// 1. Obtener elementos clave del DOM
const soundToggle = document.getElementById('sound-toggle');
// Usamos querySelectorAll para obtener todos los botones con la clase 'btn-sound'
const soundButtons = document.querySelectorAll('.btn-sound');
// La referencia a statusMessage ha sido eliminada.

// 2. Variables de estado global
// Inicializar el estado de la variable con el estado del checkbox en el DOM
let isSoundEnabled = soundToggle.checked;

// Variable global para almacenar la instancia de Audio que se está reproduciendo.
let currentAudio = null;

// URL para el sonido.
const AUDIO_URL = 'https://s3-us-west-2.amazonaws.com/s.cdpn.io/3/success.mp3';


// 3. (Función updateStatus eliminada)

// 4. Función para detener y reiniciar el audio
function stopAndRestartAudio() {
    // Solo reproducir si el sonido global está habilitado
    if (!isSoundEnabled) {
        console.log("Intento de reproducir sonido bloqueado: El control global está desactivado.");
        return;
    }

    // --- Lógica de Concurrencia (Interrupción y reinicio) ---
    if (currentAudio) {
        // 1. Detener el audio actual inmediatamente
        currentAudio.pause();
        // 2. Reiniciar su posición al principio
        currentAudio.currentTime = 0;
        currentAudio = null; // Limpiamos la referencia anterior
    }

    try {
        // Creamos una nueva instancia de Audio. Esto es crucial para la interrupción/reinicio.
        const audioInstance = new Audio(AUDIO_URL);
        //audioInstance.volume = 1;

        // Guardamos la referencia global
        currentAudio = audioInstance;

        // Reproducir el nuevo audio
        audioInstance.play()
            .catch(error => console.error("Error de reproducción de audio (el navegador requiere interacción previa del usuario):", error));

        // Opcional: Limpiar la referencia cuando el audio termine naturalmente
        audioInstance.onended = () => {
            if (currentAudio === audioInstance) {
                currentAudio = null;
            }
        };

    } catch (error) {
        console.error("Error al intentar crear o reproducir el audio:", error);
    }
}


// 5. Listener para el checkbox (Control Global)
soundToggle.addEventListener('change', () => {
    // Actualizar la variable global de estado con el valor del checkbox
    isSoundEnabled = soundToggle.checked;
    // Llamada a updateStatus eliminada

    if (!isSoundEnabled) {
        // Si se desactiva el sonido global, forzamos la detención
        if (currentAudio) {
            currentAudio.pause();
            currentAudio.currentTime = 0;
            currentAudio = null;
        }
    }

    console.log(`El sonido global ha sido ${isSoundEnabled ? 'ACTIVADO' : 'DESACTIVADO'}.`);
});

// 6. Listeners para el único botón que activa el sonido
soundButtons.forEach(button => {
    button.addEventListener('click', () => {
        // El botón llama a stopAndRestartAudio, que verifica el estado global y maneja la concurrencia
        stopAndRestartAudio();
        console.log(`Botón '${button.textContent.trim()}' presionado.`);
    });
});

// 7. Inicialización: Asegurar el estado inicial
// El DOMContentLoaded ya no necesita llamar a updateStatus
document.addEventListener('DOMContentLoaded', () => {
    // Se eliminó la llamada a updateStatus()
});