const express = require('express');
const router = express.Router();
const stationsController = require('../controllers/stationsController');

/**
 * @swagger
 * /api/stations/nearby:
 *   get:
 *     summary: Obtiene estaciones cercanas basadas en coordenadas geográficas
 *     tags: [Stations]
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitud
 *       - in: query
 *         name: lng
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitud
 *       - in: query
 *         name: radius
 *         required: true
 *         schema:
 *           type: number
 *         description: Radio de búsqueda en kilómetros
 *     responses:
 *       200:
 *         description: Lista de estaciones cercanas
 *       400:
 *         description: Parámetros inválidos
 *       500:
 *         description: Error del servidor
 */
router.get('/nearby', stationsController.getNearbyStations);

/**
 * @swagger
 * /api/stations/{id}/data:
 *   get:
 *     summary: Obtiene datos históricos de una estación específica
 *     tags: [Stations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la estación
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio para filtrar (opcional)
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin para filtrar (opcional)
 *     responses:
 *       200:
 *         description: Datos históricos de la estación
 *       404:
 *         description: Estación no encontrada
 *       500:
 *         description: Error del servidor
 */
router.get('/:id/data', stationsController.getStationData);

/**
 * @swagger
 * /api/stations/{id}/data:
 *   post:
 *     summary: Registra nuevas mediciones de calidad del aire para una estación
 *     tags: [Stations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la estación
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - timestamp
 *             properties:
 *               timestamp:
 *                 type: string
 *                 format: date-time
 *               pm25:
 *                 type: number
 *               pm10:
 *                 type: number
 *               no2:
 *                 type: number
 *               so2:
 *                 type: number
 *               co:
 *                 type: number
 *               o3:
 *                 type: number
 *               measurement_method:
 *                 type: string
 *     responses:
 *       201:
 *         description: Medición registrada con éxito
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Estación no encontrada
 *       500:
 *         description: Error del servidor
 */
router.post('/:id/data', stationsController.addStationData);

/**
 * @swagger
 * /api/stations/status:
 *   get:
 *     summary: Obtiene el estado operativo de todas las estaciones
 *     tags: [Stations]
 *     responses:
 *       200:
 *         description: Estado de las estaciones
 *       500:
 *         description: Error del servidor
 */
router.get('/status', stationsController.getStationsStatus);

module.exports = router;