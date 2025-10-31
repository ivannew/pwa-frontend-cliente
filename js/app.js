// ==========================================================
// PWA CLIENTE: js/app.js (FINAL)
// ==========================================================

const API_URL = 'https://pwa-backend-api-hgtb.onrender.com/productos'; 

const statusMessage = document.getElementById('connection-status');
const productosList = document.getElementById('productos-list');


// Requisito 1: Registro del Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // 🎯 CORRECCIÓN CLAVE: Registrar '/sw.js' desde la raíz con alcance '/'
        navigator.serviceWorker.register('/sw.js', { scope: '/' }) 
            .then(reg => {
                console.log('Service Worker registrado correctamente.', reg.scope);
            })
            .catch(err => {
                // Este error SOLO debería salir si no has movido 'sw.js' a la raíz.
                console.error('Error al registrar Service Worker:', err);
            });
    });
}

// Requisito 3: Función para manejar el estado de conexión
function updateConnectionStatus() {
    // La detección de conexión se basa en el API del navegador
    if (navigator.onLine) {
        statusMessage.classList.remove('offline', 'hidden');
        statusMessage.classList.add('online');
        statusMessage.innerHTML = '🟢 **Estás En Línea**. Datos actualizados.';
        
        setTimeout(() => {
            statusMessage.classList.add('hidden');
        }, 3000); 
    } else {
        statusMessage.classList.remove('online', 'hidden');
        statusMessage.classList.add('offline');
        statusMessage.innerHTML = '🔴 Estás **SIN CONEXIÓN**. Los datos mostrados pueden ser de la caché.';
    }
}

window.addEventListener('online', fetchProductos); 
window.addEventListener('online', updateConnectionStatus);
window.addEventListener('offline', updateConnectionStatus);

// Requisito 2: Consumo del WebAPI
function fetchProductos() {
    productosList.innerHTML = '<p>Cargando datos de la API...</p>';
    
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error('Error al conectar con la API.');
            }
            return response.json();
        })
        .then(data => {
            renderProductos(data); 
        })
        .catch(error => {
            console.error('Fallo al cargar los productos:', error);
            // El SW se encarga de dar la respuesta, este mensaje es el último recurso.
            productosList.innerHTML = '<p class="error">❌ No se pudieron cargar los datos de la API. (Verificando caché...)</p>'; 
        });
}

function renderProductos(productos) {
    // ... (Tu función renderProductos)
    productosList.innerHTML = productos.map(p => `
        <div class="producto-card">
            <h3>${p.nombre}</h3>
            <p>${p.descripcion}</p>
            <p class="precio">$${p.precio.toFixed(2)}</p>
        </div>
    `).join('');
}

// Inicializar
updateConnectionStatus();
fetchProductos();