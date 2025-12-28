import { Routes } from '@angular/router';

export const routes: Routes = [
    {
      path: '',
      redirectTo: 'login',
      pathMatch: 'full'
    },
    {
        path: 'login',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./features/auth/login/login').then(
                (m) => m.Login
            );
        },
    },
    {
      path: 'register',
      pathMatch: 'full',
      loadComponent: () => {
        return import('./features/auth/register/register').then(
          (m) => m.Register
        );
      }
    },
    {
      path: 'home',
      pathMatch: 'full',
      loadComponent: () => {
        return import('./features/home/home').then(
          (m) => m.Home
        );
      }
    }/*,
    {
      path: 'private-chat',
      pathMatch: 'full',
      loadComponent: () => {
        return import('./features/home/home').then(
          (m) => m.Home
        );
      }
    }*/
];
