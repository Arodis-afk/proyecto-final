// Funciones compartidas de sesion. Todas las paginas cargan este archivo primero.
// Convenciones del grupo: localStorage guarda "token" y "usuario" (JSON con _id, nombre, email, rol).
const API_URL = 'http://localhost:3000'

const guardarSesion = (token, usuario) => {
  localStorage.setItem('token', token)
  localStorage.setItem('usuario', JSON.stringify(usuario))
}

const obtenerToken = () => localStorage.getItem('token')

const obtenerUsuario = () => {
  try {
    return JSON.parse(localStorage.getItem('usuario'))
  } catch (error) {
    return null
  }
}

const cerrarSesion = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('usuario')
  window.location.href = 'login.html'
}

// Hace una peticion a la API y agrega el token si existe.
// Devuelve { ok, status, data }. Si el token expiro (401 con sesion), cierra la sesion.
// Si el body es FormData (subida de fotos), no se fuerza el Content-Type.
const apiFetch = async (ruta, opciones = {}) => {
  const encabezados = { ...(opciones.headers || {}) }
  const token = obtenerToken()
  if (token) encabezados.Authorization = 'Bearer ' + token
  if (opciones.body && !(opciones.body instanceof FormData)) {
    encabezados['Content-Type'] = 'application/json'
    if (typeof opciones.body !== 'string') opciones.body = JSON.stringify(opciones.body)
  }
  try {
    const respuesta = await fetch(API_URL + ruta, { ...opciones, headers: encabezados })
    const data = await respuesta.json().catch(() => ({}))
    if (respuesta.status === 401 && token) {
      cerrarSesion()
    }
    return { ok: respuesta.ok, status: respuesta.status, data }
  } catch (error) {
    return { ok: false, status: 0, data: { mensaje: 'No se pudo conectar con el servidor' } }
  }
}

// Protecciones de pantalla: llamarlas al inicio del script de cada pagina.
const requerirSesion = () => {
  if (!obtenerToken()) window.location.href = 'login.html'
}

const requerirAdmin = () => {
  const usuario = obtenerUsuario()
  if (!obtenerToken() || !usuario) {
    window.location.href = 'login.html'
  } else if (usuario.rol !== 'admin') {
    window.location.href = 'index.html'
  }
}

// Dibuja la barra de navegacion segun el rol. Requiere <header id="nav"></header>.
const renderNav = () => {
  const contenedor = document.getElementById('nav')
  if (!contenedor) return
  const usuario = obtenerUsuario()
  const actual = window.location.pathname.split('/').pop() || 'index.html'
  const enlace = (archivo, texto) =>
    `<a href="${archivo}" class="${actual === archivo ? 'activo' : ''}">${texto}</a>`

  let html = '<nav class="nav"><a class="marca" href="index.html">Tienda en línea</a>'
  html += enlace('index.html', 'Catálogo') + enlace('carrito.html', 'Carrito')
  if (usuario && usuario.rol === 'cliente') html += enlace('mis-pedidos.html', 'Mis pedidos')
  if (usuario && usuario.rol === 'admin') html += enlace('admin.html', 'Administración')
  if (usuario) {
    html += `<span class="saludo">Hola, ${usuario.nombre}</span><button id="btn-salir">Cerrar sesión</button>`
  } else {
    html += enlace('login.html', 'Iniciar sesión') + enlace('registro.html', 'Registrarse')
  }
  html += '</nav>'
  contenedor.innerHTML = html
  const salir = document.getElementById('btn-salir')
  if (salir) salir.addEventListener('click', cerrarSesion)
}

document.addEventListener('DOMContentLoaded', renderNav)
