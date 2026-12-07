const multer = require('multer')
const path = require('path')
const fs = require('fs')

// Carpeta donde se guardan las fotos de los productos
const carpetaUploads = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(carpetaUploads)) {
  fs.mkdirSync(carpetaUploads, { recursive: true })
}

// Guarda el archivo con un nombre unico para que no se repitan
const almacenamiento = multer.diskStorage({
  destination: (req, file, cb) => cb(null, carpetaUploads),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()
    const nombreUnico = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    cb(null, nombreUnico + extension)
  }
})

// Solo permite imagenes
const soloImagenes = (req, file, cb) => {
  const extensionValida = /\.(jpg|jpeg|png|webp|gif)$/i.test(file.originalname)
  const mimeValido = /^image\//.test(file.mimetype)

  if (extensionValida && mimeValido) {
    cb(null, true)
  } else {
    cb(new Error('Solo se permiten imagenes (jpg, png, webp, gif)'))
  }
}

const upload = multer({
  storage: almacenamiento,
  fileFilter: soloImagenes,
  limits: { fileSize: 5 * 1024 * 1024 } // maximo 5 MB
})

module.exports = upload