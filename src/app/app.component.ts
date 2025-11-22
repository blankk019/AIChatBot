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

// Simple markdown parser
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

  constructor(
    private chatService: ChatService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.loadMessagesFromStorage();
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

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

  clearChat(): void {
    if (confirm('Are you sure you want to clear the chat history?')) {
      this.messages = [];
      this.saveMessagesToStorage();
    }
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  renderMarkdown(content: string): SafeHtml {
    const html = parseMarkdown(content);
    return this.sanitizer.sanitize(1, html) || '';
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private scrollToBottom(): void {
    try {
      this.messagesContainer.nativeElement.scrollTop =
        this.messagesContainer.nativeElement.scrollHeight;
    } catch (err) {
      console.error('Scroll error:', err);
    }
  }

  private saveMessagesToStorage(): void {
    try {
      localStorage.setItem('chat-messages', JSON.stringify(this.messages));
    } catch (error) {
      console.error('Error saving messages:', error);
    }
  }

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
