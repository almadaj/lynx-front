import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/api-services/auth.service';


export const noCompanyGuard: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.companies().length > 0) {
        return router.createUrlTree(['/dashboard']);
    }

    return true;
};