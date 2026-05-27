// CONTROLADORES DE ESTADO GLOBAL
let activeUser = {
    name: "Diego Andrés Ramírez Gómez",
    shortName: "Diego",
    email: "diego.ramirez@unab.edu.co",
    program: "Ingeniería de Sistemas"
};

let horasCompletadas = 32;
const totalRequerido = 120;

// 1. ALTERNAR PANTALLAS DE AUTENTICACIÓN (LOGIN <-> REGISTRO)
function toggleAuthMode(toRegister) {
    document.getElementById('view-login').classList.toggle('hidden', toRegister);
    document.getElementById('view-register').classList.toggle('hidden', !toRegister);
    
    document.getElementById('banner-title').textContent = toRegister ? "Sé parte de nuestra comunidad" : "Bienvenido de nuevo a tu portal UNAB";
    document.getElementById('banner-desc').textContent = toRegister ? "Organiza tu tiempo, descubre espacios ideales y cumple tus metas académicas." : "Inicia sesión para acceder a tu información académica, horas libres y servicios universitarios.";
}

// 2. PROCESAR ACCESO (LOGIN)
document.getElementById('form-login').addEventListener('submit', function(e) {
    e.preventDefault();
    launchDashboard();
});

// 3. PROCESAR NUEVO REGISTRO
document.getElementById('form-register-action').addEventListener('submit', function(e) {
    e.preventDefault(); // Evita que la página se recargue

    // Buscamos los elementos exactos dentro de este formulario
    const inputNombre = this.querySelector('input[placeholder*="Juan"]');
    const inputCorreo = this.querySelector('input[placeholder*="usuario"]');
    const selectPrograma = this.querySelector('select');

    // Extraemos los valores de forma segura y los guardamos en el estado global
    activeUser.name = inputNombre ? inputNombre.value : "Usuario UNAB";
    activeUser.shortName = activeUser.name.split(' ');
    activeUser.email = (inputCorreo ? inputCorreo.value : "usuario") + "@unab.edu.co";
    activeUser.program = selectPrograma ? selectPrograma.options[selectPrograma.selectedIndex].text : "Estudiante";

    // 1. Sale la alerta en pantalla
    alert("¡Cuenta creada con éxito!");

    // 2. ---> AQUÍ ESTÁ EL CAMBIO: Lo envía al Inicio de Sesión <---
    toggleAuthMode(false); 
});

// 4. DESPLEGAR EL DASHBOARD CONFIGURADO
function launchDashboard() {
    document.getElementById('auth-container').classList.add('hidden');
    document.getElementById('main-dashboard').classList.remove('hidden');
    
    // Modificar estilos del body para la vista completa
    document.body.style.display = "block";
    
    // Sincronizar datos por la interfaz
    const displays = document.getElementsByClassName('user-display');
    for(let i=0; i<displays.length; i++) {
        displays[i].textContent = activeUser.shortName;
    }
    document.getElementById('nav-user-name').textContent = activeUser.shortName;
    document.getElementById('nav-user-role').textContent = "Estudiante de " + activeUser.program;
    document.getElementById('profile-email').textContent = activeUser.email;
    document.getElementById('profile-program').textContent = activeUser.program;
    
    renderProgress();
}

// 5. NAVEGACIÓN INTERNA EN EL MENÚ LATERAL (TABS)
function switchTab(targetTab) {
    // Esconder todas las pestañas
    const tabs = document.getElementsByClassName('tab-content');
    for(let i=0; i<tabs.length; i++) { tabs[i].classList.add('hidden'); }
    
    // Desactivar todos los botones del menú
    const menuItems = document.querySelectorAll('.sidebar-menu a');
    menuItems.forEach(item => item.classList.remove('active'));
    
    // Mostrar la seleccionada
    document.getElementById('tab-' + targetTab).classList.remove('hidden');
    document.getElementById('menu-' + targetTab).classList.add('active');
}

// 6. REGISTRAR HORAS ADICIONALES DESDE PANEL (ACTUALIZADO)
document.getElementById('quick-add-hours-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Capturamos los tres campos del formulario
    const inputVal = document.getElementById('input-hours-count');
    const inputPlace = document.getElementById('input-place-name');
    const inputEvent = document.getElementById('input-event-name');
    
    const horasNuevas = parseInt(inputVal.value);
    const lugarNuevo = inputPlace.value.trim();
    const eventoNuevo = inputEvent.value.trim();
    
    if (horasNuevas > 0) {
        horasCompletadas += horasNuevas;
        
        // Seleccionamos la tabla de historial
        const tbody = document.getElementById('table-history-body');
        const hoy = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
        
        // Creamos la estructura uniendo el Evento y el Lugar de forma elegante
        const fila = `<tr>
            <td>${hoy}</td>
            <td>${eventoNuevo} (${lugarNuevo})</td>
            <td><span class="badge">${horasNuevas} horas</span></td>
            <td class="status-approved">🟢 Aprobado</td>
        </tr>`;
        
        // Insertamos la nueva fila arriba de las anteriores
        tbody.innerHTML = fila + tbody.innerHTML;
        
        // Actualizamos los gráficos de progreso y limpiamos el formulario
        renderProgress();
        this.reset();
    }
});

// 7. CALCULAR Y RENDERIZAR GRÁFICO Y ALERTAS
function renderProgress() {
    let pendientes = Math.max(0, totalRequerido - horasCompletadas);
    document.getElementById('lbl-completadas').textContent = horasCompletadas;
    document.getElementById('lbl-pendientes').textContent = pendientes;
    document.getElementById('ring-text').textContent = `${horasCompletadas} / ${totalRequerido}`;
    
    let pct = Math.min(100, (horasCompletadas / totalRequerido) * 100);
    document.querySelector('.progress-ring').style.background = `conic-gradient(var(--orange) ${pct}%, #E9ECEF 0)`;
    
    const panelAlert = document.getElementById('panel-alert');
    if (pendientes > 0) {
        panelAlert.textContent = `Te faltan ${pendientes} horas libres para completar tu requisito.`;
        panelAlert.style.cssText = "background:#FFF3CD; color:#856404;";
    } else {
        panelAlert.textContent = "🎉 ¡Excelente trabajo! Has completado con éxito la totalidad de tus horas libres.";
        panelAlert.style.cssText = "background:#D4EDDA; color:#155724;";
    }
}

// 8. CERRAR SESIÓN
function logout() {
    document.getElementById('main-dashboard').classList.add('hidden');
    document.getElementById('auth-container').classList.remove('hidden');
    document.body.style.display = "flex";
    switchTab('inicio');
}