// ABOUTME: Manages localStorage operations for Gemini project data
// Handles CRUD operations for projects and chat associations

const GeminiStorage = {
  STORAGE_KEY: 'gemini_projects',
  ACTIVE_PROJECT_KEY: 'gemini_active_project',

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  getAllProjects() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveProjects(projects) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(projects));
  },

  getActiveProjectId() {
    return localStorage.getItem(this.ACTIVE_PROJECT_KEY);
  },

  setActiveProjectId(projectId) {
    if (projectId) {
      localStorage.setItem(this.ACTIVE_PROJECT_KEY, projectId);
    } else {
      localStorage.removeItem(this.ACTIVE_PROJECT_KEY);
    }
  },

  getActiveProject() {
    const projectId = this.getActiveProjectId();
    if (!projectId) return null;
    
    const projects = this.getAllProjects();
    return projects.find(p => p.id === projectId) || null;
  },

  createProject(name, systemPrompt) {
    const projects = this.getAllProjects();
    const newProject = {
      id: this.generateId(),
      name,
      systemPrompt,
      chats: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    projects.push(newProject);
    this.saveProjects(projects);
    return newProject;
  },

  updateProject(projectId, updates) {
    const projects = this.getAllProjects();
    const index = projects.findIndex(p => p.id === projectId);
    
    if (index === -1) return null;
    
    projects[index] = {
      ...projects[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    this.saveProjects(projects);
    return projects[index];
  },

  deleteProject(projectId) {
    const projects = this.getAllProjects();
    const filtered = projects.filter(p => p.id !== projectId);
    this.saveProjects(filtered);
    
    if (this.getActiveProjectId() === projectId) {
      this.setActiveProjectId(null);
    }
    
    return true;
  },

  addChatToProject(projectId, chatId, title = 'New Chat') {
    const projects = this.getAllProjects();
    const project = projects.find(p => p.id === projectId);
    
    if (!project) return null;
    
    const chatExists = project.chats.some(c => c.chatId === chatId);
    if (chatExists) return project;
    
    project.chats.push({
      chatId,
      title,
      createdAt: new Date().toISOString()
    });
    
    project.updatedAt = new Date().toISOString();
    this.saveProjects(projects);
    
    return project;
  },

  removeChatFromProject(projectId, chatId) {
    const projects = this.getAllProjects();
    const project = projects.find(p => p.id === projectId);
    
    if (!project) return null;
    
    project.chats = project.chats.filter(c => c.chatId !== chatId);
    project.updatedAt = new Date().toISOString();
    this.saveProjects(projects);
    
    return project;
  },

  getProjectByChatId(chatId) {
    const projects = this.getAllProjects();
    return projects.find(p => p.chats.some(c => c.chatId === chatId)) || null;
  }
};
