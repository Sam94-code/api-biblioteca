const express = require('express');
const serverless = require('serverless-http');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const router = express.Router();
app.use(express.json());

// Conexión a Supabase (las llaves vienen de las variables de entorno, nunca del código)
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
const supabase = url && key ? createClient(url, key) : null;

// Ruta de prueba: https://su-sitio.netlify.app/api/health
router.get('/health', (req, res) => {
  res.json({ status: 'ok', base_de_datos_configurada: Boolean(supabase) });
});

// EJEMPLO de consulta a la BD (ya funciona). Úsenlo como guía para los demás endpoints.
router.get('/categorias', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });
  const { data, error } = await supabase.from('categorias').select('*').order('id');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// TODO (pareja): agreguen aquí los demás endpoints de la tarea

// ENDPOINTS DE SAMANTHA: Autores, Socios y Libros


// 1. Listar todos los autores
router.get('/autores', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });
  const { data, error } = await supabase.from('autores').select('*').order('id');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// 2. Listar todos los socios
router.get('/socios', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });
  const { data, error } = await supabase.from('socios').select('*').order('id');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// 3. Listar libros (con filtro opcional ?categoria_id=)
router.get('/libros', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });
  
  let query = supabase.from('libros').select('*').order('id');
  if (req.query.categoria_id) {
    query = query.eq('categoria_id', req.query.categoria_id);
  }

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// 4. Obtener un libro por ID (404 si no existe)
router.get('/libros/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });

  const { data, error } = await supabase
    .from('libros')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Libro no encontrado' });
  res.json(data);
});

// 5. Crear un nuevo libro (400 datos faltantes, 409 ISBN duplicado)
router.post('/libros', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });

  const { titulo, isbn, anio_publicacion, ejemplares_disponibles, categoria_id, autor_id } = req.body;

  if (!titulo || !isbn || !categoria_id || !autor_id) {
    return res.status(400).json({ 
      error: 'Faltan campos obligatorios: titulo, isbn, categoria_id y autor_id son requeridos' 
    });
  }

  const nuevoLibro = {
    titulo,
    isbn,
    anio_publicacion: anio_publicacion || null,
    ejemplares_disponibles: ejemplares_disponibles !== undefined ? ejemplares_disponibles : 1,
    categoria_id,
    autor_id
  };

  const { data, error } = await supabase
    .from('libros')
    .insert([nuevoLibro])
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Ya existe un libro registrado con ese ISBN' });
    }
    if (error.code === '23503') {
      return res.status(400).json({ error: 'La categoria_id o el autor_id no existen' });
    }
    return res.status(500).json({ error: error.message });
  }

  res.status(201).json(data);
});

// 6. Actualizar un libro existente (400 datos faltantes, 404 no encontrado, 409 ISBN duplicado)
router.put('/libros/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });

  const { titulo, isbn, anio_publicacion, ejemplares_disponibles, categoria_id, autor_id } = req.body;

  if (!titulo || !isbn || !categoria_id || !autor_id) {
    return res.status(400).json({ 
      error: 'Faltan campos obligatorios: titulo, isbn, categoria_id y autor_id son requeridos' 
    });
  }

  const { data, error } = await supabase
    .from('libros')
    .update({
      titulo,
      isbn,
      anio_publicacion,
      ejemplares_disponibles,
      categoria_id,
      autor_id
    })
    .eq('id', req.params.id)
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Ya existe otro libro registrado con ese ISBN' });
    }
    if (error.code === '23503') {
      return res.status(400).json({ error: 'La categoria_id o el autor_id no existen' });
    }
    return res.status(500).json({ error: error.message });
  }

  if (!data) return res.status(404).json({ error: 'Libro no encontrado' });
  res.json(data);
});

// 7. Eliminar un libro por ID (404 si no existe)
router.delete('/libros/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });

  const { data, error } = await supabase
    .from('libros')
    .delete()
    .eq('id', req.params.id)
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === '23503') {
      return res.status(409).json({ error: 'No se puede eliminar el libro porque tiene préstamos asociados' });
    }
    return res.status(500).json({ error: error.message });
  }

  if (!data) return res.status(404).json({ error: 'Libro no encontrado' });
  res.json({ mensaje: 'Libro eliminado correctamente', libro: data });
});

