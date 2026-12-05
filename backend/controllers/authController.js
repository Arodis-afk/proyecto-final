const Usuario = require('../models/Usuario')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// Registrar un usuario nuevo (siempre como cliente)
const registrar = async (req, res) => {
  try {
    const { nombre, email, password } = req.body || {}

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Nombre, email y password son obligatorios' })
    }

    const emailNormalizado = email.trim().toLowerCase()
    const usuarioExistente = await Usuario.findOne({ email: emailNormalizado })

    if (usuarioExistente) {
      return res.status(409).json({ mensaje: 'El correo ya está registrado' })
    }

    const passwordEncriptada = await bcrypt.hash(password, 10)

    const nuevoUsuario = await Usuario.create({
      nombre,
      email: emailNormalizado,
      password: passwordEncriptada
    })

    res.status(201).json({
      mensaje: 'Usuario registrado',
      usuario: {
        _id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol
      }
    })
  } catch (error) {
    // También controla una posible duplicación simultánea del correo
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'El correo ya está registrado' })
    }
    res.status(500).json({ mensaje: 'Error al registrar el usuario' })
  }
}

// Iniciar sesión y generar un token JWT
const login = async (req, res) => {
  try {
    const { email, password } = req.body || {}

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Email y password son obligatorios' })
    }

    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() })

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Credenciales invalidas' })
    }

    const passwordCorrecta = await bcrypt.compare(password, usuario.password)

    if (!passwordCorrecta) {
      return res.status(401).json({ mensaje: 'Credenciales invalidas' })
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ mensaje: 'Falta configurar JWT_SECRET en .env' })
    }

    // El token incluye el id y el rol del usuario
    const token = jwt.sign(
      { id: usuario._id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )

    res.status(200).json({
      mensaje: 'Login exitoso',
      token,
      usuario: {
        _id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    })
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al iniciar sesión' })
  }
}

module.exports = { registrar, login }