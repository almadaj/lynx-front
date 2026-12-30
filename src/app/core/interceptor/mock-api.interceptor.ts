import { HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http'
import { of } from 'rxjs'
import { environment } from '../../environments/environment'
import { CreateCodeDTO } from '../../models/accessCode.model'
import { UpdateCompanyDTO } from '../../models/company.model'
import { CompanyCurriculumDTO } from '../../models/curriculum.model'
import { UpdateCourseClassDTO } from '../../models/courseClass.model'
import {
    EssayBaseTextRequestDTO,
    EssayCorrectionRequestDTO,
    EssayTeacherReviewRequestDTO
} from '../../models/essay.model'
import { SocialNetworkRequestDTO } from '../../models/socialNetwork'
import { AuthUser } from '../../models/user.model'
import { Role } from '../../shared/enum/role.enum'
import {
    MOCK_ACCESS_CODES,
    MOCK_COMPANY,
    MOCK_COMPANY_ID,
    MOCK_CERTIFICATION_PROFILES,
    MOCK_COURSES,
    MOCK_CURRICULUM,
    MOCK_ESSAY_QUOTA,
    MOCK_MANAGEMENT_DASHBOARD,
    MOCK_MEMBERS,
    MOCK_QUESTIONS,
    MOCK_SOCIAL_NETWORKS,
    MOCK_STUDENTS,
    MOCK_TEACHER_DASHBOARD,
    MOCK_TEACHERS,
    MOCK_USER_ID,
    mockBaseText,
    mockAddCourseStudents,
    mockCourseStudents,
    mockCourseSummaries,
    mockRemoveCourseStudent,
    mockUpdateCourse,
    mockEssayAttempts,
    mockEssayCorrection,
    mockEssayReviewRequest,
    mockEssayCorrections,
    mockEssayReview,
    mockEssaySubmit,
    mockNewAccessCode,
    mockNotificationCounts,
    mockNotificationPage,
    mockVisibleBaseTexts,
    mockQuestionPage
} from './mock-api.data'

// Only active with `npm run start:mock`. Answers every API call locally so the
// front can run without the backend. Change MOCK_ROLE to preview other profiles.
const MOCK_ROLE: Role = Role.ADMIN

const MOCK_USER: AuthUser = {
    id: MOCK_USER_ID,
    name: 'Usuário Mock',
    email: 'mock@ploomi.dev',
    profilePhoto: '',
    companies: [
        {
            companyId: MOCK_COMPANY_ID,
            companyName: MOCK_COMPANY.companyName,
            publicName: MOCK_COMPANY.publicName,
            role: MOCK_ROLE
        }
    ]
}

function mockDashboard(): unknown {
    if (MOCK_ROLE === Role.STUDENT) return { role: Role.STUDENT, currentLevel: null, goalTitle: null, goalDate: null }
    if (MOCK_ROLE === Role.TEACHER) return MOCK_TEACHER_DASHBOARD
    if (MOCK_ROLE === Role.HEADTEACHER || MOCK_ROLE === Role.PRINCIPAL || MOCK_ROLE === Role.ADMIN) return { ...MOCK_MANAGEMENT_DASHBOARD, role: MOCK_ROLE }
    return null
}

function mockGet(path: string, params: URLSearchParams): unknown {
    if (path === '/auth/me') return MOCK_USER

    if (path === '/api/user/me') {
        return {
            ...MOCK_USER,
            userCompanyId: 'mock-user-company',
            birth: '2000-01-01',
            active: true,
            isAdmin: MOCK_ROLE === Role.ADMIN
        }
    }

    if (path === '/api/access') return MOCK_ACCESS_CODES
    if (path === '/api/social-network') return MOCK_SOCIAL_NETWORKS
    if (path === '/api/notifications') return mockNotificationPage(params)
    if (path === '/api/notifications/counts') return mockNotificationCounts()
    if (path === '/api/question') return mockQuestionPage(params)
    if (path === '/api/course/my') return mockCourseSummaries(params.get('status') ?? 'ACTIVE', MOCK_ROLE)
    if (path === '/api/essay/quota') return MOCK_ESSAY_QUOTA
    if (path === '/api/essay/base-text') return mockVisibleBaseTexts(MOCK_USER_ID, MOCK_COMPANY_ID, params)
    if (path === '/api/essay/profiles') return MOCK_CERTIFICATION_PROFILES
    if (path === '/api/essay/correction') return mockEssayCorrections(params)

    const attemptsMatch = path.match(/^\/api\/essay\/base-text\/([^/]+)\/attempts$/)
    if (attemptsMatch) return mockEssayAttempts(attemptsMatch[1], MOCK_USER_ID)

    const baseTextMatch = path.match(/^\/api\/essay\/base-text\/([^/]+)$/)
    if (baseTextMatch) return mockBaseText(baseTextMatch[1], MOCK_USER_ID, MOCK_COMPANY_ID)

    const correctionMatch = path.match(/^\/api\/essay\/correction\/([^/]+)$/)
    if (correctionMatch) return mockEssayCorrection(correctionMatch[1])

    const [, , resource, id, child, childId] = path.split('/')

    switch (resource) {
        case 'company':
            if (child === 'teachers') return MOCK_TEACHERS
            if (child === 'students') return MOCK_STUDENTS
            if (child === 'curriculum') return MOCK_CURRICULUM
            if (child === 'dashboard') return mockDashboard()
            if (child === 'member') return MOCK_MEMBERS.find(item => item.userCompanyId === childId) ?? null
            return MOCK_COMPANY

        case 'course':
            if (child === 'students') return mockCourseStudents(id)
            return MOCK_COURSES.find(item => item.id === id) ?? null

        case 'question': {
            const question = MOCK_QUESTIONS.find(item => item.id === id)
            if (child === 'alternatives') return question?.alternatives ?? []
            return question ?? null
        }

        case 'access':
            return MOCK_ACCESS_CODES.find(item => item.id === id) ?? null

        case 'user':
            return MOCK_MEMBERS.find(item => item.id === id) ?? null
    }

    return null
}

function mockWrite(req: HttpRequest<unknown>, path: string): unknown {
    if (req.method === 'POST' && path === '/api/access') {
        const dto = req.body as CreateCodeDTO
        return mockNewAccessCode(dto.role, dto.expiresAt)
    }

    const revokeMatch = req.method === 'PUT' && path.match(/^\/api\/access\/([^/]+)$/)
    if (revokeMatch) {
        const code = MOCK_ACCESS_CODES.find(item => item.id === revokeMatch[1])
        return code ? { ...code, active: false } : null
    }

    const courseMatch = req.method === 'PATCH' && path.match(/^\/api\/course\/([^/]+)$/)
    if (courseMatch) return mockUpdateCourse(courseMatch[1], req.body as UpdateCourseClassDTO)

    const addStudentsMatch = req.method === 'POST' && path.match(/^\/api\/course\/([^/]+)\/students$/)
    if (addStudentsMatch) {
        mockAddCourseStudents(addStudentsMatch[1], (req.body as { userIds: string[] }).userIds)
        return null
    }

    const removeStudentMatch = req.method === 'DELETE' && path.match(/^\/api\/course\/([^/]+)\/student\/([^/]+)$/)
    if (removeStudentMatch) {
        mockRemoveCourseStudent(removeStudentMatch[1], removeStudentMatch[2])
        return null
    }

    if (req.method === 'POST' && path === '/api/essay/correct') {
        return mockEssaySubmit(req.body as EssayCorrectionRequestDTO, MOCK_USER_ID, MOCK_USER.name)
    }

    if (req.method === 'POST' && path === '/api/essay/base-text') {
        const dto = req.body as EssayBaseTextRequestDTO
        return {
            ...dto,
            id: `ebt-${Date.now()}`,
            authorId: MOCK_USER_ID,
            authorName: MOCK_USER.name,
            companyId: MOCK_COMPANY_ID,
            createdAt: new Date().toISOString()
        }
    }

    const baseTextMatch = req.method === 'PUT' && path.match(/^\/api\/essay\/base-text\/([^/]+)$/)
    if (baseTextMatch) {
        const baseText = mockBaseText(baseTextMatch[1], MOCK_USER_ID, MOCK_COMPANY_ID)
        return baseText?.authorId === MOCK_USER_ID ? { ...baseText, ...(req.body as EssayBaseTextRequestDTO) } : null
    }

    const reviewRequestMatch = req.method === 'POST' && path.match(/^\/api\/essay\/correction\/([^/]+)\/review-request$/)
    if (reviewRequestMatch) return mockEssayReviewRequest(reviewRequestMatch[1])

    const reviewMatch = req.method === 'PUT' && path.match(/^\/api\/essay\/correction\/([^/]+)\/review$/)
    if (reviewMatch) {
        return mockEssayReview(reviewMatch[1], req.body as EssayTeacherReviewRequestDTO)
    }

    if (req.method === 'PUT' && path === `/api/company/${MOCK_COMPANY_ID}`) {
        const dto = req.body as UpdateCompanyDTO
        const { ...fields } = dto
        return { ...MOCK_COMPANY, ...fields }
    }

    if (req.method === 'PUT' && /^\/api\/company\/[^/]+\/curriculum$/.test(path)) {
        return req.body as CompanyCurriculumDTO
    }

    const socialMatch = path.match(/^\/api\/company\/[^/]+\/social(?:\/([^/]+))?$/)
    if (socialMatch && (req.method === 'POST' || req.method === 'PUT')) {
        const dto = req.body as SocialNetworkRequestDTO
        const network = MOCK_SOCIAL_NETWORKS.find(item => item.id === dto.socialNetworkId)
        return {
            id: socialMatch[1] ?? `csn-${Date.now()}`,
            socialNetworkId: dto.socialNetworkId,
            name: network?.name ?? '',
            icon: network?.icon ?? '',
            url: dto.url
        }
    }

    return null
}

function mockBody(req: HttpRequest<unknown>): unknown {
    const url = new URL(req.urlWithParams, environment.apiUrl)

    return req.method === 'GET'
        ? mockGet(url.pathname, url.searchParams)
        : mockWrite(req, url.pathname)
}

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
    if (!environment.mockApi || !req.url.startsWith(environment.apiUrl)) {
        return next(req)
    }

    return of(new HttpResponse({ status: 200, body: mockBody(req) }))
}
