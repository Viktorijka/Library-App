import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { DataService } from '../../services/data';
import { User } from '../../models/types';
import { ModalComponent } from '../shared/modal/modal'; 

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent], 
  templateUrl: './profile.html',
  styleUrls: ['./profile.scss']
})
export class ProfileComponent implements OnInit {
  user: User = { email: '', full_name: '', bio: '' };
  
  modalConfig = { 
    isOpen: false, 
    title: '', 
    message: '', 
    type: 'warning' as 'warning' | 'danger' | 'success' 
  };

  constructor(private auth: AuthService, private dataService: DataService) {}

  ngOnInit() {
    const savedUser = this.auth.getUser();
    if (savedUser) {
      this.user = { ...savedUser };
    }
  }

  saveProfile() {
    if (!this.user.id) return;

    if (!this.user.full_name?.trim() || !this.user.email?.trim()) {
      this.showMsg('Warning', 'Name and Email are required fields', 'warning');
      return;
    }

    if (!this.user.email.toLowerCase().endsWith('@gmail.com')) {
      this.showMsg('Error', 'Only @gmail.com emails are allowed', 'warning');
      return;
    }

    this.dataService.updateProfile(this.user.id, this.user).subscribe({
      next: () => {
        localStorage.setItem('user', JSON.stringify(this.user));
        this.showMsg('Success', 'Profile updated successfully!', 'success');
      },
      error: (err) => {
        this.showMsg('Error', err.error?.message || 'Could not save profile data', 'danger');
      }
    });
  }

  showMsg(title: string, message: string, type: 'warning' | 'danger' | 'success') {
    this.modalConfig = { isOpen: true, title, message, type };
  }
}