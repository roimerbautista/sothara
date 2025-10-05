const profileService = require('../services/profileService');

exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id; // Asumiendo que el ID del usuario está disponible en req.user
    const profile = await profileService.getProfile(userId);
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id; // Asumiendo que el ID del usuario está disponible en req.user
    const updates = req.body;
    console.log('Received updates for profile:', updates); // Add this line
    const updatedProfile = await profileService.updateProfile(userId, updates);
    res.status(200).json(updatedProfile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};