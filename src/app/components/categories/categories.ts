import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth';
import { ConfirmModal } from '../confirm-modal/confirm-modal';
import { ToastService } from '../../services/toast';
import { ThemeService } from '../../services/theme';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [FormsModule, ConfirmModal],
  templateUrl: './categories.html',
  styleUrl: './categories.scss'
})
export class Categories implements OnInit {
  categories: any[] = [];
  username = '';
  showModal = false;
  categoryToDelete: number | null = null;

  newCategory = {
    name: '',
    color: '#7c3aed',
    icon: '📁'
  };

  get isDark(): boolean {
    return this.themeService.darkMode;
  }

  constructor(
    private router: Router,
    private http: HttpClient,
    private authService: AuthService,
    private toastService: ToastService,
    private themeService: ThemeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.authService.getMe().subscribe({
      next: (data) => {
        this.username = data.username;
        this.loadCategories();
        this.cdr.detectChanges();
      }
    });
  }

  toggleTheme() {
    this.themeService.toggle();
    this.cdr.detectChanges();
  }

  loadCategories() {
    this.http.get<any[]>('/api/categories').subscribe({
      next: (data) => {
        this.categories = data;
        this.cdr.detectChanges();
      }
    });
  }

  addCategory() {
    this.http.post('/api/categories', this.newCategory).subscribe({
      next: () => {
        this.loadCategories();
        this.newCategory = { name: '', color: '#7c3aed', icon: '📁' };
        this.toastService.show('Catégorie ajoutée avec succès !', 'success');
      },
      error: () => this.toastService.show('Erreur lors de l\'ajout', 'error')
    });
  }

  confirmDelete(id: number) {
    this.categoryToDelete = id;
    this.showModal = true;
  }

  onConfirmed() {
    if (this.categoryToDelete !== null) {
      this.http.delete(`/api/categories/${this.categoryToDelete}`).subscribe({
        next: () => {
          this.loadCategories();
          this.showModal = false;
          this.categoryToDelete = null;
          this.toastService.show('Catégorie supprimée', 'success');
        },
        error: () => this.toastService.show('Erreur lors de la suppression', 'error')
      });
    }
  }

  onCancelled() {
    this.showModal = false;
    this.categoryToDelete = null;
  }

  goTo(path: string) {
    this.router.navigate([path]);
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}