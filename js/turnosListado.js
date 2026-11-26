if (!estaLogueado()) {
    window.location.href = './login.html';
}

// Recuperar datos de localStorage
const turnos = JSON.parse(localStorage.getItem('turnos')) || [];
const mascotas = JSON.parse(localStorage.getItem('mascotas')) || [];
const veterinarios = JSON.parse(localStorage.getItem('veterinarios')) || [];

// Elementos del listado
const listadoTurnos = document.getElementById('listado-turnos');
const total = document.getElementById('total');

// Filtros
const filtroVeterinario = document.getElementById('filtroVeterinario');
const filtroFecha = document.getElementById('filtroFecha');
const botonLimpiarFiltros = document.getElementById('botonLimpiarFiltros');

//Exportar
const botonExportar = document.getElementById('botonExportar');

// Elementos del modal
const modalElemento = document.getElementById('modalEditarTurno');
const modalEditar = new bootstrap.Modal(modalElemento);

const formularioEditarTurno = document.getElementById('form-editar-turno');
const idTurnoEditar = document.getElementById('idTurnoEditar');
const veterinarioEditar = document.getElementById('veterinarioEditar');
const fechaEditar = document.getElementById('fechaEditar');
const horaEditar = document.getElementById('horaEditar');
const errorEdicion = document.getElementById('errorEdicion');

/* ---------- Utilidades ---------- */

// Evitar que los textos se interpreten como HTML
function escapar(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}

// Formatear fecha
function formatearFecha(fecha) {
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
}

// Buscar mascota por ID
function buscarMascota(id) {
    return mascotas.find((mascota) => mascota.idMascota === id);
}

// Buscar veterinario por ID
function buscarVeterinario(id) {
    return veterinarios.find((veterinario) => veterinario.idVeterinario === id);
}

// Guardar turnos
function guardarEnLocalStorage() {
    localStorage.setItem('turnos', JSON.stringify(turnos));
}

/* ---------- Filtros ---------- */

// Cargar veterinarios en el filtro
function cargarFiltroVeterinarios() {
    veterinarios.forEach((veterinario) => {
        filtroVeterinario.innerHTML += `
            <option value="${veterinario.idVeterinario}">
                ${escapar(veterinario.nombre)}
            </option>
        `;
    });
}

// Obtener turnos filtrados
function turnosFiltrados() {
    return turnos
        .filter((turno) =>
            !filtroVeterinario.value ||
            turno.idVeterinario === filtroVeterinario.value
        )
        .filter((turno) =>
            !filtroFecha.value ||
            turno.fecha === filtroFecha.value
        )
        .sort((a, b) =>
            (a.fecha + a.hora).localeCompare(b.fecha + b.hora)
        );
}

/* ---------- Renderizar listado ---------- */

