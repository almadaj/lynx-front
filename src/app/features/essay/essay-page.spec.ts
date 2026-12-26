import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { provideRouter, Router } from '@angular/router'
import { environment } from '../../environments/environment'
import {
    EssayBaseTextResponseDTO,
    EssayBaseTextSummaryDTO,
    EssayCategory,
    EssayQuotaDTO,
    EssayRecommendedLevel
} from '../../models/essay.model'
import { Language } from '../../models/language.model'
import { EssayDraftService } from './essay-draft.service'
import { EssayPage } from './essay-page'

const apiUrl = `${environment.apiUrl}/api/essay`

function summary(id: string, title: string, category: EssayCategory, level: EssayRecommendedLevel): EssayBaseTextSummaryDTO {
    return {
        id, title, category, language: Language.FRENCH, recommendedLevel: level, minWordCount: 160,
        privacy: 1, authorId: 't-1', authorName: 'Prof', companyId: 'c-1', createdAt: '2026-12-01'
    }
}

const baseTexts: EssayBaseTextSummaryDTO[] = [
    summary('b1', 'Texto B1', EssayCategory.SPORTS, EssayRecommendedLevel.B1_B2),
    summary('b2', 'Texto B2', EssayCategory.CONFLICTS, EssayRecommendedLevel.C1_C2)
]

const fullBaseText: EssayBaseTextResponseDTO = {
    ...baseTexts[0],
    content: 'Le football unit les gens.',
    instructions: 'Donnez votre opinion.'
}

function quota(used: number, limit = 10): EssayQuotaDTO {
    return { used, limit, resetsAt: '2027-01-01T00:00:00.000Z' }
}

describe('EssayPage', () => {
    let fixture: ComponentFixture<EssayPage>
    let component: EssayPage
    let http: HttpTestingController
    let draftIds: string[]

    function respond(quotaBody: EssayQuotaDTO, baseTextsBody: EssayBaseTextSummaryDTO[] = baseTexts): void {
        http.expectOne(`${apiUrl}/quota`).flush(quotaBody)
        http.expectOne(`${apiUrl}/base-text`).flush(baseTextsBody)
        fixture.detectChanges()
    }

    beforeEach(() => {
        draftIds = []

        TestBed.configureTestingModule({
            imports: [EssayPage],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                { provide: EssayDraftService, useValue: { has: (id: string) => draftIds.includes(id) } }
            ]
        })
        http = TestBed.inject(HttpTestingController)
        fixture = TestBed.createComponent(EssayPage)
        component = fixture.componentInstance
    })

    afterEach(() => http.verify())

    it('lists the base texts as rows with only title and pills', () => {
        respond(quota(3))

        const rows: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.base-text-row'))
        const badges = rows.map(row => Array.from(row.querySelectorAll('.badge')).map(badge => badge.textContent?.trim()))

        expect(rows.length).toBe(2)
        expect(rows[0].querySelector('h2')?.textContent).toContain('Texto B1')
        expect(badges).toEqual([['Esporte', 'Francês', 'Nível B1/B2'], ['Conflitos', 'Francês', 'Nível C1/C2']])
        expect(component.quotaUsagePercent()).toBe(30)
    })

    it('opens the modal with the full base text fetched by id', () => {
        respond(quota(3))

        fixture.nativeElement.querySelector('.base-text-row').click()
        http.expectOne(`${apiUrl}/base-text/b1`).flush(fullBaseText)
        fixture.detectChanges()

        expect(component.selectedBaseTextId()).toBe('b1')
        expect(document.querySelector('.base-text-detail .content')?.textContent).toContain('Le football unit les gens.')
        expect(document.querySelector('.instructions-box')?.textContent).toContain('Donnez votre opinion.')
    })

    it('goes to the writing page from the modal', () => {
        respond(quota(3))
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true)

        component.selectBaseText('b1')
        http.expectOne(`${apiUrl}/base-text/b1`).flush(fullBaseText)
        component.startWriting()

        expect(navigate).toHaveBeenCalledWith(['/academy/essay/write', 'b1'])
    })

    it('marks base texts that already have a draft', () => {
        draftIds = ['b2']
        respond(quota(3))

        const rows: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.base-text-row'))
        expect(rows[0].querySelector('.badge.draft')).toBeNull()
        expect(rows[1].querySelector('.badge.draft')).not.toBeNull()

        component.selectBaseText('b2')
        http.expectOne(`${apiUrl}/base-text/b2`).flush({ ...fullBaseText, id: 'b2' })
        expect(component.selectedHasDraft()).toBe(true)
    })

    it('searches by title and visibility on the API', () => {
        respond(quota(3))

        component.onFiltersChange({ search: ' foot ', privacy: 1 })
        http.expectOne(`${apiUrl}/base-text?search=foot&privacy=1`).flush([baseTexts[0]])
        fixture.detectChanges()

        expect(fixture.nativeElement.querySelectorAll('.base-text-row').length).toBe(1)
    })

    it('tells when no base text matches the filters', () => {
        respond(quota(3))

        component.onFiltersChange({ search: 'xyz', privacy: null })
        http.expectOne(`${apiUrl}/base-text?search=xyz`).flush([])
        fixture.detectChanges()

        expect(fixture.nativeElement.querySelector('.state-card')?.textContent).toContain('Nenhum assunto encontrado')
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
