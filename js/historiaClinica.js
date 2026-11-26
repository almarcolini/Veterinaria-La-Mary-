if (!estaLogueado()) {
    window.location.href = './login.html';
}

const consultas = JSON.parse(localStorage.getItem('historiasClinicas')) || [];
const mascotas = JSON.parse(localStorage.getItem('mascotas')) || [];
const veterinarios = JSON.parse(localStorage.getItem('veterinarios')) || [];

const listadoConsultas = document.getElementById('listado-consultas');
const total = document.getElementById('total');
const formulario = document.getElementById('form-consulta');
const mensajeError = document.getElementById('mensajeError');
const aviso = document.getElementById('aviso');
const botonAgregar = document.getElementById('botonAgregarConsulta');

const selectMascota = document.getElementById('mascota');
const selectVeterinario = document.getElementById('veterinario');
const inputFecha = document.getElementById('fecha');
const inputPeso = document.getElementById('peso');
const filtroMascota = document.getElementById('filtroMascota');

const modalHistorial = new bootstrap.Modal(document.getElementById('modal-historial'));
const tituloHistorial = document.getElementById('titulo-historial');
const datosMascota = document.getElementById('datos-mascota');
const listaHistorial = document.getElementById('lista-historial');

/* ---------- Utilidades ---------- */

// Evita que el texto escrito por el usuario se interprete como HTML
function escapar(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}

function fechaDeHoy() {
    const ahora = new Date();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    return `${ahora.getFullYear()}-${mes}-${dia}`;
}

function formatearFecha(fecha) {
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
}

function buscarMascota(id) {
    return mascotas.find((mascota) => mascota.idMascota === id);
}

function buscarVeterinario(id) {
    return veterinarios.find((veterinario) => veterinario.idVeterinario === id);
}

function guardarEnLocalStorage() {
    localStorage.setItem('historiasClinicas', JSON.stringify(consultas));
}

