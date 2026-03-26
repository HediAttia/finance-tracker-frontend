import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth';
import { ConfirmModal } from '../confirm-modal/confirm-modal';
import { ToastService } from '../../services/toast';
import { ThemeService } from '../../services/theme';

@Component({
  selector: 'app-savings-goals',
  standalone: true,
  imports: [FormsModule, DecimalPipe, ConfirmModal],
  templateUrl: './savings-goals.html',
  styleUrl: './savings-goals.scss'
})
export class SavingsGoals implements OnInit {
  goals: any[] = [];
  username = '';
  balance = 0;
  showModal = false;
  goalToDelete: number | null = null;
  fundAmounts: { [key: number]: number } = {};

  newGoal = {
    name: '',
    targetAmount: 0,
    currentAmount: 0,
    deadline: ''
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
        this.cdr.detectChanges();
      }
    });
    this.loadBalance();
    this.loadGoals();
  }

  toggleTheme() {
    this.themeService.toggle();
    this.cdr.detectChanges();
  }

  loadBalance() {
    this.http.get<any>('/api/dashboard').subscribe({
      next: (data) => {
        this.balance = data.balance;
        this.cdr.detectChanges();
      }
    });
  }

  loadGoals() {
    this.http.get<any[]>('/api/savings-goals').subscribe({
      next: (data) => {
        this.goals = data;
        this.cdr.detectChanges();
      }
    });
  }

  addGoal() {
    this.http.post('/api/savings-goals', this.newGoal).subscribe({
      next: () => {
        this.loadGoals();
        this.newGoal = { name: '', targetAmount: 0, currentAmount: 0, deadline: '' };
        this.toastService.show('Objectif ajouté avec succès !', 'success');
      },
      error: () => this.toastService.show('Erreur lors de l\'ajout', 'error')
    });
  }

  fundGoal(goal: any) {
    const amount = this.fundAmounts[goal.id];
    if (!amount || amount <= 0) {
      this.toastService.show('Entrez un montant valide', 'error');
      return;
    }
    if (amount > this.balance) {
      this.toastService.show('Solde insuffisant !', 'error');
      return;
    }

    const updatedGoal = { ...goal, currentAmount: goal.currentAmount + amount };

    this.http.put(`/api/savings-goals/${goal.id}`, updatedGoal).subscribe({
      next: () => {
        const transaction = {
          amount: amount,
          description: `Objectif : ${goal.name}`,
          date: new Date().toISOString().split('T')[0],
          type: 'EXPENSE'
        };
        this.http.post('/api/transactions', transaction).subscribe({
          next: () => {
            this.loadGoals();
            this.loadBalance();
            this.fundAmounts[goal.id] = 0;
            this.toastService.show(`+${amount} € ajoutés à "${goal.name}" !`, 'success');
            this.cdr.detectChanges();
          },
          error: () => this.toastService.show('Erreur lors de la transaction', 'error')
        });
      },
      error: () => this.toastService.show('Erreur lors de l\'alimentation', 'error')
    });
  }

  confirmDelete(id: number) {
    this.goalToDelete = id;
    this.showModal = true;
  }

  onConfirmed() {
    if (this.goalToDelete !== null) {
      this.http.delete(`/api/savings-goals/${this.goalToDelete}`).subscribe({
        next: () => {
          this.loadGoals();
          this.showModal = false;
          this.goalToDelete = null;
          this.toastService.show('Objectif supprimé', 'success');
        },
        error: () => this.toastService.show('Erreur lors de la suppression', 'error')
      });
    }
  }

  onCancelled() {
    this.showModal = false;
    this.goalToDelete = null;
  }

  getProgress(goal: any): number {
    if (goal.targetAmount === 0) return 0;
    return Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
  }

  goTo(path: string) {
    this.router.navigate([path]);
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}