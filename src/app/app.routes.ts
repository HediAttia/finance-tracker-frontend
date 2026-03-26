import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { Dashboard } from './components/dashboard/dashboard';
import { Transactions } from './components/transactions/transactions';
import { Landing } from './components/landing/landing';
import { SavingsGoals } from './components/savings-goals/savings-goals';
import { Categories } from './components/categories/categories';
import { authGuard } from './guards/auth-guard';
import { NotFound } from './components/not-found/not-found';
import { Profile } from './components/profile/profile';



export const routes: Routes = [
  { path: '', component: Landing },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'transactions', component: Transactions, canActivate: [authGuard] },
  { path: 'categories', component: Categories, canActivate: [authGuard] },
  { path: 'savings-goals', component: SavingsGoals, canActivate: [authGuard] },
  { path: 'profile', component: Profile, canActivate: [authGuard] },
  { path: '**', component: NotFound }
];


