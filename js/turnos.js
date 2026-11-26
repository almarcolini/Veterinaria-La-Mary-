if (!estaLogueado()) {
    window.location.href = './login.html';
}

// Recuperar los datos guardados
const mascotas = JSON.parse(localStorage.getItem('mascotas')) || [];
const veterinarios = JSON.parse(localStorage.getItem('veterinarios')) || [];
const turnos = JSON.parse(localStorage.getItem('turnos')) || [];

// Obtener elementos del HTML
const formulario = document.getElementById('form-turno');
const selectProfesional = document.getElementById('profesional');
const selectMascota = document.getElementById('mascota');
const datosMascotaNueva = document.getElementById('datos-mascota-nueva');
const selectFecha = document.getElementById('fecha');
const selectHora = document.getElementById('hora');
const nombreDuenio = document.getElementById('nombreDuenio');
const nombreContacto = document.getElementById('nombreContacto');

// Cargar profesionales en el selector
veterinarios.forEach((veterinario) => {
    selectProfesional.innerHTML += `
        <option value="${veterinario.idVeterinario}">
            ${veterinario.nombre}
        </option>
    `;
});

// Cargar mascotas en el selector
function cargarMascotas() {
    mascotas.forEach((mascota) => {
        selectMascota.innerHTML += `
            <option value="${mascota.idMascota}">
                ${mascota.nombreMascota} - ${mascota.nombreDuenio}
            </option>
        `;
    });
}

cargarMascotas();

// Establecer como fecha mínima el día de hoy
const hoy = new Date();
const fechaLocal = new Date(
    hoy.getTime() - hoy.getTimezoneOffset() * 60000
).toISOString().split('T')[0];

selectFecha.min = fechaLocal;


// Mostrar u ocultar los campos para registrar una mascota
selectMascota.addEventListener('change', () => {

    const registrarNueva = selectMascota.value === 'nueva';

    datosMascotaNueva.classList.toggle('d-none', !registrarNueva);

    // Los campos de mascota nueva son obligatorios solamente cuando se selecciona esa opción.
    const camposMascota = datosMascotaNueva.querySelectorAll('input, select');

    camposMascota.forEach((campo) => {
        campo.required = registrarNueva; //Es decir, true
    });

    if (registrarNueva) {
        nombreContacto.value = nombreDuenio.value;
    } else {
        const mascotaSeleccionada = mascotas.find(
            (mascota) => mascota.idMascota === selectMascota.value
        );

        nombreContacto.value = mascotaSeleccionada
            ? mascotaSeleccionada.nombreDuenio
            : '';
    }
});


// Si se escribe el nombre del dueño de una mascota nueva,
// se completa también en los datos de contacto.
nombreDuenio.addEventListener('input', () => {
    if (selectMascota.value === 'nueva') {
        nombreContacto.value = nombreDuenio.value;
    }
});


// Generar horarios disponibles
function generarHorarios(inicio, fin) {

    const horarios = [];
    let [hora, minutos] = inicio.split(':').map(Number);

    const [horaFin, minutosFin] = fin.split(':').map(Number);
    const minutosFinales = horaFin * 60 + minutosFin;

    while (hora * 60 + minutos < minutosFinales) {

        const horario = `${String(hora).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`;

        horarios.push(horario);

        minutos += 30;

        if (minutos === 60) {
            minutos = 0;
            hora++;
        }
    }

    return horarios;
}


// Obtener los horarios de atención según el día
function obtenerHorarios(fecha) {

    const dia = new Date(`${fecha}T12:00:00`).getDay();

    if (dia === 0) {
        return [];
    }

    if (dia === 6) {
        return generarHorarios('09:00', '12:00');
    }

    return [
        ...generarHorarios('08:00', '13:00'),
        ...generarHorarios('16:00', '20:00')
    ];
}


// Actualizar el selector de horarios
function actualizarHorarios() {

    const fecha = selectFecha.value;
    const idVeterinario = selectProfesional.value;

    selectHora.innerHTML = '';

    if (!fecha || !idVeterinario) {
        selectHora.disabled = true;
        selectHora.innerHTML = `
            <option value="">Primero seleccioná un profesional y una fecha</option>
        `;
        return;
    }

    const horarios = obtenerHorarios(fecha);

    // Buscar los horarios que ya tiene ocupados ese profesional
    const horariosOcupados = turnos
        .filter((turno) =>
            turno.idVeterinario === idVeterinario &&
            turno.fecha === fecha
        )
        .map((turno) => turno.hora);

    // Dejar solamente los horarios disponibles
    const horariosDisponibles = horarios.filter(
        (horario) => !horariosOcupados.includes(horario)
    );

    selectHora.disabled = false;

    if (horariosDisponibles.length === 0) {
        selectHora.innerHTML = `
            <option value="">No hay horarios disponibles</option>
        `;
        selectHora.disabled = true;
        return;
    }

    selectHora.innerHTML = `
        <option value="">Seleccioná un horario</option>
    `;

    horariosDisponibles.forEach((horario) => {
        selectHora.innerHTML += `
            <option value="${horario}">${horario}</option>
        `;
    });
}


// Actualizar horarios cuando cambia el profesional o la fecha
selectProfesional.addEventListener('change', actualizarHorarios);
selectFecha.addEventListener('change', actualizarHorarios);


// Guardar los datos
function guardarEnLocalStorage() {
    localStorage.setItem('mascotas', JSON.stringify(mascotas));
    localStorage.setItem('turnos', JSON.stringify(turnos));
}


// Registrar turno
formulario.addEventListener('submit', (e) => {

    e.preventDefault();

    let idMascota;

    // Si se registra una mascota nueva, primero se guarda
    if (selectMascota.value === 'nueva') {

        const datos = new FormData(formulario);

        const nuevaMascota = {
            idMascota: crypto.randomUUID(),
            nombreMascota: datos.get('nombreMascota').trim(),
            nombreDuenio: datos.get('nombreDuenio').trim(),
            especie: datos.get('especie'),
            color: datos.get('color').trim(),
            edad: parseInt(datos.get('edad')),
            peso: parseFloat(datos.get('peso'))
        };

        mascotas.push(nuevaMascota);
        idMascota = nuevaMascota.idMascota;

    } else {
        idMascota = selectMascota.value;
    }

    // Crear el objeto del turno
    const nuevoTurno = {
        idTurno: crypto.randomUUID(), // le crea un valor unico aleatorico
        idMascota: idMascota,
        idVeterinario: selectProfesional.value,
        fecha: selectFecha.value,
        hora: selectHora.value,
        motivo: document.getElementById('motivo').value.trim(),
        nombreDuenio: nombreContacto.value.trim(),
        telefono: document.getElementById('telefono').value.trim(),
        estado: 'Pendiente'
    };

    turnos.push(nuevoTurno);

    guardarEnLocalStorage();

    alert('¡El turno se registró correctamente!');

    formulario.reset();

    datosMascotaNueva.classList.add('d-none');

    datosMascotaNueva.querySelectorAll('input, select').forEach((campo) => {
        campo.required = false;
    });

    cargarMascotas();
    actualizarHorarios();
});