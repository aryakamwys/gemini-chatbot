const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { validateChatRequest } = require('../middleware/validationMiddleware');

// POST /api/chat/message - Send message to Gemini
router.post('/message', validateChatRequest, chatController.sendMessage);

// GET /api/chat/history - Get chat history (optional)
router.get('/history', chatController.getHistory);

// DELETE /api/chat/history - Clear chat history (optional)
router.delete('/history', chatController.clearHistory);

module.exports = router;
