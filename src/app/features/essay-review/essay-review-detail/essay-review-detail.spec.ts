import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router'
import { environment } from '../../../environments/environment'
import { EssayAiStatus, EssayCorrectionDetailDTO, EssayReviewStatus } from '../../../models/essay.model'
import { Language } from '../../../models/language.model'
import { EssayReviewDetail } from './essay-review-detail'

const apiUrl = `${environment.apiUrl}/api/essay/correction/ec-1`

const detail: EssayCorrectionDetailDTO = {
    id: 'ec-1',
    baseTextId: 'ebt-1',
    baseTextTitle: 'Le télétravail',
    studentId: 's-1',
    studentName: 'Beatriz Souza',
    className: 'Préparation DELF B2',
    language: Language.FRENCH,
    attemptNumber: 1,
    wordCount: 120,
    aiScore: 7,
    score: 7,
    maxScore: 10,
    correctedAt: '2026-12-20T10:00:00.000Z',
    aiStatus: EssayAiStatus.COMPLETED,
    createdAt: '2026-12-20T10:00:00.000Z',
    requestTeacherReview: true,
    reviewStatus: EssayReviewStatus.REQUESTED,
    reviewRequestedAt: '2026-12-20T10:00:00.000Z',
    instructions: 'Donnez votre opinion.',
    minWordCount: 160,
    text: 'Le télétravail est une chance.',
    criteria: [
        { code: 'TASK', label: 'Tâche', score: 4, maxScore: 5, comment: '' },
        { code: 'LEXICON', label: 'Lexique', score: 3, maxScore: 5, comment: '' }
    ],
    errors: [],
    generalFeedback: 'Bom texto.',
    teacherReview: null
}

describe('EssayReviewDetail', () => {
    let fixture: ComponentFixture<EssayReviewDetail>
    let component: EssayReviewDetail
    let http: HttpTestingController

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [EssayReviewDetail],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'ec-1' }) } } }
            ]
        })
        http = TestBed.inject(HttpTestingController)
        fixture = TestBed.createComponent(EssayReviewDetail)
        component = fixture.componentInstance
        http.expectOne(apiUrl).flush(detail)
        fixture.detectChanges()
    })

    afterEach(() => http.verify())

    it('starts the draft from the AI scores and flags the request', () => {
        expect(component.finalScore()).toBe(7)
        expect(component.reviewRequested()).toBe(true)
        expect(component.belowMinimum()).toBe(true)
        expect(fixture.nativeElement.querySelector('.notice.requested')).not.toBeNull()
    })

    it('starts from the profile rubric when the AI failed', () => {
        fixture = TestBed.createComponent(EssayReviewDetail)
        component = fixture.componentInstance
        http.expectOne(apiUrl).flush({
            ...detail,
            aiStatus: EssayAiStatus.FAILED, aiScore: null, score: null, correctedAt: null,
            criteria: null, errors: null, generalFeedback: null,
            rubric: [{ code: 'TASK', label: 'Tâche', maxScore: 5 }, { code: 'LEXICON', label: 'Lexique', maxScore: 5 }]
        })
        fixture.detectChanges()
        const element: HTMLElement = fixture.nativeElement

        expect(component.criteriaDraft().map(criterion => [criterion.code, criterion.score])).toEqual([['TASK', 0], ['LEXICON', 0]])
        expect(component.aiScoreFor('TASK')).toBeNull()
        expect(element.querySelector('.notice.ai')?.textContent).toContain('falhou')
        expect(element.querySelector('.ai-hint')).toBeNull()
        expect(element.textContent).not.toContain('Feedback da IA')
    })

    it('recomputes the final score and keeps the AI score apart', () => {
        component.updateScore('TASK', 5)

        expect(component.finalScore()).toBe(8)
        expect(component.aiScoreFor('TASK')).toBe(4)
    })

    it('blocks saving with a score out of range or off the 0.5 step', () => {
        component.updateScore('TASK', 6)
        expect(component.hasInvalidScore()).toBe(true)

        component.updateScore('TASK', 4.3)
        expect(component.hasInvalidScore()).toBe(true)

        component.save()
        http.expectNone(`${apiUrl}/review`)
    })

    it('sends the reviewed criteria and the general comment', () => {
        component.updateScore('LEXICON', 3.5)
        component.updateComment('LEXICON', ' Bom vocabulário ')
        component.generalComment.set('Revise a concordância.')
        component.commentsDraft.set([{ excerpt: 'chance', startIndex: 23, endIndex: 29, category: null, suggestion: '', comment: 'Bom termo.' }])

        component.save()

        const request = http.expectOne(`${apiUrl}/review`)
        expect(request.request.method).toBe('PUT')
        expect(request.request.body).toEqual({
            criteria: [
                { code: 'TASK', score: 4, comment: '' },
                { code: 'LEXICON', score: 3.5, comment: 'Bom vocabulário' }
            ],
            comments: [{ excerpt: 'chance', startIndex: 23, endIndex: 29, category: null, suggestion: '', comment: 'Bom termo.' }],
            generalComment: 'Revise a concordância.'
        })
    })
})
