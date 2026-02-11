// Clase Usuario para manejar la información de usuarios
class Usuario {
    constructor(nombre, email, usuario, password) {
        this.id = Date.now() + Math.random().toString(36).substr(2, 9);
        this.nombre = nombre;
        this.email = email;
        this.usuario = usuario;
        this.password = password;
        this.fechaRegistro = new Date().toISOString();
    }
}

// Clase Pelicula para manejar la información de películas
class Pelicula {
    constructor(titulo, genero, director, ano, calificacion, descripcion, imagen) {
        this.id = Date.now() + Math.random().toString(36).substr(2, 9);
        this.titulo = titulo;
        this.genero = genero;
        this.director = director;
        this.ano = ano;
        this.calificacion = parseFloat(calificacion);
        this.descripcion = descripcion;
        this.imagen = imagen;
        this.fechaAgregado = new Date().toISOString();
    }
}

// Estado global de la aplicación
let currentUser = null;
let peliculas = [];
let busquedaActual = '';
let generoActual = '';

// Datos iniciales para pruebas
const usuariosIniciales = [
    { nombre: 'Admin', email: 'admin@cineflix.com', usuario: 'admin', password: 'admin123' },
    { nombre: 'Usuario', email: 'usuario@cineflix.com', usuario: 'usuario', password: '1234' },
    { nombre: 'Demo', email: 'demo@cineflix.com', usuario: 'demo', password: 'demo' }
];

const peliculasIniciales = [
    {
        titulo: 'Mr.Nobody',
        genero: 'Ciencia Ficción',
        director: 'Jaco Van Dormael',
        ano: 2010,
        calificacion: 9.2,
        descripcion: 'En 2092, el último humano mortal en la Tierra reflexiona sobre su largo pasado y piensa en las vidas que él pudo haber llevado.',
        imagen: 'https://m.media-amazon.com/images/M/MV5BMTg4ODkzMDQ3Nl5BMl5BanBnXkFtZTgwNTEwMTkxMDE@._V1_.jpg'
    },
    {
        titulo: 'Cuestion de tiempo',
        genero: 'Comedia',
        director: 'Ricard Curtis',
        ano: 2013,
        calificacion: 9.5,
        descripcion: 'Comedia romántica sobre un joven que descubre que puede viajar en el tiempo y usa ese don para mejorar su vida amorosa. A lo largo de la historia aprende que no puede cambiarlo todo y que lo más importante es disfrutar cada momento con las personas que ama.',
        imagen: 'https://m.media-amazon.com/images/M/MV5BYzlhZjc2NTYtMTUxYS00ZWIzLWIwOWEtYmNhZWM1MGQ3MjczXkEyXkFqcGc@._V1_.jpg'
    },
    {
        titulo: 'El club de la pelea',
        genero: 'Acción',
        director: 'David Fincher',
        ano: 1999,
        calificacion: 9.7,
        descripcion: 'Un empleado de oficina insomne, harto de su vida, se cruza con un vendedor peculiar. Ambos crean un club de lucha clandestino como forma de terapia y, poco a poco, la organización crece y sus objetivos toman otro rumbo.',
        imagen: 'https://salaequis.es/wp-content/uploads/2022/10/1yWmCAIGSVNuTOGyz9F48W9g1Ux.jpeg'
    },
    {
        titulo: 'Martyrs',
        genero: 'Terror',
        director: 'Pascal Laugier',
        ano: 2008,
        calificacion: 5.5,
        descripcion: 'Película de terror francesa sobre dos jóvenes que buscan venganza por un trauma del pasado. La historia se convierte en un relato extremo sobre el sufrimiento y los límites humanos.',
        imagen: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAmhunzd1a1YN0KUcRm8AUMYw7n1VKoGHMAg&s'
    },
    {
        titulo: 'La ballena',
        genero: 'Drama',
        director: 'Darren Aronofsky',
        ano: 2022,
        calificacion: 9.0,
        descripcion: 'Un profesor de inglés solitario que sufre obesidad mórbida, intenta restablecer el contacto con su hija en busca de perdón.',
        imagen: 'https://pics.filmaffinity.com/La_ballena_The_Whale-281090630-large.jpg'
    },
    {
        titulo: 'Forrest Gump',
        genero: 'Drama',
        director: 'Robert Zemeckis',
        ano: 1994,
        calificacion: 9.1,
        descripcion: 'Joven sureño, tenaz e inocente, es protagonista de acontecimientos cruciales en la historia de los Estados Unidos.',
        imagen: 'https://image.tmdb.org/t/p/w500/saHP97rTPS5eLmrLQEcANmKrsFl.jpg'
    },
    {
        titulo: 'Sin novedad en el frente',
        genero: 'Acción',
        director: 'Edward Berger',
        ano: 2022,
        calificacion: 9.3,
        descripcion: 'Joven de 17 años, se une al Frente Occidental en la Primera Guerra Mundial, pero su entusiasmo inicial se ve truncado por la sombría realidad de la vida en las trincheras.',
        imagen: 'https://es.web.img3.acsta.net/pictures/22/10/04/15/28/0809302.jpg'
    }
];

