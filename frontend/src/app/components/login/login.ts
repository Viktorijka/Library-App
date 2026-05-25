import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth';
import { ModalComponent } from '../shared/modal/modal'; 

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, ModalComponent],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent {
  isLoginMode = true;
  credentials = { email: '', password: '', full_name: '' };

  // Конфігурація модального вікна
  modalConfig = {
    isOpen: false,
    title: '',
    message: '',
    type: 'warning' as 'warning' | 'danger' | 'success'
  };

  constructor(private http: HttpClient, private auth: AuthService) {}

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
    this.credentials = { email: '', password: '', full_name: '' };
  }

  showMsg(title: string, message: string, type: 'warning' | 'danger' | 'success' = 'warning') {
    this.modalConfig = { isOpen: true, title, message, type };
  }

  onLogin() { 
    // Перевірка на пусті поля
    if (!this.credentials.email.trim() || !this.credentials.password.trim()) {
      this.showMsg('Required Fields', 'Please fill in all fields!', 'warning');
      return;
    }
    
    if (!this.isLoginMode && !this.credentials.full_name.trim()) {
      this.showMsg('Required Fields', 'Please enter your full name!', 'warning');
      return;
    }

    // Перевірка на @gmail.com
    if (!this.credentials.email.toLowerCase().endsWith('@gmail.com')) {
      this.showMsg('Invalid Email', 'Please use only @gmail.com emails', 'warning');
      return;
    }

    const endpoint = this.isLoginMode ? 'login' : 'register';
    
    this.http.post(`http://localhost:3000/api/${endpoint}`, this.credentials)
      .subscribe({
        next: (res: any) => {
          this.auth.login(res.user, res.token);
        },
        error: (err) => {
          this.showMsg('Auth Error', err.error?.message || 'Authentication failed', 'danger');
        }
      });
  }
} 