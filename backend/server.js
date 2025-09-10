// Cargar variables de entorno desde .env
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;
const tempoApiKey = process.env.TEMPO_API_KEY;
const supabase = require('./services/supabase');

// Importar rutas
const tempoRoutes = require('./routes/tempoRoutes');

app.use(express.json());
app.use(cors());

// Configurar rutas
app.use('/api/tempo', tempoRoutes);

// Placeholder para API de calidad del aire (mantener para compatibilidad)
app.get('/api/air-quality', (req, res) => {
  // Usar tempoApiKey aquí si es necesario, por ejemplo en una llamada real a la API
  res.json({ message: `Datos de calidad del aire de TEMPO (placeholder) - API Key: ${tempoApiKey || 'No proporcionada'}` });
});

// Endpoint de prueba para Supabase
app.get('/api/test-supabase', async (req, res) => {
  try {
    const { data, error } = await supabase.from('test_table').select('*').limit(1); // Reemplaza 'test_table' con una tabla real
    if (error) throw error;
    res.json({ message: 'Conexión a Supabase exitosa', data });
  } catch (error) {
    res.status(500).json({ message: 'Error en Supabase', error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});