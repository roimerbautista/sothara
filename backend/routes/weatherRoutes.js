const express = require('express');
const router = express.Router();
const weatherService = require('../services/weatherService');

router.get('/current', async (req, res) => {
  const { lat, lon } = req.query;
  try {
    const weatherData = await weatherService.getCurrentWeather(parseFloat(lat), parseFloat(lon));
    res.json(weatherData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;