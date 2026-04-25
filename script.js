// VARIABLES GLOBALES
let paginaActual = 1;
let datosFormulario = {
    personal: {},
    familiares: [],
    condiciones: [],
    internamientos: []
};
let registrosGuardados = [];
let editandoId = null;

// INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', function() {
    cargarRegistrosDesdeLocalStorage();
    actualizarBotonesNavegacion();
    inicializarValidaciones();
});

// ESTRUCTURA JSON UTILIZADA:
/*
{
    id: timestamp_único,
    personal: {
        nombre: "string",
        edad: number,
        direccion: "string", 
        telefono: "string"
    },
    familiares: [
        {
            id: timestamp_único,
            nombre: "string",
            parentesco: "string",
            edad: number
        }
    ],
    condiciones: [
        {
            id: timestamp_único,
            enfermedad: "string",
            tiempo: "string"
        }
    ],
    internamientos: [
        {
            id: timestamp_único,
            fecha: "YYYY-MM-DD",
            centro: "string",
            diagnostico: "string"
        }
    ],
    fechaCreacion: "ISO_string",
    fechaModificacion: "ISO_string"
}
*/

// NAVEGACIÓN ENTRE PÁGINAS
function cambiarPagina(numeroPagina) {
    // Validar página actual antes de cambiar
    if (!validarPaginaActual()) {
        return false;
    }
    
    // Guardar datos de la página actual
    guardarDatosPagina(paginaActual);
    
    // Ocultar página actual
    document.getElementById(`page${paginaActual}`).classList.remove('active');
    document.querySelector(`[data-step="${paginaActual}"]`).classList.remove('active');
    
    // Mostrar nueva página
    paginaActual = numeroPagina;
    document.getElementById(`page${paginaActual}`).classList.add('active');
    document.querySelector(`[data-step="${paginaActual}"]`).classList.add('active');
    
    // Actualizar botones de navegación
    actualizarBotonesNavegacion();
    
    // Si es la página de resumen, mostrar datos
    if (paginaActual === 5) {
        mostrarResumen();
    }
    
    return true;
}

function paginaSiguiente() {
    if (paginaActual < 5) {
        cambiarPagina(paginaActual + 1);
    }
}

function paginaAnterior() {
    if (paginaActual > 1) {
        cambiarPagina(paginaActual - 1);
    }
}

function actualizarBotonesNavegacion() {
    const btnAnterior = document.querySelector('.btn-prev');
    const btnSiguiente = document.querySelector('.btn-next');
    
    btnAnterior.disabled = paginaActual === 1;
    btnSiguiente.disabled = paginaActual === 5;
    
    btnSiguiente.textContent = paginaActual === 4 ? 'Ver Resumen' : 'Siguiente';
}

// VALIDACIONES
function inicializarValidaciones() {
    // Validación en tiempo real para inputs
    const inputs = document.querySelectorAll('input[required], textarea[required], select[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validarCampo(input));
        input.addEventListener('input', () => limpiarError(input));
    });
}

function validarCampo(campo) {
    const valor = campo.value.trim();
    const errorElement = campo.parentElement.querySelector('.error-message');
    let esValido = true;
    let mensajeError = '';
    
    // Validaciones según el tipo de campo
    if (valor === '') {
        esValido = false;
        mensajeError = 'Este campo es obligatorio';
    } else {
        switch (campo.type) {
            case 'tel':
                if (!/^[0-9+\-\s()]+$/.test(valor)) {
                    esValido = false;
                    mensajeError = 'Formato de teléfono inválido';
                }
                break;
            case 'number':
                const num = parseInt(valor);
                if (isNaN(num) || num < 1) {
                    esValido = false;
                    mensajeError = 'Ingrese un número válido mayor a 0';
                }
                break;
        }
    }
    
    if (!esValido) {
        campo.classList.add('error');
        errorElement.textContent = mensajeError;
    } else {
        campo.classList.remove('error');
        errorElement.textContent = '';
    }
    
    return esValido;
}

function limpiarError(campo) {
    campo.classList.remove('error');
    const errorElement = campo.parentElement.querySelector('.error-message');
    if (errorElement) {
        errorElement.textContent = '';
    }
}

