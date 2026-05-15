/**
 * DGD Consult AU - AI Immigration Chatbot
 * Powered by OpenAI GPT-4
 */

class AIChatWidget {
  constructor() {
    this.isOpen = false;
    this.messages = [];
    this.isTyping = false;
    
    this.init();
  }

  init() {
    this.createWidget();
    this.attachEvents();
    this.loadHistory();
  }

  createWidget() {
    if (document.getElementById('aiChatWidget')) return;

    const widget = document.createElement('div');
    widget.id = 'aiChatWidget';
    widget.className = 'ai-chat-widget';
    widget.innerHTML = `
      <button class="ai-chat-toggle" id="aiChatToggle" aria-label="Chat with AI Assistant">
        <i class="fas fa-robot"></i>
      </button>
      
      <div class="ai-chat-panel" id="aiChatPanel">
        <div class="ai-chat-header">
          <div>
            <h4><i class="fas fa-robot"></i> DGD AI Assistant</h4>
            <span class="ai-chat-status">Online</span>
          </div>
          <button class="ai-chat-close" id="aiChatClose">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="ai-chat-messages" id="aiChatMessages">
          <div class="ai-message bot">
            <strong>👋 Hello!</strong><br>
            I'm your AI immigration assistant. I can help you with:
            <ul style="margin: 10px 0; padding-left: 20px;">
              <li>Visa requirements & eligibility</li>
              <li>University admissions guidance</li>
              <li>Document checklists</li>
              <li>Cost & timeline estimates</li>
              <li>PR pathway planning</li>
            </ul>
            What would you like to know?
          </div>
        </div>
        
        <div class="ai-chat-suggestions" id="aiChatSuggestions">
          <button class="ai-chat-suggestion" data-question="What are the requirements for Australian student visa?">
            🇦🇺 Australia Student Visa
          </button>
          <button class="ai-chat-suggestion" data-question="How much does it cost to study in Canada?">
            🇨🇦 Canada Costs
          </button>
          <button class="ai-chat-suggestion" data-question="What IELTS score do I need for UK universities?">
            🇬🇧 UK IELTS Requirements
          </button>
          <button class="ai-chat-suggestion" data-question="How do I get permanent residency after studying?">
            🎯 PR Pathways
          </button>
        </div>
        
        <div class="ai-chat-input">
          <input type="text" id="aiChatInput" placeholder="Type your question..." autocomplete="off">
          <button class="ai-chat-send" id="aiChatSend">
            <i class="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(widget);
  }

  attachEvents() {
    const toggle = document.getElementById('aiChatToggle');
    const close = document.getElementById('aiChatClose');
    const panel = document.getElementById('aiChatPanel');
    const input = document.getElementById('aiChatInput');
    const send = document.getElementById('aiChatSend');
    const suggestions = document.getElementById('aiChatSuggestions');

    toggle.addEventListener('click', () => this.toggleChat());
    close.addEventListener('click', () => this.closeChat());
    
    send.addEventListener('click', () => this.sendMessage());
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.sendMessage();
    });

    // Suggestion buttons
    suggestions.addEventListener('click', (e) => {
      if (e.target.classList.contains('ai-chat-suggestion')) {
        const question = e.target.dataset.question;
        input.value = question;
        this.sendMessage();
      }
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (this.isOpen && !widget.contains(e.target)) {
        this.closeChat();
      }
    });
  }

  toggleChat() {
    const panel = document.getElementById('aiChatPanel');
    this.isOpen = !this.isOpen;
    panel.classList.toggle('active', this.isOpen);
    
    if (this.isOpen) {
      document.getElementById('aiChatInput').focus();
    }
  }

  closeChat() {
    const panel = document.getElementById('aiChatPanel');
    this.isOpen = false;
    panel.classList.remove('active');
  }

  async sendMessage() {
    const input = document.getElementById('aiChatInput');
    const message = input.value.trim();
    
    if (!message || this.isTyping) return;

    // Add user message
    this.addMessage(message, 'user');
    input.value = '';
    
    // Show typing indicator
    this.showTyping();
    
    try {
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({
          message: message,
          history: this.messages.slice(-10) // Keep last 10 messages for context
        })
      });

      const data = await response.json();
      this.hideTyping();

      if (data.success) {
        this.addMessage(data.message, 'bot');
        this.saveHistory();
      } else {
        this.addMessage(
          'I apologize, but I am having trouble connecting right now. ' +
          'Please call us at <strong>+234 906 308 6017</strong> or email <strong>admin@dgdconsult.com</strong> for immediate assistance.',
          'bot'
        );
      }
    } catch (error) {
      this.hideTyping();
      this.addMessage(
        'Sorry, I am temporarily unavailable. Our team is here to help! ' +
        'Contact us at <strong>+234 906 308 6017</strong> or click the WhatsApp button.',
        'bot'
      );
    }
  }

  addMessage(text, sender) {
    const container = document.getElementById('aiChatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-message ${sender}`;
    messageDiv.innerHTML = text;
    
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;

    // Store in history
    this.messages.push({
      role: sender === 'user' ? 'user' : 'assistant',
      content: text.replace(/<[^>]*>/g, '') // Strip HTML for history
    });
  }

  showTyping() {
    this.isTyping = true;
    const container = document.getElementById('aiChatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'ai-message bot typing-indicator';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = '<span class="typing-cursor">Thinking...</span>';
    
    container.appendChild(typingDiv);
    container.scrollTop = container.scrollHeight;
  }

  hideTyping() {
    this.isTyping = false;
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
  }

  saveHistory() {
    // Keep only last 20 messages
    const trimmed = this.messages.slice(-20);
    localStorage.setItem('aiChatHistory', JSON.stringify(trimmed));
  }

  loadHistory() {
    try {
      const saved = localStorage.getItem('aiChatHistory');
      if (saved) {
        this.messages = JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load chat history');
    }
  }

  clearHistory() {
    this.messages = [];
    localStorage.removeItem('aiChatHistory');
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new AIChatWidget();
});


