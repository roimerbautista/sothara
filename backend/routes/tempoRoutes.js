const express = require('express');
const router = express.Router();
const tempoController = require('../controllers/tempoController');

/**
 * @swagger
 * /api/tempo/data:
 *   get:
 *     summary: Obtener datos TEMPO para una ubicación específica
 *     tags: [TEMPO]
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitud
 *       - in: query
 *         name: lon
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitud
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de inicio (ISO 8601)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de fin (ISO 8601)
 *     responses:
 *       200:
 *         description: Datos TEMPO obtenidos exitosamente
 *       400:
 *         description: Parámetros requeridos faltantes
 *       500:
 *         description: Error del servidor
 */
router.get('/data', tempoController.getTempoData);

/**
 * @swagger
 * /api/tempo/forecast:
 *   get:
 *     summary: Obtener pronóstico basado en datos TEMPO
 *     tags: [TEMPO]
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitud
 *       - in: query
 *         name: lon
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitud
 *       - in: query
 *         name: hours
 *         schema:
 *           type: integer
 *           default: 24
 *         description: Horas de pronóstico
 *     responses:
 *       200:
 *         description: Pronóstico generado exitosamente
 *       400:
 *         description: Parámetros requeridos faltantes
 *       500:
 *         description: Error del servidor
 */
router.get('/forecast', tempoController.getTempoForecast);

/**
 * @swagger
 * /api/tempo/integrated:
 *   get:
 *     summary: Obtener datos integrados de múltiples fuentes
 *     tags: [TEMPO]
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitud
 *       - in: query
 *         name: lon
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitud
 *       - in: query
 *         name: radius
 *         schema:
 *           type: number
 *           default: 25
 *         description: Radio de búsqueda en km
 *     responses:
 *       200:
 *         description: Datos integrados obtenidos exitosamente
 *       400:
 *         description: Parámetros requeridos faltantes
 *       500:
 *         description: Error del servidor
 */
router.get('/integrated', tempoController.getIntegratedData);

/**
 * @swagger
 * /api/tempo/stations:
 *   get:
 *     summary: Obtener estaciones de monitoreo cercanas
 *     tags: [TEMPO]
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitud
 *       - in: query
 *         name: lon
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitud
 *       - in: query
 *         name: radius
 *         schema:
 *           type: number
 *           default: 50
 *         description: Radio de búsqueda en km
 *     responses:
 *       200:
 *         description: Estaciones encontradas exitosamente
 *       400:
 *         description: Parámetros requeridos faltantes
 *       500:
 *         description: Error del servidor
 */
router.get('/stations', tempoController.getNearbyStations);

/**
 * @swagger
 * /api/tempo/weather:
 *   get:
 *     summary: Obtener pronóstico meteorológico
 *     tags: [TEMPO]
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitud
 *       - in: query
 *         name: lon
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitud
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 5
 *         description: Días de pronóstico
 *     responses:
 *       200:
 *         description: Pronóstico meteorológico obtenido exitosamente
 *       400:
 *         description: Parámetros requeridos faltantes
 *       500:
 *         description: Error del servidor
 */
router.get('/weather', tempoController.getWeatherForecast);

/**
 * @swagger
 * /api/tempo/availability:
 *   get:
 *     summary: Obtener estadísticas de disponibilidad de datos
 *     tags: [TEMPO]
 *     responses:
 *       200:
 *         description: Estadísticas de disponibilidad obtenidas exitosamente
 *       500:
 *         description: Error del servidor
 */
router.get('/availability', tempoController.getDataAvailability);

/**
 * @swagger
 * /api/tempo/regional-analysis:
 *   post:
 *     summary: Obtener análisis regional de calidad del aire
 *     tags: [TEMPO]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               locations:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     lat:
 *                       type: number
 *                     lon:
 *                       type: number
 *                     name:
 *                       type: string
 *     responses:
 *       200:
 *         description: Análisis regional completado exitosamente
 *       400:
 *         description: Datos de ubicaciones requeridos
 *       500:
 *         description: Error del servidor
 */
router.post('/regional-analysis', tempoController.getRegionalAnalysis);

module.exports = router;