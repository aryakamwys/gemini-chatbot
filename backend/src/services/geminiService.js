const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY is required');
    }
    this.genAI = new GoogleGenerativeAI(this.apiKey);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  }

  async generateResponse(userMessage, conversationHistory = []) {
    try {
      // Check if API key is configured
      if (!this.apiKey || this.apiKey === 'your_gemini_api_key_here') {
        // Return fallback response for testing
        return this.getFallbackResponse(userMessage);
      }

      // Build conversation context
      let conversationContext = '';
      if (conversationHistory.length > 0) {
        conversationContext = conversationHistory
          .slice(-10) // Keep last 10 messages for context
          .map(msg => `${msg.role}: ${msg.content}`)
          .join('\n');
      }

      // Create prompt with context
      const prompt = conversationContext 
        ? `Previous conversation:\n${conversationContext}\n\nUser: ${userMessage}\nAssistant:`
        : `User: ${userMessage}\nAssistant:`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return text.trim();

    } catch (error) {
      console.error('Gemini API Error:', error);
      
      // Handle specific Gemini API errors
      if (error.message.includes('API key')) {
        return this.getFallbackResponse(userMessage);
      }
      if (error.message.includes('quota')) {
        throw new Error('Gemini API quota exceeded');
      }
      if (error.message.includes('safety')) {
        throw new Error('Content blocked by safety filters');
      }
      
      throw new Error(`Gemini API error: ${error.message}`);
    }
  }

  getFallbackResponse(userMessage) {
    const responses = [
      `Hello! I received your message: "${userMessage}". This is a fallback response because the Gemini API key is not configured yet. To get real AI responses, please set up your Gemini API key in the .env file.`,
      `Thanks for your message: "${userMessage}". I'm currently running in demo mode. To enable full AI functionality, please configure your Gemini API key.`,
      `I understand you said: "${userMessage}". This is a test response. For real AI responses, please add your Gemini API key to the backend/.env file.`,
      `Your message "${userMessage}" was received! This is a placeholder response. To get AI-powered responses, please set up your Gemini API key.`
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  }

  async generateStreamingResponse(userMessage, conversationHistory = []) {
    try {
      // Build conversation context
      let conversationContext = '';
      if (conversationHistory.length > 0) {
        conversationContext = conversationHistory
          .slice(-10)
          .map(msg => `${msg.role}: ${msg.content}`)
          .join('\n');
      }

      const prompt = conversationContext 
        ? `Previous conversation:\n${conversationContext}\n\nUser: ${userMessage}\nAssistant:`
        : `User: ${userMessage}\nAssistant:`;

      const result = await this.model.generateContentStream(prompt);
      
      return result;

    } catch (error) {
      console.error('Gemini Streaming API Error:', error);
      throw new Error(`Gemini streaming error: ${error.message}`);
    }
  }
}

module.exports = new GeminiService();
