const listaItems = document.querySelector('#navegacion .navbar-nav');

if (estaLogueado()) {
    listaItems.innerHTML += `

        <li class="nav-item">
            <a class="nav-link ${window.location.pathname.includes('panelAdmin.html') ? 'active' : ''}" href="../pages/panelAdmin.html"> Panel </a>
        </li>
        <li>
            <button class="btn btn-warning fw-bold px-3 py-2 text-nowrap ms-md-3 mt-3 mt-md-0" onclick="cerrarSesion()"> Cerrar sesión </button>
        </li>
    `;

    document.getElementById('link-login').remove()
}

                    