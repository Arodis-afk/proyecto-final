const mongoose = require('mongoose')

const productoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  descripcion: {
    type: String,
    required: [true, 'La descripcion es obligatoria'],
    trim: true
  },
  precio: {
    type: Number,
    required: [true, 'El precio es obligatorio'],
    validate: {
      validator: (valor) => valor > 0,
      message: 'El precio debe ser mayor que 0'
    }
  },
  categoria: {
    type: String,
    required: [true, 'La categoria es obligatoria'],
    trim: true,
    lowercase: true
  },
  stock: {
    type: Number,
    required: [true, 'El stock es obligatorio'],
    validate: {
      validator: (valor) => Number.isInteger(valor) && valor >= 0,
      message: 'El stock debe ser un numero entero mayor o igual a 0'
    }
  },
  imagen: {
    type: String,
    default: ''
  },
  creadoEn: {
    type: Date,
    default: Date.now
  }
})

module.exports = mongoose.model('Producto', productoSchema)