import { TestBed } from '@angular/core/testing'
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { environment } from '../../environments/environment'
import { CSRF_HEADER_NAME, CSRF_HEADER_VALUE, csrfHeaderInterceptor } from './csrf-header.interceptor'

describe('csrfHeaderInterceptor', () => {
    let http: HttpClient
    let httpMock: HttpTestingController

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(withInterceptors([csrfHeaderInterceptor])),
                provideHttpClientTesting()
            ]
        })

        http = TestBed.inject(HttpClient)
        httpMock = TestBed.inject(HttpTestingController)
    })

    afterEach(() => httpMock.verify())

    it('adds the CSRF header to API requests', () => {
        const url = `${environment.apiUrl}/api/essay/correct`

        http.post(url, {}).subscribe()

        const req = httpMock.expectOne(url)
        expect(req.request.headers.get(CSRF_HEADER_NAME)).toBe(CSRF_HEADER_VALUE)
        req.flush({})
    })

    it('does not add the header to third-party requests', () => {
        const url = 'https://example.com/resource'

        http.get(url).subscribe()

        const req = httpMock.expectOne(url)
        expect(req.request.headers.has(CSRF_HEADER_NAME)).toBe(false)
        req.flush({})
    })
})