function validarPaginaActual() {
    let esValido = true;
    
    switch (paginaActual) {
        case 1:
            // Validar datos personales
            const camposPersonales = ['nombre', 'edad', 'direccion', 'telefono'];
            camposPersonales.forEach(campoId => {
                const campo = document.getElementById(campoId);
                if (!validarCampo(campo)) {
                    esValido = false;
                }
            });
            break;
            
        case 2:
            // Validar que al menos haya un familiar
            if (datosFormulario.familiares.length === 0) {
                alert('Debe agregar al menos un familiar');
                esValido = false;
            }
            break;
            
        case 3:
            // Validar que al menos haya una condición
            if (datosFormulario.condiciones.length === 0) {
                alert('Debe agregar al menos una condición pre-existente');
                esValido = false;
            }
            break;
            
        case 4:
            // Validar internamientos (puede estar vacío)
            // No se requiere validación obligatoria
            break;
    }
    
    return esValido;
}

// GUARDAR DATOS DE CADA PÁGINA
function guardarDatosPagina(pagina) {
    switch (pagina) {
        case 1:
            datosFormulario.personal = {
                nombre: document.getElementById('nombre').value.trim(),
                edad: parseInt(document.getElementById('edad').value),
                direccion: document.getElementById('direccion').value.trim(),
                telefono: document.getElementById('telefono').value.trim()
            };
            break;
    }
}

// PÁGINA 2: FAMILIARES
function agregarFamiliar() {
    const nombre = document.getElementById('familiarNombre').value.trim();
    const parentesco = document.getElementById('familiarParentesco').value;
    const edad = parseInt(document.getElementById('familiarEdad').value);
    
    if (!nombre || !parentesco || !edad) {
        alert('Complete todos los campos del familiar');
        return;
    }
    
    if (edad < 1 || edad > 150) {
        alert('Edad inválida');
        return;
    }
    
    const familiar = {
        id: Date.now(),
        nombre,
        parentesco,
        edad
    };
    
    datosFormulario.familiares.push(familiar);
    mostrarListaFamiliares();
    
    // Limpiar formulario
    document.getElementById('familiarNombre').value = '';
    document.getElementById('familiarParentesco').value = '';
    document.getElementById('familiarEdad').value = '';
}

function mostrarListaFamiliares() {
    const lista = document.getElementById('listaFamiliares');
    
    if (datosFormulario.familiares.length === 0) {
        lista.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No hay familiares agregados</p>';
        return;
    }
    
    lista.innerHTML = datosFormulario.familiares.map(familiar => `
        <div class="item">
            <div class="item-info">
                <div class="item-title">${familiar.nombre}</div>
                <div class="item-details">${familiar.parentesco} - ${familiar.edad} años</div>
            </div>
            <div class="item-actions">
                <button class="btn-small btn-delete" onclick="eliminarFamiliar(${familiar.id})">Eliminar</button>
            </div>
        </div>
    `).join('');
}

function eliminarFamiliar(id) {
    datosFormulario.familiares = datosFormulario.familiares.filter(f => f.id !== id);
    mostrarListaFamiliares();
}

// PÁGINA 3: CONDICIONES PRE-EXISTENTES
function agregarCondicion() {
    const enfermedad = document.getElementById('condicionEnfermedad').value.trim();
    const tiempo = document.getElementById('condicionTiempo').value.trim();
    
    if (!enfermedad || !tiempo) {
        alert('Complete todos los campos de la condición');
        return;
    }
    
    const condicion = {
        id: Date.now(),
        enfermedad,
        tiempo
    };
    
    datosFormulario.condiciones.push(condicion);
    mostrarListaCondiciones();
    
    // Limpiar formulario
    document.getElementById('condicionEnfermedad').value = '';
    document.getElementById('condicionTiempo').value = '';
}

