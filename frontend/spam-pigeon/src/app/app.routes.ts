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
];
