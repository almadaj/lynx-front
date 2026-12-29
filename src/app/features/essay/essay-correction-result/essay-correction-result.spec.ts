import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router'
import { Subject } from 'rxjs'
import { environment } from '../../../environments/environment'
import {
    EssayAiStatus,
    EssayCorrectionDetailDTO,
    EssayErrorCategory,
    EssayReviewStatus
} from '../../../models/essay.model'
import { Language } from '../../../models/language.model'
import { NotificationResponse } from '../../../models/notification.model'
import { NotificationStreamService } from '../../../services/events/notification/notification-stream.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { EssayCorrectionResult } from './essay-correction-result'

const apiUrl = `${environment.apiUrl}/api/essay`
const TEXT = 'Les ecoles doit changer.'

function correction(overrides: Partial<EssayCorrectionDetailDTO> = {}): EssayCorrectionDetailDTO {
    return {
        id: 'c-1', baseTextId: 'b1', baseTextTitle: 'Lettre de réclamation', studentId: 's-1', studentName: 'Aluno',
        className: null, language: Language.FRENCH, attemptNumber: 2, wordCount: 4, aiScore: 18.5, score: 18.5,
        maxScore: 25, correctedAt: '2026-12-27T12:05:49', aiStatus: EssayAiStatus.COMPLETED,
        createdAt: '2026-12-27T12:05:00', requestTeacherReview: false, reviewStatus: EssayReviewStatus.NOT_REQUESTED,
        reviewRequestedAt: null, instructions: 'Écrivez au maire.', minWordCount: 250, text: TEXT,
        criteria: [{ code: 'LEXICON', label: 'Léxico', score: 4, maxScore: 5, comment: 'Bom vocabulário' }],
        errors: [{ category: EssayErrorCategory.SPELLING, excerpt: 'ecoles', suggestion: 'écoles', explanation: 'acento', startIndex: 4, endIndex: 10 }],
        generalFeedback: 'Bom texto', teacherReview: null, revisionSuggestions: ['Revise a concordância'], eliminatory: false,
        ...overrides
    }
}

// Tentativa sem resultado da IA: em andamento ou com falha
function withoutAi(aiStatus: EssayAiStatus, overrides: Partial<EssayCorrectionDetailDTO> = {}): EssayCorrectionDetailDTO {
    return correction({
        aiStatus, aiScore: null, score: null, correctedAt: null, criteria: null, errors: null,
        generalFeedback: null, revisionSuggestions: undefined, ...overrides
    })
}

function notification(referenceId: string): NotificationResponse {
    return {
        id: 'n-1', title: 'Redação corrigida', message: 'Pronta', type: 'ESSAY_CORRECTION_COMPLETED',
        createdAt: null, readAt: null, referenceId
    }
}

