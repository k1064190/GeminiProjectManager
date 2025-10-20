# Gemini Project Manager

Chrome extension for organizing Google Gemini chats with custom system prompts.

## Features

- 📁 Organize chats into projects
- 🤖 Auto-inject system prompts into new chats
- 💾 Local storage (no external servers)
- 🎨 Seamless Gemini UI integration

## Installation

1. Download or clone this repository

2. Open Chrome and go to `chrome://extensions/`

3. Enable **Developer mode** (top right)

4. Click **Load unpacked** and select the `gemini_project` folder

5. Visit [Google Gemini](https://gemini.google.com/app)

## Usage

### Create a Project

1. Click the **+** button in the Projects section

![Create Project](images/create-project.png)

2. Enter project name and system prompt

3. Click **Save**

### Start a New Chat

1. Click on a project name to view details

![Project Details](images/project-details.png)

2. Click **+ New Chat**

3. System prompt is automatically injected

4. Gemini responds with "I understand the system prompt."

5. Chat is saved to the project

### Manage Chats

- Click a chat to open it
- Click **×** to remove from project (doesn't delete the actual chat)
- Latest chats appear at the top