function mostrarListaCondiciones() {
    const lista = document.getElementById('listaCondiciones');
    
    if (datosFormulario.condiciones.length === 0) {
        lista.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No hay condiciones agregadas</p>';
        return;
    }
    
    lista.innerHTML = datosFormulario.condiciones.map(condicion => `
        <div class="item">
            <div class="item-info">
                <div class="item-title">${condicion.enfermedad}</div>
                <div class="item-details">Tiempo: ${condicion.tiempo}</div>
            </div>
            <div class="item-actions">
                <button class="btn-small btn-delete" onclick="eliminarCondicion(${condicion.id})">Eliminar</button>
            </div>
        </div>
    `).join('');
}

function eliminarCondicion(id) {
    datosFormulario.condiciones = datosFormulario.condiciones.filter(c => c.id !== id);
    mostrarListaCondiciones();
}

// PÁGINA 4: INTERNAMIENTOS
function agregarInternamiento() {
    const fecha = document.getElementById('internamientoFecha').value;
    const centro = document.getElementById('internamientoCentro').value.trim();
    const diagnostico = document.getElementById('internamientoDiagnostico').value.trim();
    
    if (!fecha || !centro || !diagnostico) {
        alert('Complete todos los campos del internamiento');
        return;
    }
    
    const internamiento = {
        id: Date.now(),
        fecha,
        centro,
        diagnostico
    };
    
    datosFormulario.internamientos.push(internamiento);
    mostrarListaInternamientos();
    
    // Limpiar formulario
    document.getElementById('internamientoFecha').value = '';
    document.getElementById('internamientoCentro').value = '';
    document.getElementById('internamientoDiagnostico').value = '';
}

function mostrarListaInternamientos() {
    const lista = document.getElementById('listaInternamientos');
    
    if (datosFormulario.internamientos.length === 0) {
        lista.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No hay internamientos registrados</p>';
        return;
    }
    
    lista.innerHTML = datosFormulario.internamientos.map(internamiento => `
        <div class="item">
            <div class="item-info">
                <div class="item-title">${internamiento.centro}</div>
                <div class="item-details">Fecha: ${formatearFecha(internamiento.fecha)}</div>
                <div class="item-details">Diagnóstico: ${internamiento.diagnostico}</div>
            </div>
            <div class="item-actions">
                <button class="btn-small btn-delete" onclick="eliminarInternamiento(${internamiento.id})">Eliminar</button>
            </div>
        </div>
    `).join('');
}

function eliminarInternamiento(id) {
    datosFormulario.internamientos = datosFormulario.internamientos.filter(i => i.id !== id);
    mostrarListaInternamientos();
}

// PÁGINA 5: RESUMEN
function mostrarResumen() {
    // Guardar datos de todas las páginas
    guardarDatosPagina(1);
    
    // Mostrar datos personales
    const resumenPersonal = document.getElementById('resumenPersonal');
    resumenPersonal.innerHTML = `
        <div class="summary-item">
            <div class="summary-label">Nombre:</div>
            <div class="summary-value">${datosFormulario.personal.nombre || 'No ingresado'}</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">Edad:</div>
            <div class="summary-value">${datosFormulario.personal.edad || 'No ingresado'} años</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">Dirección:</div>
            <div class="summary-value">${datosFormulario.personal.direccion || 'No ingresado'}</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">Teléfono:</div>
            <div class="summary-value">${datosFormulario.personal.telefono || 'No ingresado'}</div>
        </div>
    `;
    
    // Mostrar familiares
    const resumenFamiliares = document.getElementById('resumenFamiliares');
    if (datosFormulario.familiares.length === 0) {
        resumenFamiliares.innerHTML = '<p style="color: #666;">No hay familiares registrados</p>';
    } else {
        resumenFamiliares.innerHTML = datosFormulario.familiares.map(familiar => `
            <div class="summary-item">
                <div class="summary-label">${familiar.nombre}</div>
                <div class="summary-value">${familiar.parentesco} - ${familiar.edad} años</div>
            </div>
        `).join('');
    }
    
    // Mostrar condiciones
    const resumenCondiciones = document.getElementById('resumenCondiciones');
    if (datosFormulario.condiciones.length === 0) {
        resumenCondiciones.innerHTML = '<p style="color: #666;">No hay condiciones registradas</p>';
    } else {
        resumenCondiciones.innerHTML = datosFormulario.condiciones.map(condicion => `
            <div class="summary-item">
                <div class="summary-label">${condicion.enfermedad}</div>
                <div class="summary-value">Tiempo: ${condicion.tiempo}</div>
            </div>
        `).join('');
    }
    
    // Mostrar internamientos
    const resumenInternamientos = document.getElementById('resumenInternamientos');
    if (datosFormulario.internamientos.length === 0) {
        resumenInternamientos.innerHTML = '<p style="color: #666;">No hay internamientos registrados</p>';
    } else {
        resumenInternamientos.innerHTML = datosFormulario.internamientos.map(internamiento => `
            <div class="summary-item">
                <div class="summary-label">${internamiento.centro}</div>
                <div class="summary-value">Fecha: ${formatearFecha(internamiento.fecha)}<br>Diagnóstico: ${internamiento.diagnostico}</div>
            </div>
        `).join('');
    }
}

