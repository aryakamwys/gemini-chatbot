class GeminiChatbot {
    constructor() {
        this.apiUrl = 'http://localhost:3000/api/chat';
        this.conversationId = this.generateConversationId();
        this.isLoading = false;
        this.theme = localStorage.getItem('theme') || 'light';
        
        this.initializeElements();
        this.attachEventListeners();
        this.applyTheme();
        this.initializeChat();
    }

    initializeElements() {
        this.chatMessages = document.getElementById('chatMessages');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.charCount = document.getElementById('charCount');
        this.typingIndicator = document.getElementById('typingIndicator');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.errorModal = document.getElementById('errorModal');
        this.errorMessage = document.getElementById('errorMessage');
        this.closeErrorModal = document.getElementById('closeErrorModal');
        this.retryButton = document.getElementById('retryButton');
        this.clearChat = document.getElementById('clearChat');
        this.toggleTheme = document.getElementById('toggleTheme');
        
        // Clean interface - no additional elements needed
    }

    attachEventListeners() {
        // Send message events
        if (this.sendButton) {
            this.sendButton.addEventListener('click', () => this.sendMessage());
        }
        this.messageInput.addEventListener('keydown', (e) => this.handleKeyDown(e));
        this.messageInput.addEventListener('input', () => this.handleInputChange());

        // Modal events
        if (this.closeErrorModal) {
            this.closeErrorModal.addEventListener('click', () => this.hideErrorModal());
        }
        if (this.retryButton) {
            this.retryButton.addEventListener('click', () => this.retryLastMessage());
        }

        // Chat management
        if (this.clearChat) {
            this.clearChat.addEventListener('click', () => this.clearChatHistory());
        }
        if (this.toggleTheme) {
            this.toggleTheme.addEventListener('click', () => this.toggleThemeMode());
        }

        // Auto-resize textarea
        this.messageInput.addEventListener('input', () => this.autoResizeTextarea());
    }

    initializeChat() {
        this.updateCharCount();
        if (this.messageInput) {
            this.messageInput.focus();
        }
    }

    generateConversationId() {
        return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    handleKeyDown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.sendMessage();
        }
    }

    handleInputChange() {
        this.updateCharCount();
        this.updateSendButton();
        this.autoResizeTextarea();
    }

    updateCharCount() {
        if (!this.charCount) return;
        
        const length = this.messageInput.value.length;
        this.charCount.textContent = `${length}/4000`;
        
        if (length > 3500) {
            this.charCount.style.color = '#dc3545';
        } else if (length > 3000) {
            this.charCount.style.color = '#ffc107';
        } else {
            this.charCount.style.color = '#6c757d';
        }
    }

    updateSendButton() {
        const hasText = this.messageInput.value.trim().length > 0;
        if (this.sendButton) {
            this.sendButton.disabled = !hasText || this.isLoading;
        }
    }

    autoResizeTextarea() {
        if (!this.messageInput) return;
        
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 120) + 'px';
    }

    async sendMessage() {
        if (!this.messageInput) {
            console.error('Message input not found');
            return;
        }
        
        const message = this.messageInput.value.trim();
        if (!message || this.isLoading) {
            console.log('Message blocked:', { message, isLoading: this.isLoading });
            return;
        }

        console.log('Sending message:', message);
        this.isLoading = true;
        this.updateSendButton();
        this.addMessage('user', message);
        this.messageInput.value = '';
        this.updateCharCount();
        this.autoResizeTextarea();
        this.showTypingIndicator();

        try {
            const response = await this.callGeminiAPI(message);
            this.hideTypingIndicator();
            this.addMessage('bot', response);
        } catch (error) {
            console.error('Error sending message:', error);
            this.hideTypingIndicator();
            this.showError(error.message);
        } finally {
            this.isLoading = false;
            this.updateSendButton();
            this.messageInput.focus();
        }
    }

    async callGeminiAPI(message) {
        const response = await fetch(`${this.apiUrl}/message`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                conversationId: this.conversationId
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return data.response;
    }

    addMessage(role, content) {
        if (!this.chatMessages) {
            console.error('Chat messages container not found');
            return;
        }
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        
        const timestamp = new Date().toLocaleTimeString();
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas ${role === 'user' ? 'fa-user' : 'fa-robot'}"></i>
            </div>
            <div class="message-content">
                <div class="message-text">${this.formatMessage(content)}</div>
                <div class="message-time">${timestamp}</div>
            </div>
        `;

        // Remove welcome message if it exists
        const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }

        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    formatMessage(content) {
        // Basic markdown-like formatting
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>');
    }

    showTypingIndicator() {
        this.typingIndicator.classList.add('show');
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.typingIndicator.classList.remove('show');
    }

    scrollToBottom() {
        setTimeout(() => {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }, 100);
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorModal.classList.add('show');
    }

    hideErrorModal() {
        this.errorModal.classList.remove('show');
    }

    async retryLastMessage() {
        this.hideErrorModal();
        const lastUserMessage = this.chatMessages.querySelector('.message.user:last-child .message-text');
        if (lastUserMessage) {
            const message = lastUserMessage.textContent;
            this.messageInput.value = message;
            this.updateCharCount();
            this.updateSendButton();
            await this.sendMessage();
        }
    }

    async clearChatHistory() {
        if (confirm('Are you sure you want to clear the chat history?')) {
            try {
                await fetch(`${this.apiUrl}/history`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        conversationId: this.conversationId
                    })
                });
            } catch (error) {
                console.error('Error clearing chat history:', error);
            }

            // Clear UI
            this.chatMessages.innerHTML = `
                <div class="welcome-message">
                    <div class="bot-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="message-content">
                        <p>Hello! I'm Gemini AI Assistant. How can I help you today?</p>
                    </div>
                </div>
            `;
            
            this.conversationId = this.generateConversationId();
        }
    }

    toggleThemeMode() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.theme);
        this.applyTheme();
    }

    applyTheme() {
        const body = document.body;
        if (this.toggleTheme) {
            const themeIcon = this.toggleTheme.querySelector('i');
            
            if (this.theme === 'dark') {
                body.classList.add('dark-theme');
                themeIcon.className = 'fas fa-sun';
            } else {
                body.classList.remove('dark-theme');
                themeIcon.className = 'fas fa-moon';
            }
        }
    }

    // Clean interface - no additional methods needed
}

// Initialize the chatbot when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new GeminiChatbot();
});

// Handle connection errors
window.addEventListener('online', () => {
    console.log('Connection restored');
});

window.addEventListener('offline', () => {
    console.log('Connection lost');
});
