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
//   libros (GET, GET/:id, POST, PUT, DELETE), autores, socios, prestamos...

app.use('/api/', router);                                   // Todas las rutas empiezan con /api
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

exports.handler = serverless(app);
