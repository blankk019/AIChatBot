# AI Chatbot - Project Documentation

## Project Overview

A modern, responsive AI chatbot application built with Angular that integrates with Groq's LLaMA API to provide intelligent conversational capabilities. The application features a sleek, ChatGPT-inspired interface with real-time messaging, markdown rendering, and persistent chat history.

---

## Main Features

### 🤖 **AI-Powered Conversations**

- Integration with Groq's LLaMA 3.3 70B model
- Context-aware responses (maintains last 10 messages for conversation context)
- Real-time message streaming and processing

### 💬 **Chat Interface**

- Clean, modern UI inspired by ChatGPT
- Distinct message bubbles for user and assistant
- Auto-scrolling to latest messages
- Typing indicators during AI response generation
- Timestamp display for all messages

### 📝 **Markdown Support**

- Full markdown rendering for assistant responses
- Support for:
  - Code blocks with syntax highlighting
  - Inline code formatting
  - Bold and italic text
  - Hyperlinks
  - Line breaks and formatting

### 💾 **Persistent Storage**

- Chat history saved to browser localStorage
- Automatic session restoration on page reload
- Clear chat functionality with confirmation

### 🎨 **Modern UI/UX**

- Responsive design (works on desktop and mobile)
- Gradient backgrounds and smooth animations
- Tailwind CSS for consistent styling
- Interactive button states and hover effects
- Disabled states for better user feedback

### ⌨️ **Keyboard Shortcuts**

- Press **Enter** to send message
- Press **Shift + Enter** for new line in textarea

---

## Technology Stack

### **Frontend Framework**

- **Angular 18.2.0** - Modern, component-based framework
- **TypeScript 5.5.2** - Type-safe JavaScript
- **Standalone Components** - Modern Angular architecture without NgModules

### **UI & Styling**

- **Tailwind CSS 3.4.18** - Utility-first CSS framework
- **PostCSS & Autoprefixer** - CSS processing and browser compatibility
- **Custom CSS** - Additional styling for markdown content

### **State Management & Data Flow**

- **RxJS 7.8.0** - Reactive programming with Observables
- **Angular Forms Module** - Two-way data binding with `[(ngModel)]`
- **HttpClient** - HTTP communication with Groq API

### **API Integration**

- **Groq API** - LLaMA 3.3 70B model integration
- **REST API** - Standard HTTP requests with Bearer authentication

### **Development Tools**

- **Angular CLI 18.2.21** - Project scaffolding and build tools
- **Jasmine & Karma** - Testing framework
- **TypeScript Compiler** - Code compilation and type checking

---

## Project Architecture

### **Component Structure**

```
src/app/
├── app.component.ts          # Main application component
├── app.component.html         # Main template
├── app.component.css          # Component-specific styles
├── app.config.ts              # Application configuration
├── app.routes.ts              # Routing configuration
├── models/
│   └── message.model.ts       # Message interface definition
└── services/
    └── chat.service.ts        # API communication service
```

### **Key Components**

#### **AppComponent** (`app.component.ts`)

- Main orchestrator for the chat interface
- Manages message state and user interactions
- Implements lifecycle hooks (`OnInit`, `AfterViewChecked`)
- Handles:
  - Message sending and receiving
  - LocalStorage persistence
  - Auto-scrolling
  - Markdown rendering
  - Keyboard event handling

#### **ChatService** (`chat.service.ts`)

- Handles all API communications with Groq
- Manages HTTP requests and error handling
- Builds conversation context from message history
- Implements RxJS operators for data transformation

#### **Message Model** (`message.model.ts`)

- TypeScript interface for type safety
- Properties: `id`, `content`, `role`, `timestamp`

---

## Core Functionality

### **Markdown Parser**

Custom lightweight markdown parser that converts:

- ` ```code blocks``` ` → Formatted code with syntax highlighting
- `` `inline code` `` → Inline code spans
- `**bold**` → Bold text
- `*italic*` → Italic text
- `[link](url)` → Clickable hyperlinks

### **Message Flow**

