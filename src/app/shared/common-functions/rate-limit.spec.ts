import { HttpErrorResponse, HttpHeaders } from '@angular/common/http'
import { getRateLimitMessage, getRetryAfterSeconds, isRateLimitError } from './rate-limit'

function buildError(status: number, retryAfter?: string): HttpErrorResponse {
    const headers = retryAfter ? new HttpHeaders({ 'Retry-After': retryAfter }) : new HttpHeaders()
    return new HttpErrorResponse({ status, headers })
}

describe('rate-limit', () => {
    it('identifica erro 429', () => {
        expect(isRateLimitError(buildError(429))).toBe(true)
        expect(isRateLimitError(buildError(401))).toBe(false)
        expect(isRateLimitError(new Error('x'))).toBe(false)
    })

    it('lê o Retry-After em segundos', () => {
        expect(getRetryAfterSeconds(buildError(429, '40'))).toBe(40)
        expect(getRetryAfterSeconds(buildError(429))).toBeNull()
        expect(getRetryAfterSeconds(buildError(429, 'abc'))).toBeNull()
    })

    it('monta a mensagem com e sem o header', () => {
        expect(getRateLimitMessage(buildError(429, '40'))).toBe('Muitas tentativas. Tente novamente em 40s.')
        expect(getRateLimitMessage(buildError(429))).toBe('Muitas tentativas. Aguarde um pouco e tente novamente.')
    })
})
