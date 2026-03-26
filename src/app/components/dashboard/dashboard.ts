import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { DashboardService } from '../../services/dashboard';
import { AuthService } from '../../services/auth';
import { TransactionService } from '../../services/transaction';
import { ThemeService } from '../../services/theme';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  stats: any = { totalIncome: 0, totalExpense: 0, balance: 0 };
  displayStats: any = { totalIncome: 0, totalExpense: 0, balance: 0 };
  recentTransactions: any[] = [];
  username = '';

  today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  get isDark(): boolean {
    return this.themeService.darkMode;
  }

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService,
    private transactionService: TransactionService,
    private themeService: ThemeService,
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

    this.dashboardService.getStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.animateCounters(data);
        this.cdr.detectChanges();
        setTimeout(() => this.createChart(), 300);
      }
    });

    this.transactionService.getAll().subscribe({
      next: (data) => {
        this.recentTransactions = data
          .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 5);
        this.cdr.detectChanges();
      }
    });
  }

  toggleTheme() {
    this.themeService.toggle();
    this.cdr.detectChanges();
  }

  animateCounters(target: any) {
    const duration = 1500;
    const steps = 60;
    const interval = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const ease = 1 - Math.pow(1 - progress, 3);

      this.displayStats = {
        totalIncome: target.totalIncome * ease,
        totalExpense: target.totalExpense * ease,
        balance: target.balance * ease
      };
      this.cdr.detectChanges();

      if (step >= steps) {
        clearInterval(timer);
        this.displayStats = target;
        this.cdr.detectChanges();
      }
    }, interval);
  }

  createChart() {
    const canvas = document.getElementById('financeChart') as HTMLCanvasElement;
    if (!canvas) return;

    new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Revenus', 'Dépenses'],
        datasets: [{
          data: [this.stats.totalIncome || 0.1, this.stats.totalExpense],
          backgroundColor: ['rgba(16, 185, 129, 0.8)', 'rgba(239, 68, 68, 0.8)'],
          borderColor: ['rgba(16, 185, 129, 1)', 'rgba(239, 68, 68, 1)'],
          borderWidth: 2,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: this.isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)',
              font: { family: 'Poppins', size: 13 },
              padding: 20
            }
          }
        },
        cutout: '72%'
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  goToTransactions() {
    this.router.navigate(['/transactions']);
  }

  goToCategories() {
    this.router.navigate(['/categories']);
  }

  goToSavingsGoals() {
    this.router.navigate(['/savings-goals']);
  }
  goTo(path: string) {
    this.router.navigate([path]);
  }
}