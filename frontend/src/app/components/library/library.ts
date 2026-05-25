import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data';
import { Book, Author } from '../../models/types';
import { ModalComponent } from '../shared/modal/modal';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { robotoFont } from '../shared/fonts';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './library.html',
  styleUrl: './library.scss'
})
export class LibraryComponent implements OnInit {
  books: Book[] = [];
  authors: Author[] = [];
  filteredBooks: Book[] = [];

  searchTerm: string = '';
  statusFilter: string = 'All';

  isBookModalOpen = false; // Змінна для вікна додавання
  isEditing = false;
  currentBookId: number | null = null;

  authorSearchTerm: string = '';
  filteredAuthors: Author[] = [];
  showAuthorDropdown = false;

  bookForm: Book = this.getEmptyBook();

  modalConfig = {
    isOpen: false, title: '', message: '', type: 'warning' as 'warning' | 'danger' | 'success',
    showCancel: false, onConfirm: () => { }
  };

  constructor(private dataService: DataService, private cdr: ChangeDetectorRef) { }

  ngOnInit() { this.loadData(); }

  loadData() {
    this.dataService.getBooks().subscribe(data => {
      this.books = data;
      this.applyFilter();
      this.cdr.detectChanges();
    });
    this.dataService.getAuthors().subscribe(data => {
      this.authors = data;
      this.filteredAuthors = data;
    });
  }

  getEmptyBook(): Book {
    return { title: '', author_id: null, status: 'New', pages: 20, year: 2024 };
  }

  applyFilter() {
    const term = this.searchTerm.toLowerCase();
    this.filteredBooks = this.books.filter(b => {
      const matchesSearch = b.title.toLowerCase().includes(term) || (b.author_name && b.author_name.toLowerCase().includes(term));
      const matchesStatus = this.statusFilter === 'All' || b.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
    this.cdr.detectChanges();
  }

  openAddModal() {
    this.isEditing = false;
    this.bookForm = this.getEmptyBook();
    this.authorSearchTerm = '';
    this.isBookModalOpen = true;
    this.cdr.detectChanges();
  }

  editBook(book: Book) {
    this.isEditing = true;
    this.currentBookId = book.id!;
    this.bookForm = JSON.parse(JSON.stringify(book));
    this.authorSearchTerm = book.author_name || '';
    this.isBookModalOpen = true;
  }

  closeBookModal() {
    this.isBookModalOpen = false;
    this.showAuthorDropdown = false;
  }

  onAuthorInput() {
    this.showAuthorDropdown = true;
    this.filteredAuthors = this.authors.filter(a =>
      a.name.toLowerCase().includes(this.authorSearchTerm.toLowerCase())
    );
  }

  selectAuthor(author: Author) {
    this.bookForm.author_id = author.id!;
    this.authorSearchTerm = author.name;
    this.showAuthorDropdown = false;
  }

  saveBook() {
    const pagesNum = Number(this.bookForm.pages);

    if (!this.bookForm.title.trim()) {
      this.showMsg('Warning', 'Please enter a book title', 'warning');
      return;
    }
    if (!this.bookForm.author_id) {
      this.showMsg('Warning', 'Please select an author', 'warning');
      return;
    }
    if (pagesNum < 20) {
      this.showMsg('Invalid data', 'Page count cannot be less than 20!', 'warning');
      return;
    }

    const request = this.isEditing
      ? this.dataService.updateBook(this.currentBookId!, this.bookForm)
      : this.dataService.addBook(this.bookForm);

    request.subscribe({
      next: () => {
        this.closeBookModal();
        this.loadData();
      },
      error: (err) => {
        this.modalConfig = {
          isOpen: true,
          title: 'Server error',
          message: err.error?.message || 'Could not save the book',
          type: 'danger',
          showCancel: false,
          onConfirm: () => { this.modalConfig.isOpen = false; }
        };
      }
    });
  }

  deleteBook(id: number) {
    this.showMsg('Delete', 'Are you sure you want to delete this book?', 'danger', true, () => {
      this.dataService.deleteBook(id).subscribe({
        next: () => {
          this.loadData();
        },
        error: (err) => console.error(err)
      });
    });
  }

  showMsg(title: string, message: string, type: any, showCancel = false, confirmAction = () => { }) {
    this.modalConfig = { isOpen: true, title, message, type, showCancel, onConfirm: confirmAction };
  }

  // --- PDF ---
  exportPdf() {
    const doc = new jsPDF();

    doc.addFileToVFS("Roboto-Regular.ttf", robotoFont);
    doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
    doc.setFont("Roboto");

    doc.text('Library Report', 14, 15);

    const bodyData = this.filteredBooks.map(b => [
      b.title,
      b.author_name || '—',
      b.pages.toString(),
      b.status
    ]);

    autoTable(doc, {
      head: [['Title', 'Author', 'Pages', 'Status']],
      body: bodyData,
      startY: 20,
      styles: {
        font: "Roboto",
        fontStyle: "normal"
      },
      headStyles: {
        fillColor: [240, 165, 0],
        font: "Roboto",
        fontStyle: "normal"
      }
    });

    doc.save('library_report.pdf');
  }
}