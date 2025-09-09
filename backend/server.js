require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');
const port = process.env.PORT || 3000;
const tempoApiKey = process.env.TEMPO_API_KEY;
const supabase = require('./services/supabase');

app.use(express.json());
app.use(cors());

// Placeholder para API de datos TEMPO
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

// User registration endpoint
app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body;

  try {
    const { user, error } = await supabase.auth.signUp({
      email: email,
      password: password,
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({ message: 'User registered successfully', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User login endpoint
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    res.status(200).json({ message: 'Logged in successfully', session: data.session, user: data.user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});