1. User types message and presses Enter or clicks Send
2. User message added to chat and localStorage
3. Conversation history (last 10 messages) prepared
4. HTTP POST request sent to Groq API
5. Loading indicator displayed
6. Response received and parsed
7. Assistant message added to chat and localStorage
8. Auto-scroll to bottom of chat

### **API Configuration**

- **Endpoint**: `https://api.groq.com/openai/v1/chat/completions`
- **Model**: `llama-3.3-70b-versatile`
- **Parameters**:
  - `temperature`: 0.7 (creative but focused)
  - `max_tokens`: 1000
  - `top_p`: 0.95

---

## Security Features

### **API Key Management**

- Environment-based configuration
- API keys stored in `environment.local.ts` (gitignored)
- No hardcoded credentials in tracked files
- Separate development and production configurations

### **Data Sanitization**

- Angular's `DomSanitizer` for safe HTML rendering
- Prevents XSS attacks in markdown content

---

## Environment Configuration

The application uses Angular's environment system:

- `environment.ts` - Template (tracked by Git)
- `environment.development.ts` - Development template (tracked by Git)
- `environment.local.ts` - Local configuration with API key (not tracked)

---

## Build & Deployment

### **Development**

```bash
npm start
# Runs on http://localhost:4200
```

### **Production Build**

```bash
npm run build
# Outputs to dist/vibe-coding-project
```

### **Testing**

```bash
npm test
# Runs Karma test runner with Jasmine
```

---

## Browser Compatibility

The application leverages modern web APIs:

- **LocalStorage API** - Message persistence
- **Fetch API** (via HttpClient) - Network requests
- **ES6+ Features** - Modern JavaScript
- **Flexbox & Grid** - Modern CSS layouts

---

## Performance Optimizations

- **Lazy Loading** - Potential for route-based code splitting
- **Change Detection** - Optimized with Angular's OnPush strategy potential
- **Message Limiting** - Only last 10 messages sent to API for context
- **Efficient Rendering** - ViewChild for direct DOM access
- **Sanitization Caching** - DomSanitizer optimization

---

## Future Enhancement Possibilities

- 🔐 User authentication and cloud storage
- 🎨 Theme customization (dark/light mode toggle)
- 📁 Multiple conversation threads
- 🔍 Search within chat history
- 📎 File upload and image support
- 🎤 Voice input integration
- 📊 Usage analytics and insights
- 🌐 Multi-language support
- 💬 Chat export functionality

---

## License & Attribution

**Framework**: Angular (MIT License)  
**AI Model**: Groq LLaMA 3.3 70B  
**Styling**: Tailwind CSS (MIT License)

---

## Deep Dive: AppComponent Detailed Explanation

### **Imports and Dependencies**

```typescript
import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from "@angular/core";
```

- **Component**: Decorator that marks a class as an Angular component
- **OnInit**: Lifecycle hook interface that runs after component initialization
- **ViewChild**: Decorator to access DOM elements or child components
- **ElementRef**: Wrapper for native DOM elements
- **AfterViewChecked**: Lifecycle hook that runs after Angular checks the component's views

```typescript
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
```

- **CommonModule**: Provides common directives like `*ngIf`, `*ngFor`, `DatePipe`
- **FormsModule**: Enables two-way data binding with `[(ngModel)]`
- **HttpClientModule**: Enables HTTP communication (required for ChatService)

```typescript
import { DomSanitizer, SafeHtml } from "@angular/platform-browser";
```

- **DomSanitizer**: Security service that sanitizes HTML to prevent XSS attacks
- **SafeHtml**: Type that marks HTML as safe to render

```typescript
import { ChatService } from "./services/chat.service";
import { Message } from "./models/message.model";
```

- **ChatService**: Custom service for API communication
- **Message**: TypeScript interface defining message structure

---

### **The Markdown Parser Function**

```typescript
function parseMarkdown(text: string): string {
  // Converts markdown syntax to HTML
}
```

This is a **standalone utility function** (not a class method) that transforms markdown text into HTML:

1. **Code Blocks**: ` /```(\w+)?\n([\s\S]*?)```/g `
   - Matches triple backticks with optional language
   - Converts to `<pre><code>` tags
