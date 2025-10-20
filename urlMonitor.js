// ABOUTME: Monitors URL changes to detect and capture new chat IDs
// Links created chats with their parent projects

const URLMonitor = {
  lastUrl: '',
  pendingProjectId: null,

  init() {
    this.lastUrl = window.location.href;
    this.startMonitoring();
    this.checkCurrentChat();
  },

  startMonitoring() {
    const observer = new MutationObserver(() => {
      if (window.location.href !== this.lastUrl) {
        this.handleUrlChange(this.lastUrl, window.location.href);
        this.lastUrl = window.location.href;
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    window.addEventListener('popstate', () => {
      this.handleUrlChange(this.lastUrl, window.location.href);
      this.lastUrl = window.location.href;
    });
  },

  extractChatId(url) {
    const match = url.match(/\/app\/([a-f0-9]+)/i);
    return match ? match[1] : null;
  },

  handleUrlChange(oldUrl, newUrl) {
    const oldChatId = this.extractChatId(oldUrl);
    const newChatId = this.extractChatId(newUrl);

    if (newChatId && newChatId !== oldChatId) {
      this.onNewChatCreated(newChatId);
      this.checkCurrentChat();
    }
  },

  onNewChatCreated(chatId) {
    if (this.pendingProjectId) {
      const projectId = this.pendingProjectId;
      this.pendingProjectId = null;

      console.log(`Chat ${chatId} added to project ${projectId}`);
      GeminiStorage.addChatToProject(projectId, chatId, chatId);
      
      if (GeminiUI.initialized) {
        GeminiUI.renderProjects();
      }
    }
  },

  checkCurrentChat() {
    const chatId = this.extractChatId(window.location.href);
    if (!chatId) return;

    const project = GeminiStorage.getProjectByChatId(chatId);
    if (project) {
      GeminiStorage.setActiveProjectId(project.id);
      if (GeminiUI.initialized) {
        GeminiUI.renderProjects();
      }
    }
  },

  setPendingProject(projectId) {
    this.pendingProjectId = projectId;
  }
};
