require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const tempoRoutes = require('./routes/tempoRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const profileRoutes = require('./routes/profileRoutes');
const configService = require('./services/configService');

// Configuración de la aplicación
const app = express();
const port = process.env.PORT || 3000;

// Middleware de seguridad
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.openaq.org", "https://earthdata.nasa.gov", "https://api.openweathermap.org"]
    }
  }
}));

// Middleware de compresión
app.use(compression());

// Configuración de CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://aerosense.app', 'https://www.aerosense.app'] 
    : ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // Límite de 100 requests por ventana por IP
  message: {
    error: 'Demasiadas solicitudes desde esta IP, intenta de nuevo en 15 minutos.',
    retryAfter: 15 * 60
  },
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api/', limiter);

// Middleware para parsing de JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware de logging
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`${timestamp} - ${req.method} ${req.path} - IP: ${req.ip}`);
  next();
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/tempo', tempoRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/profile', profileRoutes);

// Ruta de configuración
app.get('/api/config', async (req, res) => {
  try {
    const configInfo = await configService.getConfigInfo();
    res.json(configInfo);
  } catch (error) {
    console.error('Error al obtener la configuración:', error);
    res.status(500).json({ error: 'Error interno del servidor al obtener la configuración' });
  }
});

// Ruta de salud del sistema
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    service: 'AeroSense API',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Ruta de información del sistema
app.get('/api/info', (req, res) => {
  res.json({
    name: 'AeroSense API',
    version: '1.0.0',
    description: 'API para pronóstico de calidad del aire usando datos TEMPO de NASA',
    challenge: 'NASA Space Apps Challenge 2025',
    endpoints: {
      tempo: '/api/tempo',
      auth: '/api/auth',
      health: '/api/health',
      config: '/api/config'
    },
    documentation: '/api/docs',
    contact: {
      team: 'AeroSense Team',
      challenge: 'From EarthData to Action: Cloud Computing with Earth Observation Data for Predicting Cleaner, Safer Skies'
    }
  });
});

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint no encontrado',
    message: `La ruta ${req.originalUrl} no existe`,
    availableEndpoints: [
      '/api/health',
      '/api/info',
      '/api/tempo',
      '/api/auth'
    ]
  });
});

// Manejo global de errores
app.use((error, req, res, next) => {
  console.error('Error global:', error);
  
  // Error de validación de JSON
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      error: 'JSON inválido',
      message: 'El cuerpo de la solicitud contiene JSON malformado'
    });
  }
  
  // Error de límite de tamaño
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: 'Archivo demasiado grande',
      message: 'El tamaño del archivo excede el límite permitido'
    });
  }
  
  // Error genérico
  res.status(error.status || 500).json({
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'production' 
      ? 'Ha ocurrido un error inesperado' 
      : error.message,
    timestamp: new Date().toISOString()
  });
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
  console.log('SIGTERM recibido, cerrando servidor gracefully...');
  server.close(() => {
    console.log('Servidor cerrado');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT recibido, cerrando servidor gracefully...');
  server.close(() => {
    console.log('Servidor cerrado');
    process.exit(0);
  });
});

// Iniciar servidor
const server = app.listen(port, () => {
  console.log(`
🚀 AeroSense API Server iniciado exitosamente
📡 Puerto: ${port}
🌍 Entorno: ${process.env.NODE_ENV || 'development'}
🕒 Timestamp: ${new Date().toISOString()}
📊 Endpoints disponibles:
   - GET  /api/health (Estado del sistema)
   - GET  /api/info (Información del API)
   - GET  /api/tempo/* (Datos TEMPO y calidad del aire)
   - POST /api/auth/* (Autenticación)

🛰️  Integraciones activas:
   - NASA TEMPO Satellite Data
   - OpenAQ Ground Stations
   - Weather Data Services
   
🏆 NASA Space Apps Challenge 2025
   Challenge: From EarthData to Action
  `);
});

module.exports = app;