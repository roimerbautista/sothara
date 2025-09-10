const express = require('express');
const router = express.Router();
const tempoController = require('../controllers/tempoController');

/**
 * @swagger
 * /api/tempo/data:
 *   get:
 *     summary: Obtiene datos satelitales TEMPO con filtros espaciales y temporales
 *     tags: [TEMPO]
 *     parameters:
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de inicio (ISO 8601)
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de fin (ISO 8601)
 *       - in: query
 *         name: bbox
 *         schema:
 *           type: string
 *         description: Bounding box [min_lon,min_lat,max_lon,max_lat]
 *       - in: query
 *         name: radius
 *         schema:
 *           type: string
 *         description: Radio de búsqueda {lon, lat, distance_km}
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *         description: Límite de resultados por página
 *       - in: query
 *         name: pollutant
 *         schema:
 *           type: string
 *           enum: [no2, o3, hcho]
 *         description: Filtrar por contaminante específico
 *     responses:
 *       200:
 *         description: Lista de datos TEMPO
 *       500:
 *         description: Error del servidor
 */
router.get('/data', tempoController.getTempoData);

/**
 * @swagger
 * /api/tempo/latest:
 *   get:
 *     summary: Obtiene los datos TEMPO más recientes
 *     tags: [TEMPO]
 *     parameters:
 *       - in: query
 *         name: hours
 *         schema:
 *           type: integer
 *           default: 24
 *         description: Últimas X horas
 *       - in: query
 *         name: bbox
 *         schema:
 *           type: string
 *         description: Bounding box [min_lon,min_lat,max_lon,max_lat]
 *       - in: query
 *         name: radius
 *         schema:
 *           type: string
 *         description: Radio de búsqueda {lon, lat, distance_km}
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *         description: Límite de resultados
 *     responses:
 *       200:
 *         description: Datos TEMPO más recientes
 *       500:
 *         description: Error del servidor
 */
router.get('/latest', tempoController.getLatestTempoData);

/**
 * @swagger
 * /api/tempo/data:
 *   post:
 *     summary: Inserta nuevos datos TEMPO
 *     tags: [TEMPO]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *               required:
 *                 - timestamp
 *                 - latitude
 *                 - longitude
 *               properties:
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 latitude:
 *                   type: number
 *                 longitude:
 *                   type: number
 *                 no2_column_density:
 *                   type: number
 *                 o3_column_density:
 *                   type: number
 *                 hcho_column_density:
 *                   type: number
 *                 quality_flag:
 *                   type: integer
 *                 solar_zenith_angle:
 *                   type: number
 *                 viewing_zenith_angle:
 *                   type: number
 *     responses:
 *       201:
 *         description: Datos insertados correctamente
 *       400:
 *         description: Datos inválidos
 *       500:
 *         description: Error del servidor
 */
router.post('/data', tempoController.insertTempoData);

/**
 * @swagger
 * /api/tempo/statistics:
 *   get:
 *     summary: Obtiene estadísticas de datos TEMPO
 *     tags: [TEMPO]
 *     parameters:
 *       - in: query
 *         name: start_date
 *         required: true
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de inicio (ISO 8601)
 *       - in: query
 *         name: end_date
 *         required: true
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de fin (ISO 8601)
 *       - in: query
 *         name: bbox
 *         schema:
 *           type: string
 *         description: Bounding box [min_lon,min_lat,max_lon,max_lat]
 *       - in: query
 *         name: pollutant
 *         schema:
 *           type: string
 *           enum: [no2, o3, hcho]
 *           default: no2
 *         description: Contaminante para estadísticas
 *     responses:
 *       200:
 *         description: Estadísticas de datos TEMPO
 *       400:
 *         description: Parámetros inválidos
 *       500:
 *         description: Error del servidor
 */
router.get('/statistics', tempoController.getTempoStatistics);

module.exports = router;