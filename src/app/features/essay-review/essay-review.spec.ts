import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { provideRouter } from '@angular/router'
import { environment } from '../../environments/environment'
import { EssayAiStatus, EssayCorrectionSummaryDTO, EssayReviewStatus } from '../../models/essay.model'
import { Language } from '../../models/language.model'
import { EssayReview } from './essay-review'

const apiUrl = `${environment.apiUrl}/api/essay/correction`

function correction(id: string, reviewStatus: EssayReviewStatus): EssayCorrectionSummaryDTO {
    return {
        id,
        baseTextId: 'ebt-1',
        baseTextTitle: 'Le télétravail',
        studentId: `s-${id}`,
        studentName: `Aluno ${id}`,
        className: 'Préparation DELF B2',
        language: Language.FRENCH,
        attemptNumber: 1,
        wordCount: 180,
        aiScore: 17,
        score: 17,
        maxScore: 25,
        correctedAt: '2026-12-20T10:00:00.000Z',
        aiStatus: EssayAiStatus.COMPLETED,
        createdAt: '2026-12-20T10:00:00.000Z',
        reviewStatus,
        reviewRequestedAt: null
    }
}

describe('EssayReview', () => {
    let fixture: ComponentFixture<EssayReview>
    let component: EssayReview
    let http: HttpTestingController

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [EssayReview],
            providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
        })
        http = TestBed.inject(HttpTestingController)
        fixture = TestBed.createComponent(EssayReview)
        component = fixture.componentInstance
    })

    afterEach(() => http.verify())

    it('starts with the requested reviews and flags them', () => {
        http.expectOne(`${apiUrl}?reviewStatus=REQUESTED`).flush([correction('1', EssayReviewStatus.REQUESTED)])
        fixture.detectChanges()

        const card: HTMLElement = fixture.nativeElement.querySelector('.correction-card')
        expect(card.classList).toContain('requested')
        expect(card.querySelector('.badge')?.textContent).toContain('Correção solicitada')
    })

    it('fetches again without the status param when "Todas" is selected', () => {
        http.expectOne(`${apiUrl}?reviewStatus=REQUESTED`).flush([])

        component.selectStatus('')

        http.expectOne(apiUrl).flush([
            correction('1', EssayReviewStatus.REQUESTED),
            correction('2', EssayReviewStatus.NOT_REQUESTED)
        ])
        fixture.detectChanges()

        expect(fixture.nativeElement.querySelectorAll('.correction-card').length).toBe(2)
    })

    it('shows the teacher subtitle when the user is not a manager', () => {
        http.expectOne(`${apiUrl}?reviewStatus=REQUESTED`).flush([])
        fixture.detectChanges()

        expect(component.isManager()).toBe(false)
        expect(fixture.nativeElement.querySelector('.page-title p')?.textContent).toContain('das suas turmas')
    })
})
