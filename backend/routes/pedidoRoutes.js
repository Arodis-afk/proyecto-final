const express = require('express')
const router = express.Router()

const { verificarToken, soloAdmin } = require('../middlewares/auth')
const {
  crearPedido,
  misPedidos,
  listarPedidos,
  cambiarEstado
} = require('../controllers/pedidoController')

// Cliente con sesión iniciada
router.post('/', verificarToken, crearPedido)
router.get('/mis-pedidos', verificarToken, misPedidos)

// Solo administrador
router.get('/', verificarToken, soloAdmin, listarPedidos)
router.put('/:id/estado', verificarToken, soloAdmin, cambiarEstado)

module.exports = router