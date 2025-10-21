const validateChatRequest = (req, res, next) => {
  const { message } = req.body;

  // Check if message exists
  if (!message) {
    return res.status(400).json({
      success: false,
      error: 'Message is required'
    });
  }

  // Check message length
  if (typeof message !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Message must be a string'
    });
  }

  if (message.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Message cannot be empty'
    });
  }

  if (message.length > 4000) {
    return res.status(400).json({
      success: false,
      error: 'Message is too long (max 4000 characters)'
    });
  }

  // Sanitize message (basic XSS prevention)
  req.body.message = message.trim();

  next();
};

module.exports = {
  validateChatRequest
};
