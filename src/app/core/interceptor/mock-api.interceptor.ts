import { HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http'
import { of } from 'rxjs'
import { environment } from '../../environments/environment'
import { AuthUser } from '../../models/user.model'
import { Role } from '../../shared/enum/role.enum'

// Only active with `npm run start:mock`. Answers every API call locally so the
// front can run without the backend. Change MOCK_ROLE to preview other profiles.
const MOCK_ROLE: Role = Role.ADMIN

const MOCK_USER: AuthUser = {
    id: 'mock-user',
    name: 'Usuário Mock',
    email: 'mock@ploomi.dev',
    profilePhoto: '',
    companies: [
        {
            companyId: 'mock-company',
            companyName: 'Escola Mock LTDA',
            publicName: 'Escola Mock',
            role: MOCK_ROLE
        }
    ]
}

const EMPTY_PAGE = {
    content: [],
    totalElements: 0,
    totalPages: 0,
    size: 0,
    number: 0,
    first: true,
    last: true,
    empty: true
}

const LIST_PATHS = ['/api/access', '/api/social-network', '/api/notifications']
const LIST_SUFFIXES = ['/teachers', '/students', '/alternatives', '/my', '/all']

function mockBody(req: HttpRequest<unknown>): unknown {
    if (req.method !== 'GET') {
        return null
    }

    const path = new URL(req.url, environment.apiUrl).pathname

    if (path === '/auth/me') {
        return MOCK_USER
    }

    if (path === '/api/user/me') {
        return {
            ...MOCK_USER,
            userCompanyId: 'mock-user-company',
            birth: '2000-01-01',
            active: true,
            isAdmin: MOCK_ROLE === Role.ADMIN
        }
    }

    if (path === '/api/question') {
        return EMPTY_PAGE
    }

    if (LIST_PATHS.includes(path) || LIST_SUFFIXES.some(suffix => path.endsWith(suffix))) {
        return []
    }

    return null
}

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
    if (!environment.mockApi || !req.url.startsWith(environment.apiUrl)) {
        return next(req)
    }

    return of(new HttpResponse({ status: 200, body: mockBody(req) }))
}
