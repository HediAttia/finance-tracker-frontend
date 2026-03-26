import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { TransactionService } from '../../services/transaction';
import { AuthService } from '../../services/auth';
import { ConfirmModal } from '../confirm-modal/confirm-modal';
import { ToastService } from '../../services/toast';
import { ThemeService } from '../../services/theme';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [FormsModule, ConfirmModal, DecimalPipe],
  templateUrl: './transactions.html',
  styleUrl: './transactions.scss'
})
export class Transactions implements OnInit {
  transactions: any[] = [];
  filteredTransactions: any[] = [];
  categories: any[] = [];
  username = '';
  showModal = false;
  transactionToDelete: number | null = null;
  activeFilter = 'ALL';
  searchQuery = '';
  selectedCategory = '';
  sortOrder: 'desc' | 'asc' = 'desc';
  totalIncome = 0;
  totalExpense = 0;
  showEditModal = false;
  editingTransaction: any = null;

  newTransaction = {
    amount: 0,
    description: '',
    date: '',
    type: 'EXPENSE'
  };

  get isDark(): boolean {
    return this.themeService.darkMode;
  }

  constructor(
    private transactionService: TransactionService,
    private authService: AuthService,
    private toastService: ToastService,
    private themeService: ThemeService,
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.authService.getMe().subscribe({
      next: (data) => {
        this.username = data.username;
        this.cdr.detectChanges();
      }
    });
    this.loadCategories();
    this.loadTransactions();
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

  loadTransactions() {
    this.transactionService.getAll().subscribe({
      next: (data) => {
        this.transactions = data.sort((a: any, b: any) => {
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          return this.sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
        });
        this.totalIncome = data
          .filter((t: any) => t.type === 'INCOME')
          .reduce((sum: number, t: any) => sum + t.amount, 0);
        this.totalExpense = data
          .filter((t: any) => t.type === 'EXPENSE')
          .reduce((sum: number, t: any) => sum + t.amount, 0);
        this.filterTransactions();
        this.cdr.detectChanges();
      }
    });
  }

  toggleSort() {
    this.sortOrder = this.sortOrder === 'desc' ? 'asc' : 'desc';
    this.loadTransactions();
  }

  setFilter(filter: string) {
    this.activeFilter = filter;
    this.filterTransactions();
  }

  filterTransactions() {
    let filtered = this.transactions;

    if (this.activeFilter !== 'ALL') {
      filtered = filtered.filter(t => t.type === this.activeFilter);
    }

    if (this.selectedCategory) {
      filtered = filtered.filter(t =>
        t.category && t.category.id === parseInt(this.selectedCategory)
      );
    }

    if (this.searchQuery.trim()) {
      filtered = filtered.filter(t =>
        t.description.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }

    this.filteredTransactions = filtered;
    this.cdr.detectChanges();
  }

  addTransaction() {
    this.transactionService.create(this.newTransaction).subscribe({
      next: () => {
        this.loadTransactions();
        this.newTransaction = { amount: 0, description: '', date: '', type: 'EXPENSE' };
        this.toastService.show('Transaction ajoutée avec succès !', 'success');
      },
      error: () => this.toastService.show('Erreur lors de l\'ajout', 'error')
    });
  }

  openEdit(transaction: any) {
    this.editingTransaction = {
      id: transaction.id,
      amount: transaction.amount,
      description: transaction.description,
      date: transaction.date,
      type: transaction.type,
      categoryId: transaction.category?.id ?? null
    };
    this.showEditModal = true;
  }

  saveEdit() {
    if (!this.editingTransaction) return;
    const { id, ...data } = this.editingTransaction;
    this.transactionService.update(id, data).subscribe({
      next: () => {
        this.loadTransactions();
        this.showEditModal = false;
        this.editingTransaction = null;
        this.toastService.show('Transaction modifiée avec succès !', 'success');
      },
      error: () => this.toastService.show('Erreur lors de la modification', 'error')
    });
  }

  cancelEdit() {
    this.showEditModal = false;
    this.editingTransaction = null;
  }

  confirmDelete(id: number) {
    this.transactionToDelete = id;
    this.showModal = true;
  }

  onConfirmed() {
    if (this.transactionToDelete !== null) {
      this.transactionService.delete(this.transactionToDelete).subscribe({
        next: () => {
          this.loadTransactions();
          this.showModal = false;
          this.transactionToDelete = null;
          this.toastService.show('Transaction supprimée', 'success');
        }
      });
    }
  }

  onCancelled() {
    this.showModal = false;
    this.transactionToDelete = null;
  }

  goTo(path: string) {
    this.router.navigate([path]);
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  goToCategories() {
    this.router.navigate(['/categories']);
  }

  goToSavingsGoals() {
    this.router.navigate(['/savings-goals']);
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}