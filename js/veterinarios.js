if (!estaLogueado()) {
    window.location.href = './login.html';
}

// Recuperar los datos guardados
const veterinarios = JSON.parse(localStorage.getItem('veterinarios')) || [];
// Obtener elementos del HTML
const listadoProfesionales = document.getElementById('listado-profesionales');
const total = document.getElementById('total');
const formulario = document.getElementById('form-veterinarios');
const formularioEditar = document.getElementById('form-editar');
const modalEditar = new bootstrap.Modal(document.getElementById('modal-editar'));
let idVeterinarioEditar;

function eliminarProfesional(id) {
    if (!confirm('¿Seguro que quiere eliminarlo?')) {
        return; 
    }
    
    const indice = veterinarios.findIndex((veterinario) => veterinario.idVeterinario === id);
    veterinarios.splice(indice,1);
    guardarEnLocalStorage();
    render(); 

}

function editarProfesional(id) {
    idVeterinarioEditar = id;

    const veterinario = veterinarios.find((veterinario) => veterinario.idVeterinario === id);

    document.getElementById('editarMatricula').value = veterinario.matricula;
    document.getElementById('editarNombre').value = veterinario.nombre;
    document.getElementById('editarEspecializacion').value = veterinario.especializacion;
    document.getElementById('editarValorConsulta').value = veterinario.valorConsulta;
    
       modalEditar.show();

}

function render() {
    listadoProfesionales.innerHTML = '';
    veterinarios.forEach( (veterinario) => {
        listadoProfesionales.innerHTML  += `
            <tr>
                <td>${veterinario.matricula}</td>
                <td>${veterinario.nombre}</td>
                <td>${veterinario.especializacion}</td>
                <td>$${veterinario.valorConsulta}</td>
                <td>
                    <button class ="btn btn-danger btn-sm" onclick="eliminarProfesional('${veterinario.idVeterinario}')">
                        Eliminar
                    </button> 
                    <button class ="btn btn-warning btn-sm" onclick="editarProfesional('${veterinario.idVeterinario}')">
                        Editar
                    </button> 
                
                </td>
            
            </tr>

        `
    } );

    total.textContent = veterinarios.length;
}

render();

function guardarEnLocalStorage() {
    localStorage.setItem('veterinarios',JSON.stringify(veterinarios))
    
}

formulario.addEventListener('submit', (e) => {
    e.preventDefault();
    const datos = new FormData(formulario);
    const nuevoVeterinario = {
        idVeterinario: crypto.randomUUID(),
        matricula: Number (datos.get('matricula')),
        nombre: datos.get('nombre').trim(),
        especializacion: datos.get('especializacion'),
        valorConsulta: parseFloat (datos.get('valorConsulta')),

    }
    
    veterinarios.push(nuevoVeterinario);

    guardarEnLocalStorage();

    render();

    formulario.reset();

})

formularioEditar.addEventListener('submit',(e) => {
    e.preventDefault();
    const datos = new FormData(formularioEditar);
    const veterinario = veterinarios.find((veterinario) => veterinario.idVeterinario === idVeterinarioEditar);
    veterinario.matricula = Number (datos.get('editarMatricula'));
    veterinario.nombre = datos.get('editarNombre').trim();
    veterinario.especializacion = datos.get('editarEspecializacion').trim();
    veterinario.valorConsulta = parseFloat (datos.get('editarValorConsulta'));

    guardarEnLocalStorage();
    render();
    modalEditar.hide()

})