// Más reciente primero
function ordenarPorFecha(lista) {
    return lista.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

/* ---------- Selects y avisos ---------- */

function cargarSelects() {
    selectMascota.innerHTML = '<option value="" disabled selected>Seleccioná una mascota</option>';
    filtroMascota.innerHTML = '<option value="">Todas las mascotas</option>';
    mascotas.forEach((mascota) => {
        const opcion = `<option value="${mascota.idMascota}">${escapar(mascota.nombreMascota)} (dueño: ${escapar(mascota.nombreDuenio)})</option>`;
        selectMascota.innerHTML += opcion;
        filtroMascota.innerHTML += opcion;
    });

    selectVeterinario.innerHTML = '<option value="" disabled selected>Seleccioná un veterinario</option>';
    veterinarios.forEach((veterinario) => {
        selectVeterinario.innerHTML += `
            <option value="${veterinario.idVeterinario}">${escapar(veterinario.nombre)} - ${escapar(veterinario.especializacion)}</option>
        `;
    });

    const faltantes = [];
    if (mascotas.length === 0) faltantes.push('una mascota');
    if (veterinarios.length === 0) faltantes.push('un veterinario');

    if (faltantes.length > 0) {
        aviso.textContent = `Para registrar una consulta primero tenés que cargar ${faltantes.join(' y ')}.`;
        aviso.classList.remove('d-none');
        botonAgregar.disabled = true;
    }
}

/* ---------- Listado ---------- */

function render() {
    const lista = ordenarPorFecha(
        consultas.filter((consulta) => !filtroMascota.value || consulta.idMascota === filtroMascota.value)
    );

    listadoConsultas.innerHTML = '';

    if (lista.length === 0) {
        listadoConsultas.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-secondary">Todavía no hay consultas registradas.</td>
            </tr>
        `;
    }

    lista.forEach((consulta) => {
        const mascota = buscarMascota(consulta.idMascota);
        const veterinario = buscarVeterinario(consulta.idVeterinario);

        listadoConsultas.innerHTML += `
            <tr>
                <td>${formatearFecha(consulta.fecha)}</td>
                <td>${mascota ? escapar(mascota.nombreMascota) : '<span class="text-secondary">Mascota eliminada</span>'}</td>
                <td>${veterinario ? escapar(veterinario.nombre) : '<span class="text-secondary">Veterinario eliminado</span>'}</td>
                <td>${escapar(consulta.motivo)}</td>
                <td>${escapar(consulta.diagnostico)}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="verHistorial('${consulta.idMascota}')">
                        Ver historial
                    </button>
                </td>
            </tr>
        `;
    });

    total.textContent = lista.length;
}

/* ---------- Historial completo de una mascota ---------- */

function verHistorial(idMascota) {
    const mascota = buscarMascota(idMascota);
    const historial = ordenarPorFecha(consultas.filter((consulta) => consulta.idMascota === idMascota));

    tituloHistorial.textContent = mascota
        ? `Historial completo de ${mascota.nombreMascota}`
        : 'Historial completo';

    datosMascota.innerHTML = mascota
        ? `
            <p class="mb-1"><strong>Dueño:</strong> ${escapar(mascota.nombreDuenio)}</p>
            <p class="mb-1"><strong>Especie:</strong> ${escapar(mascota.especie)} | <strong>Color:</strong> ${escapar(mascota.color)}</p>
            <p class="mb-0"><strong>Edad:</strong> ${mascota.edad} | <strong>Peso registrado:</strong> ${mascota.peso} kg</p>
        `
        : '<p class="mb-0 text-secondary">Esta mascota fue eliminada del sistema.</p>';

    listaHistorial.innerHTML = '';

    historial.forEach((consulta) => {
        const veterinario = buscarVeterinario(consulta.idVeterinario);

        listaHistorial.innerHTML += `
            <div class="card mb-3">
                <div class="card-header d-flex justify-content-between">
                    <strong>${formatearFecha(consulta.fecha)}</strong>
                    <span>${veterinario ? escapar(veterinario.nombre) : 'Veterinario eliminado'}</span>
                </div>
                <div class="card-body">
                    <p class="mb-1"><strong>Motivo:</strong> ${escapar(consulta.motivo)}</p>
                    <p class="mb-1"><strong>Diagnóstico:</strong> ${escapar(consulta.diagnostico)}</p>
                    <p class="mb-1"><strong>Tratamiento:</strong> ${escapar(consulta.tratamiento)}</p>
                    ${consulta.medicacion ? `<p class="mb-1"><strong>Medicación:</strong> ${escapar(consulta.medicacion)}</p>` : ''}
                    ${consulta.peso !== null ? `<p class="mb-1"><strong>Peso:</strong> ${consulta.peso} kg</p>` : ''}
                    ${consulta.temperatura !== null ? `<p class="mb-1"><strong>Temperatura:</strong> ${consulta.temperatura} °C</p>` : ''}
                    ${consulta.proximoControl ? `<p class="mb-1"><strong>Próximo control:</strong> ${formatearFecha(consulta.proximoControl)}</p>` : ''}
                    ${consulta.observaciones ? `<p class="mb-0"><strong>Observaciones:</strong> ${escapar(consulta.observaciones)}</p>` : ''}
                </div>
            </div>
        `;
    });

    if (historial.length === 0) {
        listaHistorial.innerHTML = '<p class="text-secondary">Esta mascota no tiene consultas registradas.</p>';
    }

    modalHistorial.show();
}

/* ---------- Eventos ---------- */

// Al elegir la mascota se sugiere el último peso registrado
selectMascota.addEventListener('change', () => {
    const mascota = buscarMascota(selectMascota.value);
    if (mascota) inputPeso.value = mascota.peso;
});

filtroMascota.addEventListener('change', render);

formulario.addEventListener('submit', (e) => {
    e.preventDefault();
    mensajeError.textContent = '';

    const datos = new FormData(formulario);
    const peso = datos.get('peso');
    const temperatura = datos.get('temperatura');

    const nuevaConsulta = {
        idConsulta: crypto.randomUUID(),
        idMascota: datos.get('mascota'),
        idVeterinario: datos.get('veterinario'),
        fecha: datos.get('fecha'),
        motivo: datos.get('motivo').trim(),
        diagnostico: datos.get('diagnostico').trim(),
        tratamiento: datos.get('tratamiento').trim(),
        medicacion: datos.get('medicacion').trim(),
        peso: peso === '' ? null : parseFloat(peso),
        temperatura: temperatura === '' ? null : parseFloat(temperatura),
        proximoControl: datos.get('proximoControl'),
        observaciones: datos.get('observaciones').trim()
    };

    if (nuevaConsulta.proximoControl && nuevaConsulta.proximoControl <= nuevaConsulta.fecha) {
        mensajeError.textContent = 'El próximo control tiene que ser posterior a la fecha de la consulta.';
        return;
    }

    consultas.push(nuevaConsulta);
    guardarEnLocalStorage();
    render();

    formulario.reset();
    selectMascota.value = '';
    selectVeterinario.value = '';
});

/* ---------- Inicio ---------- */

inputFecha.max = fechaDeHoy();
cargarSelects();
render();