function render() {
    const lista = turnosFiltrados();

    listadoTurnos.innerHTML = '';

    if (lista.length === 0) {
        listadoTurnos.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-secondary">
                    No hay turnos para mostrar.
                </td>
            </tr>
        `;
    }

    lista.forEach((turno) => {
        const mascota = buscarMascota(turno.idMascota);
        const veterinario = buscarVeterinario(turno.idVeterinario);

        listadoTurnos.innerHTML += `
            <tr>
                <td>${formatearFecha(turno.fecha)}</td>
                <td>${escapar(turno.hora)} hs.</td>
                <td>
                    ${mascota
                        ? escapar(mascota.nombreMascota)
                        : '<span class="text-secondary">Mascota eliminada</span>'}
                </td>
                <td>
                    ${veterinario
                        ? escapar(veterinario.nombre)
                        : '<span class="text-secondary">Veterinario eliminado</span>'}
                </td>
                <td>${escapar(turno.motivo)}</td>
                <td>
                    <div class="d-flex flex-wrap gap-2">
                        <button type="button"
                            class="btn btn-warning btn-sm"
                            onclick="editarTurno('${turno.idTurno}')">
                            Editar
                        </button>

                        <button type="button"
                            class="btn btn-danger btn-sm"
                            onclick="eliminarTurno('${turno.idTurno}')">
                            Eliminar
                        </button>

                        <button type="button"
                            class="btn btn-secondary btn-sm"
                            onclick="imprimirComprobante('${turno.idTurno}')">
                            Comprobante
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    total.textContent = lista.length;
}

/* ---------- Eliminar turno ---------- */

function eliminarTurno(id) {
    if (!confirm('¿Querés eliminar este turno?')) {
        return;
    }

    const indice = turnos.findIndex(
        (turno) => turno.idTurno === id
    );

    if (indice === -1) return;

    turnos.splice(indice, 1);

    guardarEnLocalStorage();
    render();
}

/* ---------- Generar horarios ---------- */

function generarHorarios(inicio, fin) {
    const horarios = [];

    let [hora, minutos] = inicio.split(':').map(Number);
    const [horaFin, minutosFin] = fin.split(':').map(Number);

    while (hora * 60 + minutos < horaFin * 60 + minutosFin) {
        horarios.push(
            `${String(hora).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`
        );

        minutos += 30;

        if (minutos === 60) {
            minutos = 0;
            hora++;
        }
    }

    return horarios;
}

// Horarios según el día de atención
function obtenerHorarios(fecha) {
    const dia = new Date(`${fecha}T12:00:00`).getDay();

    if (dia === 0) return [];

    if (dia === 6) {
        return generarHorarios('09:00', '12:00');
    }

    return [
        ...generarHorarios('08:00', '13:00'),
        ...generarHorarios('16:00', '20:00')
    ];
}

/* ---------- Editar turno ---------- */

// Abrir modal y cargar datos del turno
function editarTurno(id) {
    const turno = turnos.find(
        (turno) => turno.idTurno === id
    );

    if (!turno) return;

    idTurnoEditar.value = turno.idTurno;

    // Cargar fecha actual
    fechaEditar.value = turno.fecha;

    // Impedir seleccionar fechas anteriores a hoy
    const hoy = new Date();
    const fechaLocal = new Date(
        hoy.getTime() - hoy.getTimezoneOffset() * 60000
    ).toISOString().split('T')[0];

    fechaEditar.min = fechaLocal;

    // Cargar veterinarios
    veterinarioEditar.innerHTML = '';

    veterinarios.forEach((veterinario) => {
        veterinarioEditar.innerHTML += `
            <option value="${veterinario.idVeterinario}">
                ${escapar(veterinario.nombre)}
            </option>
        `;
    });

    veterinarioEditar.value = turno.idVeterinario;

    actualizarHorariosEdicion();

    errorEdicion.textContent = '';

    modalEditar.show();
}

// Actualizar horarios según el veterinario elegido
function actualizarHorariosEdicion() {
    const turno = turnos.find(
        (turno) => turno.idTurno === idTurnoEditar.value
    );

    if (!turno) return;

    const fecha = fechaEditar.value;
    const idVeterinario = veterinarioEditar.value;

    horaEditar.innerHTML = '';

    if (!fecha || !idVeterinario) {
        horaEditar.disabled = true;
        return;
    }

    const horarios = obtenerHorarios(fecha);

    const disponibles = horarios.filter((hora) => {
        return !turnos.some((otroTurno) =>
            otroTurno.idTurno !== turno.idTurno &&
            otroTurno.idVeterinario === idVeterinario &&
            otroTurno.fecha === fecha &&
            otroTurno.hora === hora
        );
    });

    // Conservar el horario actual si sigue disponible
    if (
        fecha === turno.fecha &&
        idVeterinario === turno.idVeterinario &&
        !disponibles.includes(turno.hora)
    ) {
        disponibles.push(turno.hora);
    }

    disponibles.sort();

    if (disponibles.length === 0) {
        horaEditar.innerHTML = `
            <option value="">No hay horarios disponibles</option>
        `;
        horaEditar.disabled = true;
        return;
    }

    horaEditar.disabled = false;

    horaEditar.innerHTML = `
        <option value="">Seleccioná un horario</option>
    `;

    disponibles.forEach((hora) => {
        horaEditar.innerHTML += `
            <option value="${hora}">${hora} hs.</option>
        `;
    });

    if (
        fecha === turno.fecha &&
        idVeterinario === turno.idVeterinario
    ) {
        horaEditar.value = turno.hora;
    }
}

// Actualizar horarios cuando cambia el veterinario
veterinarioEditar.addEventListener('change', actualizarHorariosEdicion);
fechaEditar.addEventListener('change', actualizarHorariosEdicion);

// Guardar edición
formularioEditarTurno.addEventListener('submit', (e) => {
    e.preventDefault();

    const turno = turnos.find(
        (turno) => turno.idTurno === idTurnoEditar.value
    );

    if (!turno) return;

    const nuevaFecha = fechaEditar.value;
    const nuevoVeterinario = veterinarioEditar.value;
    const nuevaHora = horaEditar.value;

    const hoy = new Date();
    const fechaLocal = new Date(
        hoy.getTime() - hoy.getTimezoneOffset() * 60000
    ).toISOString().split('T')[0];

    if (nuevaFecha < fechaLocal) {
        errorEdicion.textContent = 'No podés seleccionar una fecha pasada.';
        return;
    }

    if (!nuevaHora) {
        errorEdicion.textContent = 'Seleccioná un horario disponible.';
        return;
    }

    const ocupado = turnos.some((otroTurno) =>
        otroTurno.idTurno !== turno.idTurno &&
        otroTurno.idVeterinario === nuevoVeterinario &&
        otroTurno.fecha === nuevaFecha &&
        otroTurno.hora === nuevaHora
    );

    if (ocupado) {
        errorEdicion.textContent =
            'Ese veterinario ya tiene un turno en esa fecha y horario.';
        return;
    }

    // Modificar los tres datos
    turno.fecha = nuevaFecha;
    turno.idVeterinario = nuevoVeterinario;
    turno.hora = nuevaHora;

    guardarEnLocalStorage();
    render();

    modalEditar.hide();
});

// Limpiar el formulario al cerrar el modal
modalElemento.addEventListener('hidden.bs.modal', () => {
    formularioEditarTurno.reset();
    horaEditar.innerHTML = '';
    horaEditar.disabled = false;
    fechaEditar.value = '';
    errorEdicion.textContent = '';
});

/* ---------- Comprobante ---------- */

function imprimirComprobante(id) {
    const turno = turnos.find(
        (turno) => turno.idTurno === id
    );

    if (!turno) return;

    const mascota = buscarMascota(turno.idMascota);
    const veterinario = buscarVeterinario(turno.idVeterinario);

    const ventana = window.open('', '_blank', 'width=600,height=700');

    if (!ventana) {
        alert('Permití las ventanas emergentes para imprimir el comprobante.');
        return;
    }

    ventana.document.write(`
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>Comprobante de turno</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; color: #222; }
                h1 { margin-bottom: 0; }
                h2 { margin-top: 4px; font-weight: normal; color: #555; }
                table { width: 100%; border-collapse: collapse; margin-top: 24px; }
                td { padding: 10px; border-bottom: 1px solid #ddd; }
                td:first-child { font-weight: bold; width: 35%; }
                p { margin-top: 32px; font-size: 14px; color: #555; }
            </style>
        </head>
        <body>
            <h1>Veterinaria La Mary</h1>
            <h2>Comprobante de turno</h2>

            <table>
                <tr><td>Mascota</td><td>${mascota ? escapar(mascota.nombreMascota) : '-'}</td></tr>
                <tr><td>Dueño</td><td>${mascota ? escapar(mascota.nombreDuenio) : '-'}</td></tr>
                <tr><td>Veterinario</td><td>${veterinario ? escapar(veterinario.nombre) : '-'}</td></tr>
                <tr><td>Fecha</td><td>${formatearFecha(turno.fecha)}</td></tr>
                <tr><td>Hora</td><td>${escapar(turno.hora)} hs.</td></tr>
                <tr><td>Motivo</td><td>${escapar(turno.motivo)}</td></tr>
                <tr><td>Observaciones</td><td>${escapar(turno.observaciones || '-')}</td></tr>
            </table>

            <p>Av. Ramirez 1234, Concordia, Entre Ríos. Presentá este comprobante el día del turno.</p>
        </body>
        </html>
    `);

    ventana.document.close();
    ventana.focus();
    ventana.print();
}

/* ---------- Eventos de filtros ---------- */

filtroVeterinario.addEventListener('change', render);
filtroFecha.addEventListener('change', render);

botonLimpiarFiltros.addEventListener('click', () => {
    filtroVeterinario.value = '';
    filtroFecha.value = '';
    render();
});


/* ---------- Exportar ----------*/
function exportarTurnos() {
    const lista = turnosFiltrados();

    if (lista.length === 0) {
        alert('No hay turnos para exportar.');
        return;
    }

    // Preparar los encabezados
    const encabezados = [
        'Fecha',
        'Hora',
        'Mascota',
        'Dueño',
        'Veterinario',
        'Motivo',
        'Observaciones'
    ];

    const filas = lista.map((turno) => {
        const mascota = buscarMascota(turno.idMascota);
        const veterinario = buscarVeterinario(turno.idVeterinario);

        return [
            formatearFecha(turno.fecha),
            turno.hora,
            mascota ? mascota.nombreMascota : 'Mascota eliminada',
            mascota ? mascota.nombreDuenio : '-',
            veterinario ? veterinario.nombre : 'Veterinario eliminado',
            turno.motivo,
            turno.observaciones || '-'
        ];
    });

    // Convertir los datos a formato CSV
    const contenido = [encabezados, ...filas]
        .map((fila) =>
            fila.map((dato) =>
                `"${String(dato ?? '').replace(/"/g, '""')}"`
            ).join(';')
        )
        .join('\n');

    // Crear el archivo
    const archivo = new Blob(
        ['\uFEFF' + contenido],
        { type: 'text/csv;charset=utf-8;' }
    );

    const enlace = document.createElement('a');
    const url = URL.createObjectURL(archivo);

    enlace.href = url;
    enlace.download = 'listado-turnos.csv';
    enlace.click();

    URL.revokeObjectURL(url);
}

botonExportar.addEventListener('click', exportarTurnos);

/* ---------- Inicio ---------- */

cargarFiltroVeterinarios();
render();