2. **Inline Code**: `/`([^`]+)`/g`
   - Matches single backticks
   - Converts to `<code>` tags
3. **Bold Text**: `/\*\*(.+?)\*\*/g`
   - Matches `**text**`
   - Converts to `<strong>` tags
4. **Italic Text**: `/\*(.+?)\*/g`
   - Matches `*text*`
   - Converts to `<em>` tags
5. **Links**: `/\[([^\]]+)\]\(([^)]+)\)/g`
   - Matches `[text](url)` format
   - Converts to `<a>` tags with `target="_blank"`
6. **Line Breaks**: `/\n/g`
   - Converts newlines to `<br>` tags

---

### **Component Decorator**

```typescript
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  providers: [ChatService],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
```

- **selector**: HTML tag to use this component (`<app-root>`)
- **standalone**: Modern Angular 18 feature (no NgModule needed)
- **imports**: Required modules for this component
- **providers**: Services available to this component and its children
- **templateUrl**: Path to HTML template
- **styleUrl**: Path to CSS styles

---

### **Class Properties**

```typescript
@ViewChild('messagesContainer') private messagesContainer!: ElementRef;
```

- Accesses the DOM element with `#messagesContainer` reference
- Used for scrolling to bottom of chat
- The `!` tells TypeScript it will definitely be initialized

```typescript
title = 'AI Chatbot';
messages: Message[] = [];
currentMessage = '';
isLoading = false;
private shouldScrollToBottom = false;
```

- **title**: App title displayed in header
- **messages**: Array of all chat messages
- **currentMessage**: User's current input (bound to textarea)
- **isLoading**: Shows typing indicator when true
- **shouldScrollToBottom**: Flag to trigger scroll after view update

---

### **Constructor**

```typescript
constructor(
  private chatService: ChatService,
  private sanitizer: DomSanitizer
) {}
```

**Dependency Injection** - Angular automatically provides:

- **chatService**: For API calls
- **sanitizer**: For safe HTML rendering

---

### **Lifecycle Methods**

#### **ngOnInit()**

```typescript
ngOnInit(): void {
  this.loadMessagesFromStorage();
}
```

- Runs **once** when component initializes
- Loads saved messages from localStorage
- Restores previous chat session

#### **ngAfterViewChecked()**

```typescript
ngAfterViewChecked(): void {
  if (this.shouldScrollToBottom) {
    this.scrollToBottom();
    this.shouldScrollToBottom = false;
  }
}
```

- Runs **after every** change detection cycle
- Checks if scrolling is needed
- Resets flag to prevent infinite loop

---

### **Core Methods Explained**

#### **sendMessage()**

**Purpose**: Handles sending user messages and receiving AI responses

**Flow**:

1. **Validation**: Checks if message is not empty and not currently loading

   ```typescript
   if (!this.currentMessage.trim() || this.isLoading) {
     return;
   }
   ```

2. **Create User Message Object**:

   ```typescript
   const userMessage: Message = {
     id: this.generateId(),
     content: this.currentMessage,
     role: "user",
     timestamp: new Date(),
   };
   ```

3. **Update UI State**:

   ```typescript
   this.messages.push(userMessage);
   this.shouldScrollToBottom = true;
   const messageToSend = this.currentMessage;
   this.currentMessage = ""; // Clear input
   this.isLoading = true; // Show loading indicator
   ```

4. **Build Conversation Context**:

   ```typescript
   const conversationHistory = this.messages
     .slice(-10) // Take last 10 messages only
     .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
     .join("\n\n");
   ```

   - `slice(-10)`: Performance optimization - only send recent context
   - `map()`: Transform messages to text format
   - `join('\n\n')`: Combine into single string

5. **Call API Service** (Observable pattern):

   ```typescript
   this.chatService.sendMessage(messageToSend, conversationHistory).subscribe({
     next: (response) => {
       /* Success handler */
     },
     error: (error) => {
       /* Error handler */
     },
   });
   ```

6. **Success Handler**:

   - Creates assistant message object
   - Adds to messages array
   - Saves to localStorage
   - Resets loading state
   - Triggers scroll

