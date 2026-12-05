const jwt = require('jsonwebtoken')

// Comprueba que la petición tenga un token JWT válido
const verificarToken = (req, res, next) => {
  const encabezado = req.headers.authorization

  if (!encabezado || !encabezado.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Token no proporcionado' })
  }

  const token = encabezado.split(' ')[1]

  if (!token) {
    return res.status(401).json({ mensaje: 'Token no proporcionado' })
  }

  try {
    const datosUsuario = jwt.verify(token, process.env.JWT_SECRET)
    req.usuario = datosUsuario
    next()
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token invalido o expirado' })
  }
}

// Permite el paso solo si el usuario autenticado es administrador
const soloAdmin = (req, res, next) => {
  if (!req.usuario || req.usuario.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'Acceso solo para administradores' })
  }
  next()
}

module.exports = { verificarToken, soloAdmin }
