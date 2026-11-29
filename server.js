const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 4. CONSULTAR registros (con filtro opcional de búsqueda)
app.get('/api/estudiantes', (req, res) => {
  const filtro = (req.query.q || '').trim();
  const sql = filtro
    ? `SELECT * FROM estudiantes WHERE nombre LIKE ? OR correo LIKE ? OR carrera LIKE ? ORDER BY id DESC`
    : `SELECT * FROM estudiantes ORDER BY id DESC`;
  const params = filtro ? [`%${filtro}%`, `%${filtro}%`, `%${filtro}%`] : [];

  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al consultar los registros.' });
    }
    res.json(rows);
  });
});

// 1. INSERTAR nuevo registro
app.post('/api/estudiantes', (req, res) => {
  const { nombre, correo, carrera, estado } = req.body;

  if (!nombre || !correo || !carrera) {
    return res.status(400).json({ error: 'Nombre, correo y carrera son obligatorios.' });
  }

  const sql = `INSERT INTO estudiantes (nombre, correo, carrera, estado) VALUES (?, ?, ?, ?)`;
  const valores = [nombre.trim(), correo.trim(), carrera.trim(), estado || 'Activo'];

  db.run(sql, valores, function (err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Ya existe un registro con ese correo.' });
      }
      return res.status(500).json({ error: 'Error al insertar el registro.' });
    }
    res.status(201).json({
      id: this.lastID,
      nombre: valores[0],
      correo: valores[1],
      carrera: valores[2],
      estado: valores[3]
    });
  });
});

// 2. MODIFICAR registro existente
app.put('/api/estudiantes/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, correo, carrera, estado } = req.body;

  if (!nombre || !correo || !carrera) {
    return res.status(400).json({ error: 'Nombre, correo y carrera son obligatorios.' });
  }

  const sql = `
    UPDATE estudiantes
    SET nombre = ?, correo = ?, carrera = ?, estado = ?
    WHERE id = ?
  `;
  const valores = [nombre.trim(), correo.trim(), carrera.trim(), estado || 'Activo', id];

  db.run(sql, valores, function (err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Ese correo ya pertenece a otro registro.' });
      }
      return res.status(500).json({ error: 'Error al actualizar el registro.' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Registro no encontrado.' });
    }
    res.json({ mensaje: 'Registro actualizado correctamente.' });
  });
});

// 3. BORRAR registro
app.delete('/api/estudiantes/:id', (req, res) => {
  const { id } = req.params;
  const sql = `DELETE FROM estudiantes WHERE id = ?`;

  db.run(sql, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar el registro.' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Registro no encontrado.' });
    }
    res.json({ mensaje: 'Registro eliminado correctamente.' });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