7. **Error Handler**:
   - Creates error message
   - Displays to user as assistant message
   - Resets loading state

---

#### **clearChat()**

**Purpose**: Deletes all chat history

```typescript
clearChat(): void {
  if (confirm('Are you sure you want to clear the chat history?')) {
    this.messages = [];
    this.saveMessagesToStorage();
  }
}
```

- **confirm()**: Browser native dialog for confirmation
- Clears messages array
- Updates localStorage

---

#### **onKeyPress()**

**Purpose**: Keyboard shortcut handling

```typescript
onKeyPress(event: KeyboardEvent): void {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    this.sendMessage();
  }
}
```

- **Enter**: Send message
- **Shift + Enter**: Allow new line (default behavior)
- **preventDefault()**: Stops form submission

---

#### **renderMarkdown()**

**Purpose**: Safely render markdown as HTML

```typescript
renderMarkdown(content: string): SafeHtml {
  const html = parseMarkdown(content);
  return this.sanitizer.sanitize(1, html) || '';
}
```

- Calls markdown parser
- **sanitize(1, html)**:
  - `1` = SecurityContext.HTML
  - Removes potentially dangerous code
  - Returns safe HTML or empty string

---

### **Private Utility Methods**

#### **generateId()**

```typescript
private generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
```

- Creates unique ID combining:
  - **Date.now()**: Current timestamp in milliseconds
  - **Math.random().toString(36)**: Random alphanumeric string
- Example output: `1732281234567-k2m5n8p3q`

---

#### **scrollToBottom()**

```typescript
private scrollToBottom(): void {
  try {
    this.messagesContainer.nativeElement.scrollTop =
      this.messagesContainer.nativeElement.scrollHeight;
  } catch (err) {
    console.error('Scroll error:', err);
  }
}
```

- **nativeElement**: Access actual DOM element
- **scrollTop**: Current scroll position
- **scrollHeight**: Total scrollable height
- **try-catch**: Prevents errors if element not yet rendered

---

#### **saveMessagesToStorage()**

```typescript
private saveMessagesToStorage(): void {
  try {
    localStorage.setItem('chat-messages', JSON.stringify(this.messages));
  } catch (error) {
    console.error('Error saving messages:', error);
  }
}
```

- **localStorage.setItem()**: Browser API for persistent storage
- **JSON.stringify()**: Convert objects to JSON string
- **try-catch**: Handles quota exceeded errors

---

#### **loadMessagesFromStorage()**

```typescript
private loadMessagesFromStorage(): void {
  try {
    const saved = localStorage.getItem('chat-messages');
    if (saved) {
      this.messages = JSON.parse(saved);
      this.shouldScrollToBottom = true;
    }
  } catch (error) {
    console.error('Error loading messages:', error);
    this.messages = [];
  }
}
```

- **localStorage.getItem()**: Retrieve stored data
- **JSON.parse()**: Convert JSON string back to objects
- **try-catch**: Handles corrupted data

---

## Key Concepts Used

### **1. Reactive Programming (RxJS)**

- **Observable**: Stream of data over time
- **subscribe()**: Listen to Observable events
- **next**: Success callback
- **error**: Error callback

### **2. Angular Lifecycle Hooks**

- **OnInit**: Initialization logic
- **AfterViewChecked**: DOM update logic

### **3. Dependency Injection**

- Services injected via constructor
- Angular's built-in DI container

### **4. Two-Way Data Binding**

- `[(ngModel)]`: Syncs input with component property

### **5. ViewChild Pattern**

- Direct DOM access when needed
- Imperative operations (scrolling)

### **6. Browser APIs**

- **localStorage**: Persistent storage
- **Date**: Timestamps
- **confirm()**: User dialogs

### **7. TypeScript Features**

- **Interfaces**: Type safety (Message)
- **Access modifiers**: public/private
- **Type annotations**: Strong typing

---

## Project Metadata

- **Name**: vibe-coding-project
- **Version**: 0.0.0
- **Type**: Single Page Application (SPA)
- **Platform**: Web (Browser-based)
