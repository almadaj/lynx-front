import { inject } from '@angular/core'
import { CanActivateFn, Router } from '@angular/router'
import { AuthService } from '../../services/api-services/auth.service'
import { catchError, map, of } from 'rxjs'

export const publicGuard: CanActivateFn = () => {
    const router = inject(Router)
    const authService = inject(AuthService)

    if (authService.isAuthenticated()) {
        return router.createUrlTree(['/dashboard'])
    }

    return authService.initialize().pipe(
        map(user =>
            user
                ? router.createUrlTree(['/dashboard'])
                : true
        )
    )
}