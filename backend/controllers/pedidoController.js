const mongoose = require('mongoose')
const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')

// Devuelve el stock que ya se había descontado (si algo falla a mitad del pedido)
const devolverStock = async (descontados) => {
  for (const d of descontados) {
    await Producto.updateOne({ _id: d.id }, { $inc: { stock: d.cantidad } })
  }
}

// Crear un pedido desde el carrito (cliente con sesión iniciada)
const crearPedido = async (req, res) => {
  const descontados = []

  try {
    const { items } = req.body || {}

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El carrito está vacío' })
    }

    // 1. Revisar que cada item del carrito sea válido
    for (const item of items) {
      const cantidad = Number(item.cantidad)
      if (!mongoose.isValidObjectId(item.productoId)) {
        return res.status(400).json({ mensaje: 'Producto inválido en el carrito' })
      }
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ mensaje: 'La cantidad debe ser un número entero mayor que 0' })
      }
    }

    const itemsPedido = []
    let total = 0

    // 2. Por cada item: leer el precio real y descontar el stock
    for (const item of items) {
      const cantidad = Number(item.cantidad)
      const producto = await Producto.findById(item.productoId)

      if (!producto) {
        await devolverStock(descontados)
        return res.status(404).json({ mensaje: 'Un producto del carrito ya no existe' })
      }

      // Solo descuenta si el stock alcanza (la condición va dentro de la consulta)
      const resultado = await Producto.updateOne(
        { _id: producto._id, stock: { $gte: cantidad } },
        { $inc: { stock: -cantidad } }
      )

      if (resultado.modifiedCount === 0) {
        await devolverStock(descontados)
        return res.status(400).json({
          mensaje: `No hay stock suficiente de "${producto.nombre}"`
        })
      }

      descontados.push({ id: producto._id, cantidad })
      itemsPedido.push({
        producto: producto._id,
        nombre: producto.nombre,
        precio: producto.precio, // precio de la BASE DE DATOS, no del navegador
        cantidad
      })
      total += producto.precio * cantidad
    }

    // 3. Guardar el pedido
    const pedido = await Pedido.create({
      usuario: req.usuario.id,
      items: itemsPedido,
      total
    })

    res.status(201).json({ mensaje: 'Pedido creado', pedido })
  } catch (error) {
    await devolverStock(descontados)
    res.status(500).json({ mensaje: 'Error al crear el pedido' })
  }
}

// Historial del cliente: SOLO sus pedidos, del más nuevo al más viejo
const misPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 })
    res.status(200).json(pedidos)
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener tus pedidos' })
  }
}

// Todos los pedidos (solo admin), con nombre y correo de quien compró
const listarPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha: -1 })
    res.status(200).json(pedidos)
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los pedidos' })
  }
}

// Cambiar el estado de un pedido (solo admin)
const cambiarEstado = async (req, res) => {
  try {
    const { id } = req.params
    const { estado } = req.body || {}
    const estadosValidos = ['pendiente', 'enviado', 'entregado']

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ mensaje: 'Id de pedido inválido' })
    }
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({ mensaje: 'Estado inválido. Usa: pendiente, enviado o entregado' })
    }

    const pedido = await Pedido.findByIdAndUpdate(id, { estado }, { new: true })

    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' })
    }

    res.status(200).json({ mensaje: 'Estado actualizado', pedido })
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al cambiar el estado' })
  }
}

module.exports = { crearPedido, misPedidos, listarPedidos, cambiarEstado }