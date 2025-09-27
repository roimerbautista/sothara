require('dotenv').config();
const express = require('express');
const authRoutes = require('./routes/authRoutes');
const tempoRoutes = require('./routes/tempoRoutes');
const app = express();
const cors = require('cors');
const port = process.env.PORT || 3000;
const tempoApiKey = process.env.TEMPO_API_KEY;
const supabase = require('./services/supabase');
const groundStationsRoutes = require('./routes/groundStationsRoutes');
const stationsRoutes = require('./routes/stationsRoutes');

app.use(express.json());
app.use(cors());

app.use('/api/auth', authRoutes);
app.use('/api/tempo', tempoRoutes);
app.use('/api/ground-stations', groundStationsRoutes);
app.use('/api/stations', stationsRoutes);
app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});