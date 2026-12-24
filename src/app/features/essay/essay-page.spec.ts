import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { environment } from '../../environments/environment'
import { EssayBaseTextSummaryDTO, EssayCategory, EssayQuotaDTO, EssayRecommendedLevel } from '../../models/essay.model'
import { Language } from '../../models/language.model'
import { EssayPage } from './essay-page'

const apiUrl = `${environment.apiUrl}/api/essay`

const baseTexts: EssayBaseTextSummaryDTO[] = [
    { id: 'b1', title: 'Texto B1', instructions: 'Consigne B1', category: EssayCategory.SPORTS, language: Language.FRENCH, recommendedLevel: EssayRecommendedLevel.B1_B2, minWordCount: 160 },
    { id: 'b2', title: 'Texto B2', instructions: 'Consigne B2', category: EssayCategory.CONFLICTS, language: Language.FRENCH, recommendedLevel: EssayRecommendedLevel.C1_C2, minWordCount: 250 }
]

function quota(used: number, limit = 10): EssayQuotaDTO {
    return { used, limit, resetsAt: '2027-01-01T00:00:00.000Z' }
}

describe('EssayPage', () => {
    let fixture: ComponentFixture<EssayPage>
    let component: EssayPage
    let http: HttpTestingController

    function respond(quotaBody: EssayQuotaDTO, baseTextsBody: EssayBaseTextSummaryDTO[] = baseTexts): void {
        http.expectOne(`${apiUrl}/quota`).flush(quotaBody)
        http.expectOne(`${apiUrl}/base-text`).flush(baseTextsBody)
        fixture.detectChanges()
    }

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [EssayPage],
            providers: [provideHttpClient(), provideHttpClientTesting()]
        })
        http = TestBed.inject(HttpTestingController)
        fixture = TestBed.createComponent(EssayPage)
        component = fixture.componentInstance
    })

    afterEach(() => http.verify())

    it('shows the remaining quota as the title and lists the base texts', () => {
        respond(quota(3))

        const element: HTMLElement = fixture.nativeElement
        expect(element.querySelector('h1')?.textContent).toContain('7 de 10 redações disponíveis')
        expect(element.querySelectorAll('.base-text-card').length).toBe(2)
        expect(component.quotaUsagePercent()).toBe(30)
    })

    it('shows category, language and recommended level on each card', () => {
        respond(quota(3))

        const badges = Array.from(fixture.nativeElement.querySelectorAll('.base-text-card .badge'))
            .map(badge => (badge as HTMLElement).textContent?.trim())

        expect(badges).toEqual(['Esporte', 'Francês', 'Nível B1/B2', 'Conflitos', 'Francês', 'Nível C1/C2'])
    })

    it('selects a base text on click', () => {
        respond(quota(3))

        const card: HTMLButtonElement = fixture.nativeElement.querySelector('.base-text-card')
        card.click()
        fixture.detectChanges()

        expect(component.selectedBaseTextId()).toBe('b1')
        expect(card.getAttribute('aria-pressed')).toBe('true')
    })

    it('blocks selection when the quota is exhausted', () => {
        respond(quota(10))

        component.selectBaseText('b1')

        expect(component.quotaExhausted()).toBe(true)
        expect(component.selectedBaseTextId()).toBeNull()
        expect(fixture.nativeElement.querySelector('.state-card.warning')).not.toBeNull()
    })

    it('shows an error when loading fails', () => {
        http.expectOne(`${apiUrl}/quota`).flush(null, { status: 500, statusText: 'Server Error' })
        http.expectOne(`${apiUrl}/base-text`)
        fixture.detectChanges()

        expect(component.error()).toBe('Não foi possível carregar os textos de base.')
        expect(component.loading()).toBe(false)
    })
})
