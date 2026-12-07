const express = require('express')
const router = express.Router()

const {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productoController')

const { verificarToken, soloAdmin } = require('../middlewares/auth')
const upload = require('../middlewares/upload')

// Consultas públicas
router.get('/', obtenerProductos)
router.get('/:id', obtenerProducto)

// Operaciones de administración: token válido y rol admin
router.post('/', verificarToken, soloAdmin, upload.single('imagen'), crearProducto)
router.put('/:id', verificarToken, soloAdmin, upload.single('imagen'), actualizarProducto)
router.delete('/:id', verificarToken, soloAdmin, eliminarProducto)

module.exports = router