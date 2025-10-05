const express = require('express');
const profileController = require('../controllers/profileController');
const authMiddleware = require('../middleware/authMiddleware'); // Asumiendo que tienes un middleware de autenticación

const router = express.Router();

// Ruta para obtener el perfil del usuario autenticado
router.get('/', authMiddleware, profileController.getProfile);

// Ruta para actualizar el perfil del usuario autenticado
router.put('/', authMiddleware, profileController.updateProfile);

module.exports = router;