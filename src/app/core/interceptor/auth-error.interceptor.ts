import { HttpInterceptorFn } from "@angular/common/http";
import { catchError, switchMap, throwError } from "rxjs";
import { AuthService } from "../../services/api-services/auth.service";
import { inject } from "@angular/core";
import { Router } from "@angular/router";

export const authErrorInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService)
    const router = inject(Router)

    const isAuthRequest =
        req.url.includes('/auth/login') ||
        req.url.includes('/auth/register') ||
        req.url.includes('/auth/me') ||
        req.url.includes('/auth/refresh') ||
        req.url.includes('/auth/logout')

    return next(req).pipe(
        catchError(error => {
            if (error.status !== 401 || isAuthRequest) {
                return throwError(() => error)
            }

            return authService.refresh().pipe(
                switchMap(() => next(req)),
                catchError(refreshError => {
                    authService.clearAuthState()
                    router.navigate(['/login'])
                    return throwError(() => refreshError)
                })
            )
        })
    )
}