// FUNCIONES DE GUARDADO Y EDICIÓN
function grabarRegistro() {
    // Validar que todos los datos estén completos
    if (!validarPaginaActual()) {
        return;
    }
    
    // Guardar datos de la página actual
    guardarDatosPagina(paginaActual);
    
    // Validar datos obligatorios
    if (!datosFormulario.personal.nombre || !datosFormulario.personal.edad) {
        alert('Complete los datos personales antes de grabar');
        cambiarPagina(1);
        return;
    }
    
    if (datosFormulario.familiares.length === 0) {
        alert('Debe agregar al menos un familiar');
        cambiarPagina(2);
        return;
    }
    
    if (datosFormulario.condiciones.length === 0) {
        alert('Debe agregar al menos una condición pre-existente');
        cambiarPagina(3);
        return;
    }
    
    // Crear registro
    const registro = {
        id: editandoId || Date.now(),
        ...datosFormulario,
        fechaCreacion: editandoId ? 
            registrosGuardados.find(r => r.id === editandoId)?.fechaCreacion || new Date().toISOString() :
            new Date().toISOString(),
        fechaModificacion: new Date().toISOString()
    };
    
    if (editandoId) {
        // Actualizar registro existente
        const index = registrosGuardados.findIndex(r => r.id === editandoId);
        if (index !== -1) {
            registrosGuardados[index] = registro;
        }
        editandoId = null;
        alert('Registro actualizado exitosamente');
    } else {
        // Agregar nuevo registro
        registrosGuardados.push(registro);
        alert('Registro guardado exitosamente');
    }
    
    // Guardar en localStorage
    guardarEnLocalStorage();
    
    // Limpiar formulario
    limpiarFormulario();
}

function limpiarFormulario() {
    // Resetear variables
    datosFormulario = {
        personal: {},
        familiares: [],
        condiciones: [],
        internamientos: []
    };
    editandoId = null;
    
    // Limpiar campos del formulario
    document.getElementById('personalForm').reset();
    document.getElementById('familiarNombre').value = '';
    document.getElementById('familiarParentesco').value = '';
    document.getElementById('familiarEdad').value = '';
    document.getElementById('condicionEnfermedad').value = '';
    document.getElementById('condicionTiempo').value = '';
    document.getElementById('internamientoFecha').value = '';
    document.getElementById('internamientoCentro').value = '';
    document.getElementById('internamientoDiagnostico').value = '';
    
    // Limpiar listas
    mostrarListaFamiliares();
    mostrarListaCondiciones();
    mostrarListaInternamientos();
    
    // Volver a la primera página
    cambiarPagina(1);
}

