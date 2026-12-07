const Producto = require('../models/Producto')

// Convierte un valor en numero (o null si no es un numero valido)
const aNumero = (valor) => {
  if (valor === undefined || valor === null || valor === '') return null
  const numero = Number(valor)
  return Number.isNaN(numero) ? null : numero
}

// Evita que caracteres especiales rompan la busqueda por texto
const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Listar productos, con busqueda ?buscar= y filtro ?categoria=
const obtenerProductos = async (req, res) => {
  try {
    const filtro = {}
    const { buscar, categoria } = req.query

    if (buscar) {
      filtro.nombre = { $regex: escaparRegex(String(buscar).trim()), $options: 'i' }
    }

    if (categoria) {
      filtro.categoria = String(categoria).trim().toLowerCase()
    }

    const productos = await Producto.find(filtro).sort({ creadoEn: -1 })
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
    const { nombre, descripcion, categoria } = req.body
    const precio = aNumero(req.body.precio)
    const stock = aNumero(req.body.stock)

    if (!nombre || !descripcion || !categoria || precio === null || stock === null) {
      return res.status(400).json({ mensaje: 'Faltan campos obligatorios' })
    }

    if (precio <= 0) {
      return res.status(400).json({ mensaje: 'El precio debe ser mayor que 0' })
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ mensaje: 'El stock debe ser un numero entero mayor o igual a 0' })
    }

    // Si hay foto subida, guarda su ruta; si no, usa el texto enviado o vacio
    const imagen = req.file ? `/uploads/${req.file.filename}` : (req.body.imagen || '')

    const nuevoProducto = await Producto.create({
      nombre,
      descripcion,
      precio,
      categoria,
      stock,
      imagen
    })

    res.status(201).json(nuevoProducto)
  } catch (error) {
    res.status(400).json({ mensaje: 'Datos de producto no validos', error: error.message })
  }
}

// Actualizar un producto (solo se cambian los campos que se envien)
const actualizarProducto = async (req, res) => {
  try {
    const cambios = {}
    const { nombre, descripcion, categoria } = req.body

    if (nombre !== undefined) cambios.nombre = nombre
    if (descripcion !== undefined) cambios.descripcion = descripcion
    if (categoria !== undefined) cambios.categoria = categoria

    if (req.body.precio !== undefined) {
      const precio = aNumero(req.body.precio)
      if (precio === null || precio <= 0) {
        return res.status(400).json({ mensaje: 'El precio debe ser mayor que 0' })
      }
      cambios.precio = precio
    }

    if (req.body.stock !== undefined) {
      const stock = aNumero(req.body.stock)
      if (stock === null || !Number.isInteger(stock) || stock < 0) {
        return res.status(400).json({ mensaje: 'El stock debe ser un numero entero mayor o igual a 0' })
      }
      cambios.stock = stock
    }

    if (req.file) {
      cambios.imagen = `/uploads/${req.file.filename}`
    } else if (req.body.imagen !== undefined) {
      cambios.imagen = req.body.imagen
    }

    const productoActualizado = await Producto.findByIdAndUpdate(
      req.params.id,
      cambios,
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