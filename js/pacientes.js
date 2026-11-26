if (!estaLogueado()) {
    window.location.href = './login.html';
}
// Recuperar los datos guardados
const mascotas = JSON.parse(localStorage.getItem('mascotas')) || [];
// Obtener elementos del HTML
const listadoMascotas = document.getElementById('listado-mascotas');
const total = document.getElementById('total');
const formulario = document.getElementById('form-mascota');
const formularioEditar = document.getElementById('form-editar');
// Crea Objeto modal
const modalEditar = new bootstrap.Modal(document.getElementById('modal-editar'));
let idMascotaEditar;

function eliminarMascota(id) {
    if (!confirm('¿Seguro que quiere eliminarlo?')) {
        return; 
    }

    const indice = mascotas.findIndex((mascota) => mascota.idMascota === id);
    mascotas.splice(indice,1);
    guardarEnLocalStorage();
    render(); 

}

function editarMascota(id) {
    idMascotaEditar = id;

    const mascota = mascotas.find((mascota) => mascota.idMascota === id);

    document.getElementById('editarNombreMascota').value = mascota.nombreMascota;
    document.getElementById('editarNombreDuenio').value = mascota.nombreDuenio;
    document.getElementById('editarEspecie').value = mascota.especie;
    document.getElementById('editarColor').value = mascota.color;
    document.getElementById('editarEdad').value = mascota.edad;
    document.getElementById('editarPeso').value = mascota.peso;

    modalEditar.show();
}

function render() {
    listadoMascotas.innerHTML = '';
    mascotas.forEach( (mascota) => {
        listadoMascotas.innerHTML  += `
            <tr>
                <td>${mascota.nombreMascota}</td>
                <td>${mascota.nombreDuenio}</td>
                <td>${mascota.especie}</td>
                <td>${mascota.color}</td>
                <td>${mascota.edad}</td>
                <td>${mascota.peso}</td>
                <td>
                    <button class ="btn btn-danger btn-sm" onclick="eliminarMascota('${mascota.idMascota}')">
                        Eliminar
                    </button> 
                    <button class ="btn btn-warning btn-sm" onclick="editarMascota('${mascota.idMascota}')">
                        Editar
                    </button> 
                
                </td>
            
            </tr>

        `
    } );

    total.textContent = mascotas.length;
}

render();

function guardarEnLocalStorage() {
    localStorage.setItem('mascotas',JSON.stringify(mascotas))
    
}

formulario.addEventListener('submit', (e) => {
    e.preventDefault();
    const datos = new FormData(formulario);
    const nuevaMascota = {
        idMascota: crypto.randomUUID(),
        nombreMascota: datos.get('nombreMascota').trim(),
        nombreDuenio: datos.get('nombreDuenio').trim(),
        especie: datos.get('especie'),
        color: datos.get('color').trim(),
        edad: parseInt(datos.get('edad')),
        peso: parseFloat(datos.get('peso')),
    }
    
    mascotas.push(nuevaMascota);

    guardarEnLocalStorage();

    render();

    formulario.reset();
})

formularioEditar.addEventListener('submit',(e) => {
    e.preventDefault();
    const datos = new FormData(formularioEditar);
    const mascota = mascotas.find((mascota) => mascota.idMascota === idMascotaEditar);
    mascota.nombreMascota = datos.get('editarNombreMascota').trim();
    mascota.nombreDuenio = datos.get('editarNombreDuenio').trim();
    mascota.especie = datos.get('editarEspecie');
    mascota.color = datos.get('editarColor').trim();
    mascota.edad = Number(datos.get('editarEdad'));
    mascota.peso = parseFloat(datos.get('editarPeso'));

    guardarEnLocalStorage();
    render();
    modalEditar.hide()
})