// app.js
const express   = require('express');
const sqlite3   = require('sqlite3').verbose();
const path      = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// Middleware para parsear JSON y servir estáticos
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Conexión a la base de datos (o creación si no existe)
const db = new sqlite3.Database('./mi_base_de_datos.sqlite', err => {
  if (err) console.error('Error al conectar a SQLite:', err.message);
  else console.log('Conexión exitosa a SQLite');
});

// Crear tabla `usuarios` si no existe
db.run(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre_usuario TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE,
    contrasena TEXT NOT NULL
  )
`);

// Endpoint POST para registrar un usuario
app.post('/api/usuarios', (req, res) => {
  const { nombre_usuario, correo, contrasena } = req.body;
  const sql = `INSERT INTO usuarios (nombre_usuario, correo, contrasena)
               VALUES (?, ?, ?)`;

  db.run(sql, [nombre_usuario, correo, contrasena], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    // this.lastID es el ID recién insertado
    res.json({ id: this.lastID });
  });
});

// (Opcional) Endpoint GET para listar usuarios
app.get('/api/usuarios', (req, res) => {
  db.all(`SELECT id, nombre_usuario, correo FROM usuarios`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Arrancar el servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

// Cerrar la conexión al terminar el proceso
process.on('SIGINT', () => {
  db.close(err => {
    if (err) console.error(err.message);
    console.log('Conexión a SQLite cerrada');
    process.exit(0);
  });
});