function mostrarRegistrosGuardados() {
    const modal = document.getElementById('modalRegistros');
    const lista = document.getElementById('listaRegistros');
    
    if (registrosGuardados.length === 0) {
        lista.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No hay registros guardados</p>';
    } else {
        lista.innerHTML = registrosGuardados.map(registro => `
            <div class="registro-item">
                <div class="registro-header">
                    <div class="registro-title">${registro.personal.nombre}</div>
                    <div class="registro-actions">
                        <button class="btn-small btn-edit" onclick="editarRegistro(${registro.id})">Editar</button>
                        <button class="btn-small btn-delete" onclick="eliminarRegistro(${registro.id})">Eliminar</button>
                    </div>
                </div>
                <div class="registro-info">
                    <strong>Edad:</strong> ${registro.personal.edad} años<br>
                    <strong>Teléfono:</strong> ${registro.personal.telefono}<br>
                    <strong>Familiares:</strong> ${registro.familiares.length}<br>
                    <strong>Condiciones:</strong> ${registro.condiciones.length}<br>
                    <strong>Internamientos:</strong> ${registro.internamientos.length}<br>
                    <strong>Creado:</strong> ${formatearFecha(registro.fechaCreacion)}
                </div>
            </div>
        `).join('');
    }
    
    modal.classList.add('show');
}

function editarRegistro(id) {
    const registro = registrosGuardados.find(r => r.id === id);
    if (!registro) return;
    
    // Cargar datos en el formulario
    datosFormulario = {
        personal: { ...registro.personal },
        familiares: [...registro.familiares],
        condiciones: [...registro.condiciones],
        internamientos: [...registro.internamientos]
    };
    
    editandoId = id;
    
    // Cargar datos en los campos
    document.getElementById('nombre').value = registro.personal.nombre || '';
    document.getElementById('edad').value = registro.personal.edad || '';
    document.getElementById('direccion').value = registro.personal.direccion || '';
    document.getElementById('telefono').value = registro.personal.telefono || '';
    
    // Mostrar listas
    mostrarListaFamiliares();
    mostrarListaCondiciones();
    mostrarListaInternamientos();
    
    // Cerrar modal y volver a la primera página
    cerrarModal();
    cambiarPagina(1);
    
    alert('Registro cargado para edición. Realice los cambios necesarios y haga clic en "Grabar Registro"');
}

function eliminarRegistro(id) {
    if (confirm('¿Está seguro de que desea eliminar este registro?')) {
        registrosGuardados = registrosGuardados.filter(r => r.id !== id);
        guardarEnLocalStorage();
        mostrarRegistrosGuardados();
        alert('Registro eliminado exitosamente');
    }
}

function cerrarModal() {
    document.getElementById('modalRegistros').classList.remove('show');
}

// LOCAL STORAGE
function guardarEnLocalStorage() {
    localStorage.setItem('registrosFormulario', JSON.stringify(registrosGuardados));
}

function cargarRegistrosDesdeLocalStorage() {
    const datos = localStorage.getItem('registrosFormulario');
    if (datos) {
        try {
            registrosGuardados = JSON.parse(datos);
        } catch (error) {
            console.error('Error al cargar datos desde localStorage:', error);
            registrosGuardados = [];
        }
    }
}

// UTILIDADES
function formatearFecha(fechaString) {
    if (!fechaString) return 'No especificada';
    
    const fecha = new Date(fechaString);
    if (isNaN(fecha.getTime())) {
        return fechaString; // Si no es una fecha válida, devolver el string original
    }
    
    return fecha.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Cerrar modal al hacer clic fuera
window.onclick = function(event) {
    const modal = document.getElementById('modalRegistros');
    if (event.target === modal) {
        cerrarModal();
    }
}

// Atajos de teclado
document.addEventListener('keydown', function(event) {
    // Ctrl+G para grabar
    if (event.ctrlKey && event.key === 'g') {
        event.preventDefault();
        grabarRegistro();
    }
    
    // Ctrl+L para limpiar
    if (event.ctrlKey && event.key === 'l') {
        event.preventDefault();
        if (confirm('¿Está seguro de que desea limpiar el formulario?')) {
            limpiarFormulario();
        }
    }
    
    // Esc para cerrar modal
    if (event.key === 'Escape') {
        cerrarModal();
    }
    
    // Flechas para navegación
    if (!event.target.matches('input, textarea, select')) {
        if (event.key === 'ArrowRight' && paginaActual < 5) {
            paginaSiguiente();
        } else if (event.key === 'ArrowLeft' && paginaActual > 1) {
            paginaAnterior();
        }
    }
});
