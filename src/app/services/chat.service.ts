import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
  private apiKey = environment.groqApiKey;

  constructor(private http: HttpClient) {}

  sendMessage(
    message: string,
    conversationHistory: string = ''
  ): Observable<string> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    });

    // Build messages array for Groq API
    const messages: any[] = [];

    // Add conversation history if exists
    if (conversationHistory) {
      const historyLines = conversationHistory.split('\n\n');
      historyLines.forEach((line) => {
        if (line.startsWith('User: ')) {
          messages.push({ role: 'user', content: line.substring(6) });
        } else if (line.startsWith('Assistant: ')) {
          messages.push({ role: 'assistant', content: line.substring(11) });
        }
      });
    }

    // Add current message
    messages.push({ role: 'user', content: message });

    const body = {
      model: 'llama-3.3-70b-versatile',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
      top_p: 0.95,
    };

    return this.http.post<any>(this.apiUrl, body, { headers }).pipe(
      map((response) => {
        if (response.choices && response.choices.length > 0) {
          return response.choices[0].message.content.trim();
        }
        throw new Error('Unexpected response format');
      }),
      catchError((error) => {
        console.error('API Error:', error);
        if (error.error?.error?.message) {
          return throwError(() => new Error(error.error.error.message));
        }
        return throwError(
          () =>
            new Error(
              'Failed to get response from AI. Please check your API key and try again.'
            )
        );
      })
    );
  }
}
