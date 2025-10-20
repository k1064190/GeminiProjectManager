// ABOUTME: Handles UI injection and rendering for project management interface
// Creates and manages the project sidebar UI in Gemini interface

const GeminiUI = {
  initialized: false,
  projectsContainer: null,

  init() {
    if (this.initialized) return;
    
    this.waitForSidebar();
    this.initialized = true;
  },

  waitForSidebar() {
    const observer = new MutationObserver(() => {
      const sidebar = this.findSidebar();
      if (sidebar) {
        observer.disconnect();
        this.injectProjectsUI(sidebar);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    const sidebar = this.findSidebar();
    if (sidebar) {
      this.injectProjectsUI(sidebar);
    }
  },

  findSidebar() {
    const selectors = [
      'bard-sidenav',
      'side-navigation-v2',
      'side-navigation-content'
    ];
    
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) return element;
    }
    
    return null;
  },

  injectProjectsUI(sidebar) {
    if (document.getElementById('gemini-projects-section')) {
      return;
    }

    const newChatButton = this.findNewChatButton(sidebar);
    
    if (!newChatButton) {
      console.log('New chat button not found, retrying...');
      setTimeout(() => this.waitForSidebar(), 1000);
      return;
    }

    const projectsSection = this.createProjectsSection();
    const overflowContainer = newChatButton.closest('.overflow-container');
    
    if (overflowContainer) {
      const firstGroup = overflowContainer.querySelector('[role="group"]');
      if (firstGroup) {
        firstGroup.parentElement.insertBefore(projectsSection, firstGroup.nextSibling);
      }
    } else {
      newChatButton.parentElement.insertBefore(projectsSection, newChatButton.nextSibling);
    }
    
    this.renderProjects();
  },

  findNewChatButton(sidebar) {
    const buttons = sidebar.querySelectorAll('button');
    for (const button of buttons) {
      const text = button.textContent.toLowerCase();
      if (text.includes('new') || text.includes('chat') || text.includes('새')) {
        return button;
      }
    }
    return null;
  },

  createProjectsSection() {
    const section = document.createElement('div');
    section.id = 'gemini-projects-section';
    section.className = 'gemini-projects';
    
    section.innerHTML = `
      <div class="projects-header">
        <h3>Projects</h3>
        <button id="create-project-btn" class="project-btn" title="Create new project">+</button>
      </div>
      <div id="projects-list" class="projects-list"></div>
      <div id="active-project-chats" class="project-chats"></div>
    `;

    section.querySelector('#create-project-btn').addEventListener('click', () => {
      this.showCreateProjectDialog();
    });

    this.projectsContainer = section;
    return section;
  },

  renderProjects() {
    const projects = GeminiStorage.getAllProjects();
    const activeProjectId = GeminiStorage.getActiveProjectId();
    const listContainer = document.getElementById('projects-list');
    
    if (!listContainer) return;

    listContainer.innerHTML = '';

    projects.forEach(project => {
      const projectItem = this.createProjectItem(project, project.id === activeProjectId);
      listContainer.appendChild(projectItem);
    });

    if (activeProjectId) {
      this.renderActiveProjectChats(activeProjectId);
    }
  },

  createProjectItem(project, isActive) {
    const item = document.createElement('div');
    item.className = `project-item ${isActive ? 'active' : ''}`;
    item.dataset.projectId = project.id;
    
    item.innerHTML = `
      <div class="project-name" title="Click to view project details">${project.name}</div>
    `;

    item.querySelector('.project-name').addEventListener('click', () => {
      this.showProjectDetailView(project);
    });

    return item;
  },

  showProjectDetailView(project) {
    const overlay = document.createElement('div');
    overlay.className = 'gemini-project-detail-overlay';
    
    overlay.innerHTML = `
      <div class="gemini-project-detail">
        <div class="detail-header">
          <h2>${project.name}</h2>
          <button class="detail-close-btn" title="Close">×</button>
        </div>
        
        <div class="detail-content">
          <div class="detail-section">
            <h3>System Prompt</h3>
            <div class="system-prompt-display">${project.systemPrompt || 'No system prompt set'}</div>
          </div>
          
          <div class="detail-section">
            <div class="section-header">
              <h3>Chats (${project.chats.length})</h3>
              <button class="detail-new-chat-btn">+ New Chat</button>
            </div>
            <div class="chats-list" id="detail-chats-list">
              ${project.chats.length === 0 ? '<div class="empty-state">No chats yet</div>' : ''}
            </div>
          </div>
        </div>
        
        <div class="detail-footer">
          <button class="detail-edit-btn">Edit Project</button>
          <button class="detail-delete-btn">Delete Project</button>
        </div>
      </div>
    `;

    overlay.querySelector('.detail-close-btn').addEventListener('click', () => {
      document.body.removeChild(overlay);
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        document.body.removeChild(overlay);
      }
    });

    overlay.querySelector('.detail-new-chat-btn').addEventListener('click', () => {
      document.body.removeChild(overlay);
      this.createNewChatInProject(project.id);
    });

    overlay.querySelector('.detail-edit-btn').addEventListener('click', () => {
      document.body.removeChild(overlay);
      this.showEditProjectDialog(project);
    });

    overlay.querySelector('.detail-delete-btn').addEventListener('click', () => {
      document.body.removeChild(overlay);
      this.deleteProject(project.id);
    });

    const chatsList = overlay.querySelector('#detail-chats-list');
    const sortedChats = [...project.chats].sort((a, b) => {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    sortedChats.forEach(chat => {
      const chatItem = document.createElement('div');
      chatItem.className = 'detail-chat-item';
      chatItem.innerHTML = `
        <div class="chat-title">${chat.title}</div>
        <button class="chat-remove-btn" title="Remove from project">×</button>
      `;

      chatItem.querySelector('.chat-title').addEventListener('click', () => {
        document.body.removeChild(overlay);
        window.location.href = `https://gemini.google.com/app/${chat.chatId}`;
      });

      chatItem.querySelector('.chat-remove-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        GeminiStorage.removeChatFromProject(project.id, chat.chatId);
        chatItem.remove();
        const updatedProject = GeminiStorage.getAllProjects().find(p => p.id === project.id);
        const chatCountElement = overlay.querySelector('.section-header h3');
        if (chatCountElement && updatedProject) {
          chatCountElement.textContent = `Chats (${updatedProject.chats.length})`;
        }
        if (updatedProject.chats.length === 0) {
          chatsList.innerHTML = '<div class="empty-state">No chats yet</div>';
        }
        this.renderProjects();
      });

      chatsList.appendChild(chatItem);
    });

    document.body.appendChild(overlay);
  },

  renderActiveProjectChats(projectId) {
    const project = GeminiStorage.getAllProjects().find(p => p.id === projectId);
    if (!project) return;

    const chatsContainer = document.getElementById('active-project-chats');
    if (!chatsContainer) return;

    chatsContainer.innerHTML = '';
  },

  showCreateProjectDialog() {
    const dialog = this.createProjectDialog('Create Project', '', '');
    
    dialog.querySelector('.dialog-save-btn').addEventListener('click', () => {
      const name = dialog.querySelector('#project-name-input').value.trim();
      const systemPrompt = dialog.querySelector('#system-prompt-input').value.trim();
      
      if (!name) {
        alert('Project name is required');
        return;
      }

      GeminiStorage.createProject(name, systemPrompt);
      this.renderProjects();
      document.body.removeChild(dialog);
    });

    document.body.appendChild(dialog);
    dialog.querySelector('#project-name-input').focus();
  },

  showEditProjectDialog(project) {
    const dialog = this.createProjectDialog('Edit Project', project.name, project.systemPrompt);
    
    dialog.querySelector('.dialog-save-btn').addEventListener('click', () => {
      const name = dialog.querySelector('#project-name-input').value.trim();
      const systemPrompt = dialog.querySelector('#system-prompt-input').value.trim();
      
      if (!name) {
        alert('Project name is required');
        return;
      }

      GeminiStorage.updateProject(project.id, { name, systemPrompt });
      this.renderProjects();
      document.body.removeChild(dialog);
    });

    document.body.appendChild(dialog);
    dialog.querySelector('#project-name-input').focus();
  },

  createProjectDialog(title, name, systemPrompt) {
    const dialog = document.createElement('div');
    dialog.className = 'gemini-project-dialog-overlay';
    
    dialog.innerHTML = `
      <div class="gemini-project-dialog">
        <h2>${title}</h2>
        <div class="dialog-field">
          <label for="project-name-input">Project Name</label>
          <input type="text" id="project-name-input" value="${name}" placeholder="Enter project name" />
        </div>
        <div class="dialog-field">
          <label for="system-prompt-input">System Prompt</label>
          <textarea id="system-prompt-input" placeholder="Enter system prompt" rows="8">${systemPrompt}</textarea>
        </div>
        <div class="dialog-actions">
          <button class="dialog-cancel-btn">Cancel</button>
          <button class="dialog-save-btn">Save</button>
        </div>
      </div>
    `;

    dialog.querySelector('.dialog-cancel-btn').addEventListener('click', () => {
      document.body.removeChild(dialog);
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
      }
    });

    return dialog;
  },

  deleteProject(projectId) {
    if (!confirm('Are you sure you want to delete this project?')) {
      return;
    }

    GeminiStorage.deleteProject(projectId);
    this.renderProjects();
  },

  createNewChatInProject(projectId) {
    GeminiStorage.setActiveProjectId(projectId);
    
    window.dispatchEvent(new CustomEvent('gemini-new-chat-requested', {
      detail: { projectId }
    }));
  }
};
