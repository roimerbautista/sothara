const supabase = require('../services/supabase');

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No authorization token provided.' });
  }

  try {
    const { data, error } = await supabase.auth.getUser(token);

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    req.user = data.user; // Adjuntar el usuario a la solicitud
    console.log('User attached to request:', req.user); // Add this line for debugging
    next();
  } catch (error) {
    res.status(500).json({ error: 'Failed to authenticate token.' });
  }
};

module.exports = authMiddleware;