describe('EssayCorrectionResult', () => {
    let fixture: ComponentFixture<EssayCorrectionResult>
    let http: HttpTestingController
    let toast: { success: ReturnType<typeof vi.fn>, error: ReturnType<typeof vi.fn> }
    let notifications: Subject<NotificationResponse>

    function create(body: EssayCorrectionDetailDTO): void {
        fixture = TestBed.createComponent(EssayCorrectionResult)
        http.expectOne(`${apiUrl}/correction/c-1`).flush(body)
        fixture.detectChanges()
    }

    beforeEach(() => {
        toast = { success: vi.fn(), error: vi.fn() }
        notifications = new Subject<NotificationResponse>()
        TestBed.configureTestingModule({
            imports: [EssayCorrectionResult],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'c-1' }) } } },
                { provide: ToastService, useValue: toast },
                { provide: NotificationStreamService, useValue: { notifications$: notifications.asObservable() } }
            ]
        })
        http = TestBed.inject(HttpTestingController)
    })

    afterEach(() => http.verify())

    it('shows the score, criteria, highlighted errors and suggestions', () => {
        create(correction())
        const element: HTMLElement = fixture.nativeElement

        expect(element.querySelector('h1')?.textContent).toContain('Lettre de réclamation')
        expect(element.querySelector('.score-summary .final strong')?.textContent).toContain('18.5')
        expect(element.querySelector('.criterion')?.textContent).toContain('Léxico')
        expect(element.querySelector('mark.category-spelling')?.textContent).toBe('ecoles')
        expect(element.querySelector('.suggestions')?.textContent).toContain('Revise a concordância')
        expect(element.querySelector('.word-count.below')).not.toBeNull()
    })

    it('asks for a teacher review and updates the status', () => {
        create(correction())

        fixture.nativeElement.querySelector('.primary-button').click()
        const request = http.expectOne(`${apiUrl}/correction/c-1/review-request`)
        expect(request.request.method).toBe('POST')
        request.flush(correction({ reviewStatus: EssayReviewStatus.REQUESTED, reviewRequestedAt: '2026-12-27T13:00:00' }))
        fixture.detectChanges()

        expect(toast.success).toHaveBeenCalled()
        expect(fixture.nativeElement.querySelector('.notice.requested')).not.toBeNull()
        expect(fixture.nativeElement.querySelector('.primary-button')).toBeNull()
    })

    it('shows the backend message when the review cannot be requested', () => {
        create(correction())

        fixture.componentInstance.requestReview()
        http.expectOne(`${apiUrl}/correction/c-1/review-request`).flush(
            { error: 'A correção por professor exige vínculo com uma instituição' },
            { status: 403, statusText: 'Forbidden' }
        )

        expect(toast.error).toHaveBeenCalledWith('A correção por professor exige vínculo com uma instituição')
    })

    it('shows the teacher review with the AI score next to each criterion', () => {
        create(correction({
            reviewStatus: EssayReviewStatus.REVIEWED,
            score: 20,
            teacherReview: {
                reviewerName: 'Joao Teacher', score: 20, generalComment: 'Muito bem',
                reviewedAt: '2026-12-28T10:00:00',
                criteria: [{ code: 'LEXICON', label: 'Léxico', score: 5, maxScore: 5, comment: 'Ótimo' }],
                comments: [{ excerpt: 'doit', startIndex: 11, endIndex: 15, category: EssayErrorCategory.AGREEMENT, suggestion: 'doivent', comment: '' }]
            }
        }))
        const element: HTMLElement = fixture.nativeElement

        expect(element.querySelector('.notice.reviewed')?.textContent).toContain('Joao Teacher')
        expect(element.querySelector('.criterion .ai-hint')?.textContent).toContain('IA: 4')
        expect(element.querySelector('mark.teacher')?.textContent).toBe('doit')
        expect(element.querySelector('.primary-button')).toBeNull()
    })

    it('does not offer a new AI correction when the AI succeeded', () => {
        create(correction())

        expect(fixture.componentInstance.canRetryAi()).toBe(false)
        expect(fixture.nativeElement.textContent).not.toContain('Pedir correção da IA de novo')
    })

    it('shows the pending state and reloads when the notification for this attempt arrives', () => {
        create(withoutAi(EssayAiStatus.PENDING))
        const element: HTMLElement = fixture.nativeElement

        expect(element.querySelector('.ai-status')?.textContent).toContain('Correção em andamento')
        expect(element.querySelector('.score-summary')).toBeNull()
        expect(element.querySelector('.primary-button')).toBeNull()

        notifications.next(notification('other-attempt'))
        http.expectNone(`${apiUrl}/correction/c-1`)

        notifications.next(notification('c-1'))
        http.expectOne(`${apiUrl}/correction/c-1`).flush(correction())
        fixture.detectChanges()

        expect(element.querySelector('.ai-status')).toBeNull()
        expect(element.querySelector('.score-summary .final strong')?.textContent).toContain('18.5')
    })

    it('offers only a new AI correction when the AI failed and no teacher was requested', () => {
        create(withoutAi(EssayAiStatus.FAILED))
        const element: HTMLElement = fixture.nativeElement

        expect(element.querySelector('.ai-status.failed')?.textContent).toContain('Não foi possível fazer a correção com IA')
        expect(element.textContent).not.toContain('Você gostaria de enviar ao professor?')
        expect(element.textContent).not.toContain('Pedir correção de um professor')

        const button: HTMLButtonElement = element.querySelector('.primary-button')!
        expect(button.textContent).toContain('Pedir correção da IA de novo')
        button.click()

        const request = http.expectOne(`${apiUrl}/correction/c-1/ai-retry`)
        expect(request.request.method).toBe('POST')
        request.flush(withoutAi(EssayAiStatus.PENDING))
        fixture.detectChanges()

        expect(toast.success).toHaveBeenCalled()
        expect(element.querySelector('.ai-status')?.textContent).toContain('Correção em andamento')
    })

    it('asks whether to send to the teacher when the AI failed and a teacher was requested', () => {
        create(withoutAi(EssayAiStatus.FAILED, { requestTeacherReview: true }))
        const element: HTMLElement = fixture.nativeElement

        expect(element.textContent).toContain('Você gostaria de enviar ao professor?')
        expect(element.textContent).not.toContain('Pedir correção da IA de novo')

        fixture.componentInstance.requestReview()
        const request = http.expectOne(`${apiUrl}/correction/c-1/review-request`)
        expect(request.request.method).toBe('POST')
        request.flush(withoutAi(EssayAiStatus.FAILED, {
            requestTeacherReview: true, reviewStatus: EssayReviewStatus.REQUESTED, reviewRequestedAt: '2026-12-28T10:00:00'
        }))
        fixture.detectChanges()

        expect(element.textContent).not.toContain('Você gostaria de enviar ao professor?')
        expect(element.querySelector('.notice.requested')).not.toBeNull()
        // O professor ainda não corrigiu: a IA continua disponível
        expect(element.textContent).toContain('Pedir correção da IA de novo')
    })

    it('keeps only the new AI correction when the student declines the teacher', () => {
        create(withoutAi(EssayAiStatus.FAILED, { requestTeacherReview: true }))

        fixture.componentInstance.declineReview()
        const request = http.expectOne(`${apiUrl}/correction/c-1/review-request`)
        expect(request.request.method).toBe('DELETE')
        request.flush(withoutAi(EssayAiStatus.FAILED))
        fixture.detectChanges()

        const element: HTMLElement = fixture.nativeElement
        expect(element.textContent).not.toContain('Você gostaria de enviar ao professor?')
        expect(element.textContent).toContain('Pedir correção da IA de novo')
    })

    it('does not offer a new AI correction after the teacher reviewed a failed attempt', () => {
        create(withoutAi(EssayAiStatus.FAILED, {
            reviewStatus: EssayReviewStatus.REVIEWED,
            score: 15,
            teacherReview: {
                reviewerName: 'Joao Teacher', score: 15, generalComment: '', reviewedAt: '2026-12-28T10:00:00',
                criteria: [{ code: 'LEXICON', label: 'Léxico', score: 3, maxScore: 5, comment: '' }], comments: []
            }
        }))
        const element: HTMLElement = fixture.nativeElement

        expect(element.textContent).not.toContain('Pedir correção da IA de novo')
        expect(element.querySelector('.score-summary .final strong')?.textContent).toContain('15')
        expect(element.querySelector('.criterion .ai-hint')).toBeNull()
    })
})
