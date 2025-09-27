const express = require('express');
const router = express.Router();
const groundStationsController = require('../controllers/groundStationsController');

/**
 * @swagger
 * /api/ground-stations:
 *   get:
 *     summary: Obtiene una lista de todas las estaciones de monitoreo terrestres
 *     tags: [GroundStations]
 *     responses:
 *       200:
 *         description: Lista de estaciones terrestres
 *       500:
 *         description: Error del servidor
 */
router.get('/', groundStationsController.getAllGroundStations);

/**
 * @swagger
 * /api/ground-stations/{id}:
 *   get:
 *     summary: Obtiene una estación terrestre por su ID
 *     tags: [GroundStations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la estación terrestre
 *     responses:
 *       200:
 *         description: Datos de la estación terrestre
 *       404:
 *         description: Estación no encontrada
 *       500:
 *         description: Error del servidor
 */
router.get('/:id', groundStationsController.getGroundStationById);

/**
 * @swagger
 * /api/ground-stations:
 *   post:
 *     summary: Crea una nueva estación terrestre
 *     tags: [GroundStations]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - station_id
 *               - name
 *               - location
 *             properties:
 *               station_id:
 *                 type: string
 *               name:
 *                 type: string
 *               agency:
 *                 type: string
 *               location:
 *                 type: object
 *               elevation:
 *                 type: number
 *               station_type:
 *                 type: string
 *                 enum: [urban, suburban, rural, industrial, background]
 *               status:
 *                 type: string
 *                 enum: [active, inactive, maintenance]
 *               metadata:
 *                 type: object
 *               region_id:
 *                 type: string
 *     responses:
 *       201:
 *         description: Estación terrestre creada con éxito
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: Conflicto, ya existe una estación con ese ID
 *       500:
 *         description: Error del servidor
 */
router.post('/', groundStationsController.createGroundStation);

/**
 * @swagger
 * /api/ground-stations/{id}:
 *   put:
 *     summary: Actualiza una estación terrestre existente
 *     tags: [GroundStations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la estación terrestre
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               station_id:
 *                 type: string
 *               name:
 *                 type: string
 *               agency:
 *                 type: string
 *               location:
 *                 type: object
 *               elevation:
 *                 type: number
 *               station_type:
 *                 type: string
 *                 enum: [urban, suburban, rural, industrial, background]
 *               status:
 *                 type: string
 *                 enum: [active, inactive, maintenance]
 *               metadata:
 *                 type: object
 *               region_id:
 *                 type: string
 *     responses:
 *       200:
 *         description: Estación terrestre actualizada con éxito
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Estación no encontrada
 *       409:
 *         description: Conflicto, ya existe otra estación con ese ID
 *       500:
 *         description: Error del servidor
 */
router.put('/:id', groundStationsController.updateGroundStation);

/**
 * @swagger
 * /api/ground-stations/{id}:
 *   delete:
 *     summary: Elimina una estación terrestre
 *     tags: [GroundStations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la estación terrestre
 *     responses:
 *       200:
 *         description: Estación terrestre eliminada con éxito
 *       404:
 *         description: Estación no encontrada
 *       500:
 *         description: Error del servidor
 */
router.delete('/:id', groundStationsController.deleteGroundStation);

module.exports = router;