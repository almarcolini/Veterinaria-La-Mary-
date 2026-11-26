// Recuperar los datos guardados
const veterinarios = JSON.parse(localStorage.getItem('veterinarios')) || [];
// Obtener elementos del HTML
const listadoProfesionales = document.getElementById('listado-profesionales');

function render() {
    listadoProfesionales.innerHTML = '';

    veterinarios.forEach((veterinario) => {
        listadoProfesionales.innerHTML += `
            <tr>
                <td>${veterinario.nombre}</td>
                <td>${veterinario.especializacion}</td>
                <td>MP ${veterinario.matricula}</td>
            </tr>
        `;
    });
}

render();
