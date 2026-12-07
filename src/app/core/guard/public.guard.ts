import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '../../services/api-services/auth.service';
import { catchError, map, of } from 'rxjs';

export const publicGuard: CanActivateFn = () => {
    const router = inject(Router)
    const authService = inject(AuthService)
    const platformId = inject(PLATFORM_ID)

    if (!isPlatformBrowser(platformId)) {
        return true
    }

    if (authService.isAuthenticated()) {
        return router.createUrlTree(['/dashboard'])
    }

    return authService.me().pipe(
        map(() => router.createUrlTree(['/dashboard'])),
        catchError(() => of(true))
    )
}