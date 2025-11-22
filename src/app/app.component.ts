import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewChecked,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ChatService } from './services/chat.service';
import { Message } from './models/message.model';

/**
 * Converts markdown-formatted text into HTML.
 *
 * Supports the following markdown features:
 * - Code blocks with optional language syntax highlighting
 * - Inline code with backticks
 * - Bold text with double asterisks
 * - Italic text with single asterisks
 * - Hyperlinks in [text](url) format
 * - Line breaks
 *
 * @param text - The markdown text to convert
 * @returns HTML string with markdown converted to HTML tags
 */
function parseMarkdown(text: string): string {
  // Code blocks
  text = text.replace(
    /```(\w+)?\n([\s\S]*?)```/g,
    '<pre><code class="language-$1">$2</code></pre>'
  );

  // Inline code
  text = text.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');

  // Bold
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Italic
  text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');

  // Links
  text = text.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" class="text-blue-500 hover:underline">$1</a>'
  );

  // Line breaks
  text = text.replace(/\n/g, '<br>');

  return text;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  providers: [ChatService],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  title = 'AI Chatbot';
  messages: Message[] = [];
  currentMessage = '';
  isLoading = false;
  private shouldScrollToBottom = false;

  /**
   * Initializes the AppComponent with required dependencies.
   *
   * Uses Angular's Dependency Injection to inject:
   * - ChatService: For handling API communication with Groq AI
   * - DomSanitizer: For safely rendering user-generated HTML content
   *
   * @param chatService - Service for AI chat API interactions
   * @param sanitizer - Angular security service for HTML sanitization
   */
  constructor(
    private chatService: ChatService,
    private sanitizer: DomSanitizer
  ) {}

  /**
   * Angular lifecycle hook - runs once after component initialization.
   *
   * Loads any previously saved chat messages from browser's localStorage
   * to restore the user's conversation history from their last session.
   */
  ngOnInit(): void {
    this.loadMessagesFromStorage();
  }

  /**
   * Angular lifecycle hook - runs after every change detection cycle.
   *
   * Checks if scrolling to bottom is needed (after new messages are added)
   * and performs the scroll operation. Resets the flag after scrolling
   * to prevent infinite loops.
   */
  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  /**
   * Sends the user's message to the AI and handles the response.
   *
   * This method:
   * 1. Validates that there's a message to send and no request is in progress
   * 2. Creates a user message object and adds it to the chat
   * 3. Builds conversation history (last 10 messages for context)
   * 4. Calls the ChatService to send the message to Groq API
   * 5. Handles the response by adding the AI's message to the chat
   * 6. Handles errors by displaying them as error messages
   * 7. Updates localStorage with the new conversation
   */
  sendMessage(): void {
    if (!this.currentMessage.trim() || this.isLoading) {
      return;
    }

    const userMessage: Message = {
      id: this.generateId(),
      content: this.currentMessage,
      role: 'user',
      timestamp: new Date(),
    };

    this.messages.push(userMessage);
    this.shouldScrollToBottom = true;

    const messageToSend = this.currentMessage;
    this.currentMessage = '';
    this.isLoading = true;

    // Build conversation history
    const conversationHistory = this.messages
      .slice(-10) // Last 10 messages for context
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n\n');

    this.chatService.sendMessage(messageToSend, conversationHistory).subscribe({
      next: (response) => {
        const assistantMessage: Message = {
          id: this.generateId(),
          content: response,
          role: 'assistant',
          timestamp: new Date(),
        };
        this.messages.push(assistantMessage);
        this.isLoading = false;
        this.shouldScrollToBottom = true;
        this.saveMessagesToStorage();
      },
      error: (error) => {
        console.error('Error:', error);
        const errorMessage: Message = {
          id: this.generateId(),
          content: `Error: ${
            error.message || 'Failed to get response. Please try again.'
          }`,
          role: 'assistant',
          timestamp: new Date(),
        };
        this.messages.push(errorMessage);
        this.isLoading = false;
        this.shouldScrollToBottom = true;
      },
    });
  }

  /**
   * Clears all chat messages after user confirmation.
   *
   * Displays a browser confirmation dialog before permanently deleting
   * the conversation history. Updates localStorage to reflect the change.
   */
  clearChat(): void {
    if (confirm('Are you sure you want to clear the chat history?')) {
      this.messages = [];
      this.saveMessagesToStorage();
    }
  }

  /**
   * Handles keyboard events in the message textarea.
   *
   * Enables sending messages with the Enter key while allowing
   * Shift+Enter for new lines within the message.
   *
   * @param event - The keyboard event from the textarea
   */
  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  /**
   * Safely converts markdown text to HTML for display in the template.
   *
   * Uses the parseMarkdown function to convert markdown syntax to HTML,
   * then sanitizes the result using Angular's DomSanitizer to prevent
   * XSS (Cross-Site Scripting) attacks.
   *
   * @param content - The markdown content to render
   * @returns Sanitized HTML safe for rendering in the DOM
   */
  renderMarkdown(content: string): SafeHtml {
    const html = parseMarkdown(content);
    return this.sanitizer.sanitize(1, html) || '';
  }

  /**
   * Generates a unique identifier for chat messages.
   *
   * Combines the current timestamp with a random alphanumeric string
   * to create a unique ID for each message. This ensures messages can
   * be uniquely identified even if created in rapid succession.
   *
   * @returns A unique string ID (e.g., "1732281234567-k2m5n8p3q")
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Scrolls the messages container to the bottom to show latest messages.
   *
   * Uses the ViewChild reference to access the DOM element and sets its
   * scrollTop property to the maximum scrollable height. Wrapped in a
   * try-catch to handle cases where the element might not be rendered yet.
   */
  private scrollToBottom(): void {
    try {
      this.messagesContainer.nativeElement.scrollTop =
        this.messagesContainer.nativeElement.scrollHeight;
    } catch (err) {
      console.error('Scroll error:', err);
    }
  }

  /**
   * Persists the current chat messages to browser's localStorage.
   *
   * Converts the messages array to a JSON string and saves it to localStorage
   * under the key 'chat-messages'. This allows the conversation to persist
   * across browser sessions. Includes error handling for quota exceeded errors.
   */
  private saveMessagesToStorage(): void {
    try {
      localStorage.setItem('chat-messages', JSON.stringify(this.messages));
    } catch (error) {
      console.error('Error saving messages:', error);
    }
  }

  /**
   * Loads previously saved chat messages from browser's localStorage.
   *
   * Retrieves the 'chat-messages' item from localStorage, parses the JSON,
   * and restores the messages array. Sets the scroll flag to automatically
   * scroll to the bottom. Includes error handling for corrupted data.
   */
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
}
