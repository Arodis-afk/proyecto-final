require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')

// El modelo Pedido lo crea la Parte 3. Si todavía no existe, el seed sigue funcionando.
let Pedido = null
try {
  Pedido = require('./models/Pedido')
} catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND') throw error
  console.log('Aviso: models/Pedido.js todavia no existe, no se borraran pedidos.')
}

const productos = [
  {
    nombre: 'Mouse inalambrico',
    descripcion: 'Mouse optico inalambrico con 6 botones y receptor USB',
    precio: 850,
    categoria: 'accesorios',
    stock: 20,
    imagen: 'uploads/mouse.jpg'
  },
  {
    nombre: 'Teclado mecanico',
    descripcion: 'Teclado mecanico con retroiluminacion RGB y switches azules',
    precio: 2900,
    categoria: 'accesorios',
    stock: 15,
    imagen: 'uploads/teclado.jpg'
  },
  {
    nombre: 'Audifonos con microfono',
    descripcion: 'Audifonos over-ear con microfono y cancelacion de ruido',
    precio: 1800,
    categoria: 'audio',
    stock: 25,
    imagen: 'uploads/audifonos.jpg'
  },
  {
    nombre: 'Parlante Bluetooth',
    descripcion: 'Parlante portatil resistente al agua con 12 horas de bateria',
    precio: 2200,
    categoria: 'audio',
    stock: 18,
    imagen: 'uploads/parlante.jpg'
  },
  {
    nombre: 'Monitor 24 pulgadas',
    descripcion: 'Monitor Full HD de 24 pulgadas con entrada HDMI',
    precio: 8500,
    categoria: 'monitores',
    stock: 8,
    imagen: 'uploads/monitor.jpg'
  },
  {
    nombre: 'Webcam HD',
    descripcion: 'Camara web 1080p con microfono integrado para videollamadas',
    precio: 1500,
    categoria: 'monitores',
    stock: 12,
    imagen: 'uploads/webcam.jpg'
  }
]

const sembrar = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Conectado a MongoDB')

    // Borrar datos anteriores para que no se dupliquen al ejecutarlo varias veces
    await Producto.deleteMany({})
    await Usuario.deleteMany({})
    if (Pedido) await Pedido.deleteMany({})

    await Producto.insertMany(productos)

    await Usuario.create({
      nombre: 'Administrador',
      email: 'admin@tienda.com',
      password: await bcrypt.hash('admin123', 10),
      rol: 'admin'
    })

    await Usuario.create({
      nombre: 'Cliente de Prueba',
      email: 'cliente@tienda.com',
      password: await bcrypt.hash('cliente123', 10),
      rol: 'cliente'
    })

    console.log('Datos de prueba creados')
    console.log('Admin:   admin@tienda.com / admin123')
    console.log('Cliente: cliente@tienda.com / cliente123')
  } catch (error) {
    console.error('Error al sembrar los datos:', error)
  } finally {
    await mongoose.disconnect()
    console.log('Conexion cerrada')
  }
}

sembrar()