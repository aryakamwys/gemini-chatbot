const geminiService = require('../services/geminiService');

// In-memory storage for demo purposes
// In production, use a proper database
let chatHistory = [];

const sendMessage = async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    
    // Get or create conversation
    let conversation = chatHistory.find(conv => conv.id === conversationId);
    if (!conversation) {
      conversation = {
        id: conversationId || `conv_${Date.now()}`,
        messages: [],
        createdAt: new Date()
      };
      chatHistory.push(conversation);
    }

    // Add user message to conversation
    conversation.messages.push({
      role: 'user',
      content: message,
      timestamp: new Date()
    });

    // Get response from Gemini
    const geminiResponse = await geminiService.generateResponse(message, conversation.messages);
    
    // Add assistant response to conversation
    conversation.messages.push({
      role: 'assistant',
      content: geminiResponse,
      timestamp: new Date()
    });

    // Update conversation in history
    const conversationIndex = chatHistory.findIndex(conv => conv.id === conversation.id);
    chatHistory[conversationIndex] = conversation;

    res.json({
      success: true,
      response: geminiResponse,
      conversationId: conversation.id,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Error in sendMessage:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process message',
      message: error.message
    });
  }
};

const getHistory = (req, res) => {
  try {
    const { conversationId } = req.query;
    
    if (conversationId) {
      const conversation = chatHistory.find(conv => conv.id === conversationId);
      if (!conversation) {
        return res.status(404).json({
          success: false,
          error: 'Conversation not found'
        });
      }
      return res.json({
        success: true,
        conversation
      });
    }

    // Return all conversations (limit to last 10 for demo)
    const recentConversations = chatHistory
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    res.json({
      success: true,
      conversations: recentConversations
    });

  } catch (error) {
    console.error('Error in getHistory:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve chat history'
    });
  }
};

const clearHistory = (req, res) => {
  try {
    const { conversationId } = req.body;
    
    if (conversationId) {
      const conversationIndex = chatHistory.findIndex(conv => conv.id === conversationId);
      if (conversationIndex !== -1) {
        chatHistory.splice(conversationIndex, 1);
        return res.json({
          success: true,
          message: 'Conversation cleared'
        });
      }
      return res.status(404).json({
        success: false,
        error: 'Conversation not found'
      });
    }

    // Clear all history
    chatHistory = [];
    res.json({
      success: true,
      message: 'All chat history cleared'
    });

  } catch (error) {
    console.error('Error in clearHistory:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clear chat history'
    });
  }
};

module.exports = {
  sendMessage,
  getHistory,
  clearHistory
};
