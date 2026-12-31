import { HttpInterceptorFn } from '@angular/common/http'
import { environment } from '../../environments/environment'

// O backend exige este header nas requisições que alteram dados (proteção contra CSRF).
// Só vai para a API, para não forçar preflight de CORS em domínios de terceiros.
export const CSRF_HEADER_NAME = 'X-Requested-With'
export const CSRF_HEADER_VALUE = 'XMLHttpRequest'

export const csrfHeaderInterceptor: HttpInterceptorFn = (req, next) => {
    if (!req.url.startsWith(environment.apiUrl)) {
        return next(req)
    }

    return next(
        req.clone({
            setHeaders: { [CSRF_HEADER_NAME]: CSRF_HEADER_VALUE }
        })
    )
}
