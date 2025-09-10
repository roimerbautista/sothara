const express = require('express');
const router = express.Router();
const tempoController = require('../controllers/tempoController');

/**
 * @swagger
 * /api/tempo/sync:
 *   get:
 *     summary: Sincroniza datos con la API de NASA TEMPO
 *     tags: [TEMPO]
 *     parameters:
 *       - in: query
 *         name: min_lon
 *         schema:
 *           type: number
 *         description: Longitud mínima para bbox
 *       - in: query
 *         name: min_lat
 *         schema:
 *           type: number
 *         description: Latitud mínima para bbox
 *       - in: query
 *         name: max_lon
 *         schema:
 *           type: number
 *         description: Longitud máxima para bbox
 *       - in: query
 *         name: max_lat
 *         schema:
 *           type: number
 *         description: Latitud máxima para bbox
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *         description: Fecha de inicio (YYYY-MM-DD)
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *         description: Fecha de fin (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Datos sincronizados correctamente
 *       500:
 *         description: Error al sincronizar datos
 */
router.get('/sync', tempoController.syncWithNasaApi);

/**
 * @swagger
 * /api/tempo/data:
 *   get:
 *     summary: Obtiene datos TEMPO con filtros espaciales y temporales
 *     tags: [TEMPO]
 *     parameters:
 *       - in: query
 *         name: min_lon
 *         schema:
 *           type: number
 *         description: Longitud mínima para bbox
 *       - in: query
 *         name: min_lat
 *         schema:
 *           type: number
 *         description: Latitud mínima para bbox
 *       - in: query
 *         name: max_lon
 *         schema:
 *           type: number
 *         description: Longitud máxima para bbox
 *       - in: query
 *         name: max_lat
 *         schema:
 *           type: number
 *         description: Latitud máxima para bbox
 *       - in: query
 *         name: lon
 *         schema:
 *           type: number
 *         description: Longitud central para búsqueda por radio
 *       - in: query
 *         name: lat
 *         schema:
 *           type: number
 *         description: Latitud central para búsqueda por radio
 *       - in: query
 *         name: distance
 *         schema:
 *           type: number
 *         description: Distancia en kilómetros para búsqueda por radio
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de inicio para filtro temporal
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de fin para filtro temporal
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página para paginación
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Límite de resultados por página
 *     responses:
 *       200:
 *         description: Datos TEMPO obtenidos correctamente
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
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Número máximo de registros a devolver
 *     responses:
 *       200:
 *         description: Datos TEMPO recientes obtenidos correctamente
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
 *             type: object
 *             properties:
 *               location:
 *                 type: object
 *                 description: Ubicación geográfica en formato GeoJSON
 *               timestamp:
 *                 type: string
 *                 format: date-time
 *                 description: Fecha y hora de la medición
 *               no2:
 *                 type: number
 *                 description: Nivel de dióxido de nitrógeno
 *               formaldehyde:
 *                 type: number
 *                 description: Nivel de formaldehído
 *               ozone:
 *                 type: number
 *                 description: Nivel de ozono
 *               quality_index:
 *                 type: number
 *                 description: Índice de calidad
 *     responses:
 *       201:
 *         description: Datos TEMPO insertados correctamente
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
 *         name: min_lon
 *         schema:
 *           type: number
 *         description: Longitud mínima para bbox
 *       - in: query
 *         name: min_lat
 *         schema:
 *           type: number
 *         description: Latitud mínima para bbox
 *       - in: query
 *         name: max_lon
 *         schema:
 *           type: number
 *         description: Longitud máxima para bbox
 *       - in: query
 *         name: max_lat
 *         schema:
 *           type: number
 *         description: Latitud máxima para bbox
 *       - in: query
 *         name: lon
 *         schema:
 *           type: number
 *         description: Longitud central para búsqueda por radio
 *       - in: query
 *         name: lat
 *         schema:
 *           type: number
 *         description: Latitud central para búsqueda por radio
 *       - in: query
 *         name: distance
 *         schema:
 *           type: number
 *         description: Distancia en kilómetros para búsqueda por radio
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de inicio para filtro temporal
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Fecha de fin para filtro temporal
 *     responses:
 *       200:
 *         description: Estadísticas TEMPO obtenidas correctamente
 *       500:
 *         description: Error del servidor
 */
router.get('/statistics', tempoController.getTempoStatistics);

module.exports = router;