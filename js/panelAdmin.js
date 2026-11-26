if (!estaLogueado()) {
    window.location.href = './login.html';
}

// Recuperar los datos guardados

const mascotas = JSON.parse(localStorage.getItem('mascotas')) || [];

// Obtener elementos del HTML
document.getElementById('nombre-usuario').textContent = sessionStorage.getItem('usuario');
document.getElementById('total-mascotas').textContent = mascotas.length + ' registradas';
