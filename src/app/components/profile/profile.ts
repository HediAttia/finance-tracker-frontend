import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth';
import { ThemeService } from '../../services/theme';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class Profile implements OnInit {
  username = '';
  email = '';
  totalTransactions = 0;
  totalIncome = 0;
  totalExpense = 0;
  balance = 0;

  editUsername = '';
  editEmail = '';
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  get isDark(): boolean {
    return this.themeService.darkMode;
  }

  constructor(
    private router: Router,
    private http: HttpClient,
    private authService: AuthService,
    private themeService: ThemeService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    forkJoin({
      me: this.authService.getMe(),
      dashboard: this.http.get<any>('/api/dashboard'),
      transactions: this.http.get<any[]>('/api/transactions')
    }).subscribe({
      next: ({ me, dashboard, transactions }) => {
        this.username = me.username;
        this.email = me.email;
        this.editUsername = me.username;
        this.editEmail = me.email;
        this.totalIncome = dashboard.totalIncome;
        this.totalExpense = dashboard.totalExpense;
        this.balance = dashboard.balance;
        this.totalTransactions = transactions.length;
        this.cdr.detectChanges();
      }
    });
  }

  updateProfile() {
    this.http.put('/api/user/me', { username: this.editUsername, email: this.editEmail }).subscribe({
      next: (data: any) => {
        this.username = data.username;
        this.email = data.email;
        this.toastService.show('Profil mis à jour avec succès !', 'success');
        this.cdr.detectChanges();
      },
      error: () => this.toastService.show('Erreur lors de la mise à jour', 'error')
    });
  }

  updatePassword() {
    if (this.newPassword !== this.confirmPassword) {
      this.toastService.show('Les mots de passe ne correspondent pas', 'error');
      return;
    }
    if (this.newPassword.length < 6) {
      this.toastService.show('Le mot de passe doit faire au moins 6 caractères', 'error');
      return;
    }
    this.http.put('/api/user/password', { currentPassword: this.currentPassword, newPassword: this.newPassword }).subscribe({
      next: () => {
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.toastService.show('Mot de passe modifié avec succès !', 'success');
        this.cdr.detectChanges();
      },
      error: () => this.toastService.show('Mot de passe actuel incorrect', 'error')
    });
  }

  toggleTheme() {
    this.themeService.toggle();
    this.cdr.detectChanges();
  }

  goTo(path: string) {
    this.router.navigate([path]);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}