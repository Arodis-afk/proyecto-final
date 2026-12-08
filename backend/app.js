require('dotenv').config({ quiet: true })

const path = require('path')
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')

const app = express()
const PORT = process.env.PORT || 3000

// Permite que el frontend (otro puerto) llame a la API
app.use(cors())
app.use(express.json())

// Permite ver las fotos desde el navegador
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Rutas principales de la API
app.use('/productos', require('./routes/productoRoutes'))
app.use('/auth', require('./routes/authRoutes'))
app.use('/pedidos', require('./routes/pedidoRoutes'))
// Ruta para direcciones que no existen
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

// Conexión a MongoDB y arranque del servidor
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Conectado exitosamente a MongoDB')
    app.listen(PORT, () => {
      console.log(`Servidor escuchando en http://localhost:${PORT}`)
    })
  })
  .catch((error) => {
    console.error('Error al conectar a MongoDB:', error.message)
  })