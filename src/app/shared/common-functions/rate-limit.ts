import { HttpErrorResponse } from '@angular/common/http'

export const TOO_MANY_REQUESTS_STATUS = 429

export function isRateLimitError(error: unknown): error is HttpErrorResponse {
    return error instanceof HttpErrorResponse && error.status === TOO_MANY_REQUESTS_STATUS
}

export function getRetryAfterSeconds(error: HttpErrorResponse): number | null {
    const retryAfter = error.headers?.get('Retry-After')
    if (!retryAfter) return null

    const seconds = Number(retryAfter)
    if (!Number.isFinite(seconds) || seconds < 0) return null

    return Math.ceil(seconds)
}

export function getRateLimitMessage(error: HttpErrorResponse): string {
    const seconds = getRetryAfterSeconds(error)

    if (seconds === null) {
        return 'Muitas tentativas. Aguarde um pouco e tente novamente.'
    }

    return `Muitas tentativas. Tente novamente em ${seconds}s.`
}
