import { TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { AuthService } from './auth.service'
import { AuthUser } from '../../models/user.model'
import { environment } from '../../environments/environment'

const apiUrl = `${environment.apiUrl}/auth`

const user = { id: 'u1', name: 'Aluno', email: 'aluno@lynx.com', companies: [] } as unknown as AuthUser

describe('AuthService.initialize', () => {
    let service: AuthService
    let http: HttpTestingController

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(), provideHttpClientTesting()],
        })
        service = TestBed.inject(AuthService)
        http = TestBed.inject(HttpTestingController)
    })

    afterEach(() => http.verify())

    it('carrega o usuário quando o access token ainda é válido', () => {
        let result: AuthUser | null | undefined
        service.initialize().subscribe(value => (result = value))

        http.expectOne(`${apiUrl}/me`).flush(user)

        expect(result).toEqual(user)
        expect(service.isAuthenticated()).toBe(true)
    })

    it('renova a sessão quando o access token expirou e o refresh token é válido', () => {
        let result: AuthUser | null | undefined
        service.initialize().subscribe(value => (result = value))

        http.expectOne(`${apiUrl}/me`).flush(null, { status: 401, statusText: 'Unauthorized' })
        http.expectOne(`${apiUrl}/refresh`).flush(null)
        http.expectOne(`${apiUrl}/me`).flush(user)

        expect(result).toEqual(user)
        expect(service.isAuthenticated()).toBe(true)
    })

    it('termina deslogado quando o refresh também falha', () => {
        let result: AuthUser | null | undefined
        service.initialize().subscribe(value => (result = value))

        http.expectOne(`${apiUrl}/me`).flush(null, { status: 401, statusText: 'Unauthorized' })
        http.expectOne(`${apiUrl}/refresh`).flush(null, { status: 401, statusText: 'Unauthorized' })

        expect(result).toBeNull()
        expect(service.isAuthenticated()).toBe(false)
    })

    it('não tenta refresh quando o erro não é 401', () => {
        let result: AuthUser | null | undefined
        service.initialize().subscribe(value => (result = value))

        http.expectOne(`${apiUrl}/me`).flush(null, { status: 500, statusText: 'Server Error' })

        expect(result).toBeNull()
    })
})