// ENDPOINTS DE NAZARETH: Préstamos

// 1. Listar todos los préstamos
router.get('/prestamos', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });

  const { data, error } = await supabase
    .from('prestamos')
    .select('*, libros(titulo, isbn), socios(nombre, correo)')
    .order('id');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// 2. Registrar un préstamo (400 datos faltantes, 404 no existe, 409 sin ejemplares) y descontar 1
router.post('/prestamos', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });

  const { libro_id, socio_id } = req.body;

  if (!libro_id || !socio_id) {
    return res.status(400).json({ error: 'Faltan datos obligatorios: libro_id y socio_id' });
  }

  const { data: libro, error: errorLibro } = await supabase
    .from('libros')
    .select('id, ejemplares_disponibles')
    .eq('id', libro_id)
    .maybeSingle();

  if (errorLibro) return res.status(500).json({ error: errorLibro.message });
  if (!libro) return res.status(404).json({ error: 'Libro no encontrado' });

  if (libro.ejemplares_disponibles <= 0) {
    return res.status(409).json({ error: 'No hay ejemplares disponibles para este libro' });
  }

  const { data: socio, error: errorSocio } = await supabase
    .from('socios')
    .select('id')
    .eq('id', socio_id)
    .maybeSingle();

  if (errorSocio) return res.status(500).json({ error: errorSocio.message });
  if (!socio) return res.status(404).json({ error: 'Socio no encontrado' });

  const { data: prestamo, error: errorPrestamo } = await supabase
    .from('prestamos')
    .insert([{ libro_id, socio_id, estado: 'activo' }])
    .select()
    .single();

  if (errorPrestamo) return res.status(500).json({ error: errorPrestamo.message });

  const { error: errorStock } = await supabase
    .from('libros')
    .update({ ejemplares_disponibles: libro.ejemplares_disponibles - 1 })
    .eq('id', libro_id);

  if (errorStock) return res.status(500).json({ error: errorStock.message });

  res.status(201).json(prestamo);
});

// 3. Devolver un préstamo (404 no encontrado, 409 ya devuelto) y sumar 1 ejemplar
router.put('/prestamos/:id/devolver', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Faltan SUPABASE_URL y SUPABASE_SECRET_KEY' });

  const { id } = req.params;

  const { data: prestamo, error: errorPrestamo } = await supabase
    .from('prestamos')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (errorPrestamo) return res.status(500).json({ error: errorPrestamo.message });
  if (!prestamo) return res.status(404).json({ error: 'Préstamo no encontrado' });

  if (prestamo.estado === 'devuelto') {
    return res.status(409).json({ error: 'Este préstamo ya fue devuelto' });
  }

  const { data: libro, error: errorLibro } = await supabase
    .from('libros')
    .select('id, ejemplares_disponibles')
    .eq('id', prestamo.libro_id)
    .maybeSingle();

  if (errorLibro) return res.status(500).json({ error: errorLibro.message });
  if (!libro) return res.status(404).json({ error: 'Libro asociado no encontrado' });

  const fechaHoy = new Date().toISOString().split('T')[0];

  const { data: actualizado, error: errorUpdate } = await supabase
    .from('prestamos')
    .update({ estado: 'devuelto', fecha_devolucion: fechaHoy })
    .eq('id', id)
    .select()
    .single();

  if (errorUpdate) return res.status(500).json({ error: errorUpdate.message });

  const { error: errorStock } = await supabase
    .from('libros')
    .update({ ejemplares_disponibles: libro.ejemplares_disponibles + 1 })
    .eq('id', prestamo.libro_id);

  if (errorStock) return res.status(500).json({ error: errorStock.message });

  res.json(actualizado);
});

app.use('/api/', router);                                   // Todas las rutas empiezan con /api
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

exports.handler = serverless(app);
