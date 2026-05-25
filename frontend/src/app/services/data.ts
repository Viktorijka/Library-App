import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book, Author, User } from '../models/types';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class DataService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient, private auth: AuthService) { }

  private getHeaders() {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.auth.getToken()}`
    });
  }

  getBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/books`, { headers: this.getHeaders() });
  }

  getAuthors(): Observable<Author[]> {
    return this.http.get<Author[]>(`${this.apiUrl}/authors`, { headers: this.getHeaders() });
  }

  addBook(book: Book) {
    return this.http.post<Book>(`${this.apiUrl}/books`, book, { headers: this.getHeaders() });
  }

  updateBook(id: number, book: Book) {
    return this.http.put(`${this.apiUrl}/books/${id}`, book, { headers: this.getHeaders() });
  }

  deleteBook(id: number) {
    return this.http.delete(`${this.apiUrl}/books/${id}`, { headers: this.getHeaders() });
  }

  addAuthor(author: Author): Observable<Author> {
    return this.http.post<Author>(`${this.apiUrl}/authors`, author, { headers: this.getHeaders() });
  }

  deleteAuthor(id: number) {
    return this.http.delete(`${this.apiUrl}/authors/${id}`, { headers: this.getHeaders() });
  }

  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/profile`, { headers: this.getHeaders() });
  }

  updateProfile(id: number, user: User) {
    return this.http.put(`${this.apiUrl}/profile/${id}`, user, { headers: this.getHeaders() });
  }
}