// ==================== INICIALIZACIÓN ====================
function inicializarApp() {
    console.log('Inicializando aplicación...');
    
    // Inicializar localStorage si está vacío
    if (!localStorage.getItem('usuarios')) {
        localStorage.setItem('usuarios', JSON.stringify(usuariosIniciales));
        console.log('Usuarios iniciales cargados');
    }
    
    if (!localStorage.getItem('peliculas')) {
        localStorage.setItem('peliculas', JSON.stringify(peliculasIniciales));
        console.log('Películas iniciales cargadas');
    }
    
    // Verificar si hay sesión activa
    const sesionActiva = localStorage.getItem('currentUser');
    if (sesionActiva) {
        try {
            currentUser = JSON.parse(sesionActiva);
            mostrarApp();
        } catch (e) {
            console.error('Error al cargar sesión:', e);
            localStorage.removeItem('currentUser');
        }
    }
    
    cargarPeliculas();
    inicializarEventos();
}

// ==================== EVENTOS ====================
function inicializarEventos() {
    console.log('Inicializando eventos...');
    
    // Eventos de autenticación
    const formLogin = document.getElementById('formLogin');
    const formRegistro = document.getElementById('formRegistro');
    const btnLogout = document.getElementById('btnLogout');
    const btnLogin = document.getElementById('btnLogin');
    const linkLogin = document.getElementById('linkLogin');
    
    if (formLogin) {
        formLogin.addEventListener('submit', (e) => {
            e.preventDefault();
            manejarLogin();
        });
    }
    
    if (formRegistro) {
        formRegistro.addEventListener('submit', (e) => {
            e.preventDefault();
            manejarRegistro();
        });
    }
    
    if (btnLogout) {
        btnLogout.addEventListener('click', manejarLogout);
    }
    
    if (btnLogin) {
        btnLogin.addEventListener('click', mostrarLogin);
    }
    
    if (linkLogin) {
        linkLogin.addEventListener('click', (e) => {
            e.preventDefault();
            const loginTab = document.getElementById('login-tab');
            if (loginTab) {
                const tab = new bootstrap.Tab(loginTab);
                tab.show();
            }
        });
    }
    
    // Eventos de búsqueda y filtro
    const inputBuscar = document.getElementById('inputBuscar');
    const selectGenero = document.getElementById('selectGenero');
    
    if (inputBuscar) {
        inputBuscar.addEventListener('input', (e) => {
            busquedaActual = e.target.value;
            filtrarYPintarPeliculas();
        });
    }
    
    if (selectGenero) {
        selectGenero.addEventListener('change', (e) => {
            generoActual = e.target.value;
            filtrarYPintarPeliculas();
        });
    }
    
    // Evento guardar película
    const btnGuardar = document.getElementById('btnGuardarPelicula');
    if (btnGuardar) {
        btnGuardar.addEventListener('click', guardarPelicula);
    }
}

// ==================== AUTENTICACIÓN ====================
function manejarLogin() {
    const usuario = document.getElementById('inputUser').value.trim();
    const password = document.getElementById('inputPassword').value.trim();
    
    if (!usuario || !password) {
        mostrarAlerta('Por favor complete todos los campos', 'warning');
        return;
    }
    
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const usuarioEncontrado = usuarios.find(u => 
        (u.usuario === usuario || u.email === usuario) && u.password === password
    );
    
    if (usuarioEncontrado) {
        currentUser = usuarioEncontrado;
        localStorage.setItem('currentUser', JSON.stringify(usuarioEncontrado));
        mostrarAlerta(`¡Bienvenido ${usuarioEncontrado.nombre || usuarioEncontrado.usuario}!`, 'success');
        mostrarApp();
        limpiarFormularioLogin();
    } else {
        mostrarAlerta('Usuario o contraseña incorrectos', 'danger');
    }
}

