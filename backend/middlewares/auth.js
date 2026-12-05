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

module.exports = verificarToken
