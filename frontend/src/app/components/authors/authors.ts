import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data';
import { Author } from '../../models/types';
import { ModalComponent } from '../shared/modal/modal';

@Component({
  selector: 'app-authors',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './authors.html',
  styleUrls: ['./authors.scss']
})
export class AuthorsComponent implements OnInit {
  authors: Author[] = [];
  newAuthor: Author = { name: '', year: 1980, country: 'Україна' };
  isAddModalOpen = false;

  // Налаштування модального вікна
  modalConfig = {
    isOpen: false,
    title: '',
    message: '',
    type: 'warning' as 'warning' | 'danger' | 'success',
    showCancel: false,
    onConfirm: () => { }
  };

  constructor(private dataService: DataService, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.loadAuthors();
  }

  loadAuthors() {
    this.dataService.getAuthors().subscribe({
      next: (data) => {
        this.authors = data;
        this.cdr.detectChanges();
      }
    });
  }

  openAddModal() {
    this.isAddModalOpen = true;
  }

  closeAddModal() {
    this.isAddModalOpen = false;
    this.newAuthor = { name: '', year: 1980, country: 'Ukraine' };
  }

  // Функція для показу повідомлень/підтверджень
  showAlert(title: string, message: string, type: 'warning' | 'danger' | 'success' = 'warning', showCancel = false, confirmAction = () => { }) {
    this.modalConfig = {
      isOpen: true,
      title,
      message,
      type,
      showCancel,
      onConfirm: confirmAction
    };
  }

  addAuthor() {
    const currentYear = new Date().getFullYear();
    const name = this.newAuthor.name?.trim();
    const country = this.newAuthor.country?.trim();
    const year = Number(this.newAuthor.year);

    if (!name) {
      this.showAlert('Warning', 'Please enter the author\'s full name!', 'warning');
      return;
    }

    if (!year || year > currentYear) {
      this.showAlert('Invalid year', `Birth year cannot be later than ${currentYear}!`, 'warning');
      return;
    }
    if (year < 0) {
      this.showAlert('Invalid year', 'Birth year cannot be negative!', 'warning');
      return;
    }

    if (!country) {
      this.showAlert('Warning', 'Please specify the author\'s country!', 'warning');
      return;
    }

    const exists = this.authors.some(a => a.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      this.showAlert('Warning', 'This author is already in your list!', 'warning');
      return;
    }

    this.dataService.addAuthor(this.newAuthor).subscribe({
      next: () => {
        this.closeAddModal();
        this.loadAuthors();
      },
      error: (err) => {
        this.showAlert('Error', err.error?.message || 'Could not save author.', 'danger');
      }
    });
  }

  deleteAuthor(id: number) {
    this.showAlert(
      'Delete',
      'Are you sure you want to delete this author?',
      'danger',
      true,
      () => {
        this.dataService.deleteAuthor(id).subscribe(() => this.loadAuthors());
      }
    );
  }
}