const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/recover', authController.recoverPassword);
router.post('/update-password', authController.updatePassword);

module.exports = router;