function manejarRegistro() {
    const nombre = document.getElementById('inputNombre').value.trim();
    const email = document.getElementById('inputEmail').value.trim();
    const usuario = document.getElementById('inputUserReg').value.trim();
    const password = document.getElementById('inputPasswordReg').value.trim();
    const confirmPassword = document.getElementById('inputConfirmPassword').value.trim();
    
    // Validaciones
    if (!nombre || !email || !usuario || !password || !confirmPassword) {
        mostrarAlerta('Todos los campos son obligatorios', 'warning');
        return;
    }
    
    if (usuario.length < 4) {
        mostrarAlerta('El usuario debe tener al menos 4 caracteres', 'warning');
        return;
    }
    
    if (password.length < 6) {
        mostrarAlerta('La contraseña debe tener al menos 6 caracteres', 'warning');
        return;
    }
    
    if (password !== confirmPassword) {
        mostrarAlerta('Las contraseñas no coinciden', 'warning');
        return;
    }
    
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    // Verificar si el usuario ya existe
    if (usuarios.some(u => u.usuario === usuario)) {
        mostrarAlerta('El nombre de usuario ya está en uso', 'danger');
        return;
    }
    
    if (usuarios.some(u => u.email === email)) {
        mostrarAlerta('El email ya está registrado', 'danger');
        return;
    }
    
    // Crear nuevo usuario
    const nuevoUsuario = new Usuario(nombre, email, usuario, password);
    usuarios.push(nuevoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    
    mostrarAlerta('¡Registro exitoso! Por favor inicie sesión', 'success');
    
    // Cambiar a la pestaña de login
    const loginTab = document.getElementById('login-tab');
    if (loginTab) {
        const tab = new bootstrap.Tab(loginTab);
        tab.show();
    }
    
    limpiarFormularioRegistro();
}

function manejarLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    mostrarLogin();
    mostrarAlerta('Sesión cerrada correctamente', 'info');
}

function mostrarLogin() {
    document.getElementById('loginSection').style.display = 'flex';
    document.getElementById('mainContent').style.display = 'none';
    document.getElementById('btnLogin').style.display = 'block';
    document.getElementById('btnLogout').style.display = 'none';
    document.getElementById('btnAgregar').style.display = 'none';
}

function mostrarApp() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('mainContent').style.display = 'block';
    document.getElementById('btnLogin').style.display = 'none';
    document.getElementById('btnLogout').style.display = 'block';
    
    // Mostrar botón agregar solo para admin
    if (currentUser && currentUser.usuario === 'admin') {
        document.getElementById('btnAgregar').style.display = 'block';
    } else {
        document.getElementById('btnAgregar').style.display = 'none';
    }
    
    cargarPeliculas();
    filtrarYPintarPeliculas();
}

// ==================== CRUD PELÍCULAS ====================
function cargarPeliculas() {
    peliculas = JSON.parse(localStorage.getItem('peliculas')) || peliculasIniciales;
}

function guardarPeliculas() {
    localStorage.setItem('peliculas', JSON.stringify(peliculas));
    filtrarYPintarPeliculas();
}

function agregarPelicula(pelicula) {
    peliculas.push(pelicula);
    guardarPeliculas();
}

function editarPelicula(id, peliculaEditada) {
    const index = peliculas.findIndex(p => p.id === id);
    if (index !== -1) {
        peliculas[index] = { ...peliculas[index], ...peliculaEditada, id: id };
        guardarPeliculas();
    }
}

function eliminarPelicula(id) {
    if (confirm('¿Estás seguro de eliminar esta película?')) {
        peliculas = peliculas.filter(p => p.id !== id);
        guardarPeliculas();
        mostrarAlerta('Película eliminada correctamente', 'success');
    }
}

function guardarPelicula() {
    // Obtener valores del formulario
    const titulo = document.getElementById('inputTitulo').value.trim();
    const genero = document.getElementById('inputGenero').value;
    const director = document.getElementById('inputDirector').value.trim();
    const ano = document.getElementById('inputAno').value;
    const calificacion = document.getElementById('inputCalificacion').value;
    const descripcion = document.getElementById('inputDescripcion').value.trim();
    const imagen = document.getElementById('inputImagen').value.trim();
    
    // Validaciones
    if (!titulo || !genero || !director || !ano || !calificacion || !descripcion || !imagen) {
        mostrarAlerta('Todos los campos son obligatorios', 'warning');
        return;
    }
    
    const modalTitulo = document.getElementById('modalTitulo').textContent;
    const peliculaId = document.getElementById('modalPelicula').dataset.peliculaId;
    
    if (modalTitulo.includes('Editar') && peliculaId) {
        // Editar película existente
        const peliculaEditada = {
            titulo,
            genero,
            director,
            ano: parseInt(ano),
            calificacion: parseFloat(calificacion),
            descripcion,
            imagen
        };
        editarPelicula(peliculaId, peliculaEditada);
        mostrarAlerta('Película actualizada correctamente', 'success');
    } else {
        // Agregar nueva película
        const nuevaPelicula = new Pelicula(titulo, genero, director, ano, calificacion, descripcion, imagen);
        agregarPelicula(nuevaPelicula);
        mostrarAlerta('Película agregada correctamente', 'success');
    }
    
    // Cerrar modal y limpiar formulario
    const modal = bootstrap.Modal.getInstance(document.getElementById('modalPelicula'));
    if (modal) modal.hide();
    limpiarFormularioPelicula();
}

