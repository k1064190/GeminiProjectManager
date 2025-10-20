// ABOUTME: Main content script orchestrator for Gemini Project Manager
// Coordinates all modules and handles user interactions

(function() {
  'use strict';

  console.log('Gemini Project Manager: Initializing...');

  function waitForPageReady() {
    if (document.readyState === 'complete') {
      initialize();
    } else {
      window.addEventListener('load', initialize);
    }
  }

  function initialize() {
    console.log('Gemini Project Manager: Page ready, starting initialization');

    URLMonitor.init();

    setTimeout(() => {
      GeminiUI.init();
    }, 1000);

    setupEventListeners();

    console.log('Gemini Project Manager: Initialization complete');
  }

  function setupEventListeners() {
    window.addEventListener('gemini-new-chat-requested', async (event) => {
      const { projectId } = event.detail;
      await handleNewChatRequest(projectId);
    });
  }

  async function handleNewChatRequest(projectId) {
    const project = GeminiStorage.getAllProjects().find(p => p.id === projectId);
    
    if (!project) {
      console.error('Project not found:', projectId);
      return;
    }

    URLMonitor.setPendingProject(projectId);

    const newChatButton = findGeminiNewChatButton();
    if (newChatButton && !newChatButton.disabled) {
      newChatButton.click();
      await waitForNewChatPage();
    }

    if (project.systemPrompt) {
      const success = await AutoType.injectSystemPrompt(project.systemPrompt);
      if (!success) {
        console.error('Failed to inject system prompt');
        URLMonitor.setPendingProject(null);
      }
    }
  }

  function findGeminiNewChatButton() {
    const selectors = [
      'button[data-test-id="expanded-button"]',
      'button.side-nav-action-button',
      'button.side-nav-action-collapsed-button'
    ];

    for (const selector of selectors) {
      const button = document.querySelector(selector);
      if (button) {
        const icon = button.querySelector('mat-icon[data-mat-icon-name="edit_square"]');
        if (icon) {
          return button;
        }
      }
    }

    const buttons = document.querySelectorAll('button');
    for (const button of buttons) {
      const icon = button.querySelector('mat-icon[data-mat-icon-name="edit_square"]');
      if (icon) {
        return button;
      }
    }

    return null;
  }

  async function waitForNewChatPage() {
    const maxWaitTime = 5000;
    const checkInterval = 100;
    let elapsed = 0;

    return new Promise((resolve) => {
      const checkUrl = setInterval(() => {
        const currentUrl = window.location.href;
        const isNewChatPage = currentUrl === 'https://gemini.google.com/app' || 
                             currentUrl === 'https://gemini.google.com/app/';
        
        if (isNewChatPage || elapsed >= maxWaitTime) {
          clearInterval(checkUrl);
          setTimeout(resolve, 500);
        }
        
        elapsed += checkInterval;
      }, checkInterval);
    });
  }

  waitForPageReady();
})();
