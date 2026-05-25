import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { LibraryComponent } from './components/library/library';
import { AuthorsComponent } from './components/authors/authors';
import { ProfileComponent } from './components/profile/profile';
import { authGuard } from './services/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'library', component: LibraryComponent, canActivate: [authGuard] },
  { path: 'authors', component: AuthorsComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] }
];