// ==================== FILTROS Y BÚSQUEDA ====================
function filtrarYPintarPeliculas() {
    let peliculasFiltradas = [...peliculas];
    
    // Aplicar filtro por género
    if (generoActual) {
        peliculasFiltradas = peliculasFiltradas.filter(p => p.genero === generoActual);
    }
    
    // Aplicar búsqueda por título
    if (busquedaActual) {
        const busquedaLower = busquedaActual.toLowerCase();
        peliculasFiltradas = peliculasFiltradas.filter(p => 
            p.titulo.toLowerCase().includes(busquedaLower)
        );
    }
    
    // Mostrar mensaje si no hay resultados
    const sinResultados = document.getElementById('sinResultados');
    if (peliculasFiltradas.length === 0) {
        sinResultados.style.display = 'block';
    } else {
        sinResultados.style.display = 'none';
    }
    
    // Ordenar por fecha agregado (más recientes primero)
    const peliculasOrdenadas = [...peliculasFiltradas].sort((a, b) => {
        const fechaA = a.fechaAgregado ? new Date(a.fechaAgregado) : new Date(0);
        const fechaB = b.fechaAgregado ? new Date(b.fechaAgregado) : new Date(0);
        return fechaB - fechaA;
    });
    
    pintarSlider(peliculasOrdenadas.slice(0, 5));
    pintarGrid(peliculasOrdenadas);
}

function pintarSlider(peliculasSlider) {
    const carousel = document.getElementById('carouselMovies');
    if (!carousel) return;
    
    carousel.innerHTML = '';
    
    if (peliculasSlider.length === 0) {
        carousel.innerHTML = '<div class="alert alert-info">No hay películas recientes</div>';
        return;
    }
    
    peliculasSlider.forEach(pelicula => {
        const card = document.createElement('div');
        card.className = 'slider-movie-card';
        card.onclick = () => verDetalles(pelicula);
        card.innerHTML = `
            <img src="${pelicula.imagen || 'https://via.placeholder.com/180x250?text=Sin+Imagen'}" 
                    alt="${pelicula.titulo}" 
                    onerror="this.src='https://via.placeholder.com/180x250?text=Sin+Imagen'">
            <div class="slider-movie-info">
                <h6 title="${pelicula.titulo}">${pelicula.titulo}</h6>
                <span class="badge bg-primary">${pelicula.calificacion} ⭐</span>
            </div>
        `;
        carousel.appendChild(card);
    });
}

function pintarGrid(peliculasGrid) {
    const grid = document.getElementById('gridPeliculas');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    peliculasGrid.forEach(pelicula => {
        const col = document.createElement('div');
        col.className = 'col-lg-3 col-md-4 col-sm-6';
        
        const esAdmin = currentUser && currentUser.usuario === 'admin';
        const acciones = esAdmin ? `
            <button class="btn btn-warning btn-sm" onclick="cargarPeliculaParaEditar('${pelicula.id}')">
                <i class="bi bi-pencil"></i> Editar
            </button>
            <button class="btn btn-danger btn-sm" onclick="eliminarPelicula('${pelicula.id}')">
                <i class="bi bi-trash"></i> Eliminar
            </button>
        ` : '';
        
        col.innerHTML = `
            <div class="movie-card">
                <img src="${pelicula.imagen || 'https://via.placeholder.com/300x300?text=Sin+Imagen'}" 
                        class="movie-image" 
                        alt="${pelicula.titulo}"
                        onerror="this.src='https://via.placeholder.com/300x300?text=Sin+Imagen'">
                <div class="movie-content">
                    <div class="movie-title" title="${pelicula.titulo}">${pelicula.titulo}</div>
                    <span class="movie-genre">${pelicula.genero || 'Sin género'}</span>
                    <div class="movie-meta">
                        <i class="bi bi-person"></i> ${pelicula.director || 'Desconocido'}
                    </div>
                    <div class="movie-meta">
                        <i class="bi bi-calendar"></i> ${pelicula.ano || 'N/A'}
                    </div>
                    <div class="movie-rating">
                        ${'⭐'.repeat(Math.round(pelicula.calificacion/2))} 
                        <span class="text-muted">(${pelicula.calificacion})</span>
                    </div>
                    <div class="movie-description">
                        ${pelicula.descripcion || 'Sin descripción'}
                    </div>
                    <div class="movie-actions">
                        <button class="btn btn-info btn-sm" onclick='verDetalles(${JSON.stringify(pelicula)})'>
                            <i class="bi bi-eye"></i> Ver
                        </button>
                        ${acciones}
                    </div>
                </div>
            </div>
        `;
        grid.appendChild(col);
    });
}

