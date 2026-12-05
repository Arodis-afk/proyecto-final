const Producto = require('../models/Producto')

// Listar todos los productos
const obtenerProductos = async (req, res) => {
  try {
    const productos = await Producto.find().sort({ creadoEn: -1 })
    res.json(productos)
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los productos' })
  }
}

// Obtener un producto por su identificador
const obtenerProducto = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id)

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    res.json(producto)
  } catch (error) {
    res.status(400).json({ mensaje: 'Id no valido' })
  }
}

// Crear un producto
const crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio } = req.body

    if (!nombre || !descripcion || precio === undefined || precio === null) {
      return res.status(400).json({ mensaje: 'Faltan campos obligatorios' })
    }

    if (typeof precio !== 'number' || Number.isNaN(precio) || precio < 0) {
      return res.status(400).json({ mensaje: 'El precio debe ser un numero valido mayor o igual a 0' })
    }

    const nuevoProducto = await Producto.create({ nombre, descripcion, precio })
    res.status(201).json(nuevoProducto)
  } catch (error) {
    res.status(400).json({ mensaje: 'Datos de producto no validos', error: error.message })
  }
}

// Actualizar un producto
const actualizarProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio } = req.body

    if (precio !== undefined && precio !== null) {
      if (typeof precio !== 'number' || Number.isNaN(precio) || precio < 0) {
        return res.status(400).json({ mensaje: 'El precio debe ser un numero valido mayor o igual a 0' })
      }
    }

    const productoActualizado = await Producto.findByIdAndUpdate(
      req.params.id,
      { nombre, descripcion, precio },
      { returnDocument: 'after', runValidators: true }
    )

    if (!productoActualizado) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    res.json(productoActualizado)
  } catch (error) {
    res.status(400).json({ mensaje: 'Id no valido o datos incorrectos', error: error.message })
  }
}

// Eliminar un producto
const eliminarProducto = async (req, res) => {
  try {
    const productoEliminado = await Producto.findByIdAndDelete(req.params.id)

    if (!productoEliminado) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    res.json({
      mensaje: 'Producto eliminado correctamente',
      producto: productoEliminado
    })
  } catch (error) {
    res.status(400).json({ mensaje: 'Id no valido' })
  }
}

module.exports = {
  obtenerProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
}
