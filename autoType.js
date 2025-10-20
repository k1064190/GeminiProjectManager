// ABOUTME: Handles automatic typing and submission of system prompts in Gemini chat
// Simulates user input to inject system prompts into new chats

const AutoType = {
  findChatInput() {
    const selectors = [
      'textarea[placeholder*="Enter"]',
      'textarea[placeholder*="Message"]',
      'div[contenteditable="true"]',
      'textarea',
      '[role="textbox"]'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && this.isVisibleAndEditable(element)) {
        return element;
      }
    }

    return null;
  },

  isVisibleAndEditable(element) {
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && 
           style.visibility !== 'hidden' && 
           !element.disabled &&
           element.offsetParent !== null;
  },

  findSendButton() {
    const buttons = document.querySelectorAll('button');
    
    for (const button of buttons) {
      const ariaLabel = button.getAttribute('aria-label') || '';
      const text = button.textContent.toLowerCase();
      
      if (ariaLabel.toLowerCase().includes('send') || 
          text.includes('send') || 
          text.includes('보내기') ||
          button.querySelector('[data-icon-name="send"]') ||
          button.querySelector('svg')) {
        
        const rect = button.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          return button;
        }
      }
    }

    return null;
  },

  async typeText(text, inputElement) {
    if (!inputElement) return false;

    if (inputElement.tagName === 'TEXTAREA' || inputElement.tagName === 'INPUT') {
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
      ).set;
      
      nativeInputValueSetter.call(inputElement, text);
      
      const events = [
        new Event('input', { bubbles: true }),
        new Event('change', { bubbles: true }),
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
        new KeyboardEvent('keyup', { key: 'Enter', bubbles: true })
      ];
      
      events.forEach(event => inputElement.dispatchEvent(event));
    } else if (inputElement.contentEditable === 'true') {
      inputElement.textContent = text;
      
      const events = [
        new InputEvent('input', { bubbles: true, inputType: 'insertText' }),
        new Event('change', { bubbles: true })
      ];
      
      events.forEach(event => inputElement.dispatchEvent(event));
    }

    return true;
  },

  async submitMessage() {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const input = this.findChatInput();
    if (input) {
      input.focus();
      
      const enterEvent = new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      });
      
      input.dispatchEvent(enterEvent);
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const keyupEvent = new KeyboardEvent('keyup', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      });
      
      input.dispatchEvent(keyupEvent);
      
      return true;
    }

    return false;
  },

  async injectSystemPrompt(systemPrompt) {
    const maxAttempts = 10;
    let attempts = 0;

    const fullPrompt = `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚙️ SYSTEM CONFIGURATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${systemPrompt}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ REQUIRED RESPONSE FORMAT:

You MUST respond with EXACTLY this message and nothing else:

"I understand the system prompt."

Do NOT add any explanation, analysis, or additional text.
Do NOT discuss the contents of the system prompt.
Just reply: "I understand the system prompt."
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

    while (attempts < maxAttempts) {
      const input = this.findChatInput();
      
      if (input) {
        const success = await this.typeText(fullPrompt, input);
        
        if (success) {
          const submitted = await this.submitMessage();
          return submitted;
        }
      }

      attempts++;
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.error('Failed to inject system prompt: chat input not found');
    return false;
  }
};