// ==================== MODALES Y DETALLES ====================
function verDetalles(pelicula) {
    document.getElementById('detallesTitulo').textContent = pelicula.titulo;
    document.getElementById('detallesImagen').src = pelicula.imagen || 'https://via.placeholder.com/500x500?text=Sin+Imagen';
    document.getElementById('detallesImagen').alt = pelicula.titulo;
    document.getElementById('detallesGenero').textContent = pelicula.genero || 'No especificado';
    document.getElementById('detallesDirector').textContent = pelicula.director || 'No especificado';
    document.getElementById('detallesAno').textContent = pelicula.ano || 'No especificado';
    document.getElementById('detallesCalificacion').textContent = pelicula.calificacion || 'N/A';
    document.getElementById('detallesDescripcion').textContent = pelicula.descripcion || 'Sin descripción';
    
    const modal = new bootstrap.Modal(document.getElementById('modalDetalles'));
    modal.show();
}

function cargarPeliculaParaEditar(id) {
    const pelicula = peliculas.find(p => p.id === id);
    if (!pelicula) return;
    
    // Llenar el formulario
    document.getElementById('inputTitulo').value = pelicula.titulo || '';
    document.getElementById('inputGenero').value = pelicula.genero || '';
    document.getElementById('inputDirector').value = pelicula.director || '';
    document.getElementById('inputAno').value = pelicula.ano || '';
    document.getElementById('inputCalificacion').value = pelicula.calificacion || '';
    document.getElementById('inputDescripcion').value = pelicula.descripcion || '';
    document.getElementById('inputImagen').value = pelicula.imagen || '';
    
    // Configurar el modal
    document.getElementById('modalTitulo').textContent = 'Editar Película';
    document.getElementById('modalPelicula').dataset.peliculaId = id;
    
    const modal = new bootstrap.Modal(document.getElementById('modalPelicula'));
    modal.show();
}

// ==================== SLIDER SCROLL ====================
function scrollSlider(direction) {
    const carousel = document.getElementById('carouselMovies');
    if (carousel) {
        const scrollAmount = direction * 300;
        carousel.scrollBy({
            left: scrollAmount,
            behavior: 'smooth'
        });
    }
}

// ==================== UTILIDADES ====================
function mostrarAlerta(mensaje, tipo) {
    // Crear elemento de alerta
    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo} alert-dismissible fade show position-fixed top-0 end-0 m-3`;
    alerta.style.zIndex = '9999';
    alerta.innerHTML = `
        <i class="bi bi-${tipo === 'success' ? 'check-circle' : tipo === 'danger' ? 'exclamation-triangle' : 'info-circle'}"></i>
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alerta);
    
    // Eliminar alerta después de 3 segundos
    setTimeout(() => {
        alerta.remove();
    }, 3000);
}

function limpiarFormularioLogin() {
    document.getElementById('inputUser').value = '';
    document.getElementById('inputPassword').value = '';
}

function limpiarFormularioRegistro() {
    document.getElementById('inputNombre').value = '';
    document.getElementById('inputEmail').value = '';
    document.getElementById('inputUserReg').value = '';
    document.getElementById('inputPasswordReg').value = '';
    document.getElementById('inputConfirmPassword').value = '';
}

function limpiarFormularioPelicula() {
    document.getElementById('inputTitulo').value = '';
    document.getElementById('inputGenero').value = '';
    document.getElementById('inputDirector').value = '';
    document.getElementById('inputAno').value = '';
    document.getElementById('inputCalificacion').value = '';
    document.getElementById('inputDescripcion').value = '';
    document.getElementById('inputImagen').value = '';
    document.getElementById('modalTitulo').textContent = 'Agregar Película';
    delete document.getElementById('modalPelicula').dataset.peliculaId;
}

// ==================== INICIALIZAR APLICACIÓN ====================
document.addEventListener('DOMContentLoaded', inicializarApp);