import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router'
import { environment } from '../../../environments/environment'
import {
    EssayCorrectionDetailDTO,
    EssayErrorCategory,
    EssayReviewStatus
} from '../../../models/essay.model'
import { Language } from '../../../models/language.model'
import { ToastService } from '../../../shared/toaster/toast.service'
import { EssayCorrectionResult } from './essay-correction-result'

const apiUrl = `${environment.apiUrl}/api/essay`
const TEXT = 'Les ecoles doit changer.'

function correction(overrides: Partial<EssayCorrectionDetailDTO> = {}): EssayCorrectionDetailDTO {
    return {
        id: 'c-1', baseTextId: 'b1', baseTextTitle: 'Lettre de réclamation', studentId: 's-1', studentName: 'Aluno',
        className: null, language: Language.FRENCH, attemptNumber: 2, wordCount: 4, aiScore: 18.5, score: 18.5,
        maxScore: 25, correctedAt: '2026-12-27T12:05:49', reviewStatus: EssayReviewStatus.NOT_REQUESTED,
        reviewRequestedAt: null, instructions: 'Écrivez au maire.', minWordCount: 250, text: TEXT,
        criteria: [{ code: 'LEXICON', label: 'Léxico', score: 4, maxScore: 5, comment: 'Bom vocabulário' }],
        errors: [{ category: EssayErrorCategory.SPELLING, excerpt: 'ecoles', suggestion: 'écoles', explanation: 'acento', startIndex: 4, endIndex: 10 }],
        generalFeedback: 'Bom texto', teacherReview: null, revisionSuggestions: ['Revise a concordância'], eliminatory: false,
        ...overrides
    }
}

describe('EssayCorrectionResult', () => {
    let fixture: ComponentFixture<EssayCorrectionResult>
    let http: HttpTestingController
    let toast: { success: ReturnType<typeof vi.fn>, error: ReturnType<typeof vi.fn> }

    function create(body: EssayCorrectionDetailDTO): void {
        fixture = TestBed.createComponent(EssayCorrectionResult)
        http.expectOne(`${apiUrl}/correction/c-1`).flush(body)
        fixture.detectChanges()
    }

    beforeEach(() => {
        toast = { success: vi.fn(), error: vi.fn() }
        TestBed.configureTestingModule({
            imports: [EssayCorrectionResult],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'c-1' }) } } },
                { provide: ToastService, useValue: toast }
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
})
