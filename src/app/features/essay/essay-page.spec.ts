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
    EssayRecommendedLevel,
    EMPTY_ESSAY_BASE_TEXT_FILTERS
} from '../../models/essay.model'
import { Language } from '../../models/language.model'
import { AuthService } from '../../services/api-services/auth.service'
import { Role, RoleHelper } from '../../shared/enum/role.enum'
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
    let role: Role

    function respond(quotaBody: EssayQuotaDTO, baseTextsBody: EssayBaseTextSummaryDTO[] = baseTexts): void {
        http.expectOne(`${apiUrl}/quota`).flush(quotaBody)
        http.expectOne(`${apiUrl}/base-text`).flush(baseTextsBody)
        fixture.detectChanges()
    }

    beforeEach(() => {
        draftIds = []
        role = Role.STUDENT

        TestBed.configureTestingModule({
            imports: [EssayPage],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                { provide: EssayDraftService, useValue: { has: (id: string) => draftIds.includes(id) } },
                { provide: AuthService, useValue: { hasPermission: (required: Role) => RoleHelper.hasPermission(role, required) } }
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
        http.expectOne(`${apiUrl}/base-text/b1/attempts`).flush([])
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
        http.expectOne(`${apiUrl}/base-text/b1/attempts`).flush([])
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
        http.expectOne(`${apiUrl}/base-text/b2/attempts`).flush([])
        http.expectOne(`${apiUrl}/base-text/b2`).flush({ ...fullBaseText, id: 'b2' })
        expect(component.selectedHasDraft()).toBe(true)
    })

    it('searches by title and visibility on the API', () => {
        respond(quota(3))

        component.onFiltersChange({ ...EMPTY_ESSAY_BASE_TEXT_FILTERS, search: ' foot ', privacy: 1 })
        http.expectOne(`${apiUrl}/base-text?search=foot&privacy=1`).flush([baseTexts[0]])
        fixture.detectChanges()

        expect(fixture.nativeElement.querySelectorAll('.base-text-row').length).toBe(1)
    })

    it('sends category, language, level and author to the backend', () => {
        respond(quota(3))

        component.onFiltersChange({
            ...EMPTY_ESSAY_BASE_TEXT_FILTERS,
            category: EssayCategory.SPORTS,
            language: Language.FRENCH,
            recommendedLevel: EssayRecommendedLevel.B1_B2,
            author: 'MINE'
        })
        http.expectOne(`${apiUrl}/base-text?category=SPORTS&language=FRENCH&recommendedLevel=B1_B2&author=MINE`).flush([])
        fixture.detectChanges()

        expect(fixture.nativeElement.querySelector('.state-card')?.textContent).toContain('Nenhum assunto encontrado')
    })

    it('tells when no base text matches the filters', () => {
        respond(quota(3))

        component.onFiltersChange({ ...EMPTY_ESSAY_BASE_TEXT_FILTERS, search: 'xyz' })
        http.expectOne(`${apiUrl}/base-text?search=xyz`).flush([])
        fixture.detectChanges()

        expect(fixture.nativeElement.querySelector('.state-card')?.textContent).toContain('Nenhum assunto encontrado')
    })

    it('opens the modal for reading but blocks writing when the quota is exhausted', () => {
        respond(quota(10))
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true)

        component.selectBaseText('b1')
        http.expectOne(`${apiUrl}/base-text/b1/attempts`).flush([
            { id: 'c-1', attemptNumber: 1, score: 12, maxScore: 25, correctedAt: '2026-12-20T10:00:00' }
        ])
        http.expectOne(`${apiUrl}/base-text/b1`).flush(fullBaseText)
        fixture.detectChanges()

        expect(component.quotaExhausted()).toBe(true)
        expect(component.selectedBaseTextId()).toBe('b1')
        expect(fixture.nativeElement.querySelector('.state-card.warning')).not.toBeNull()
        expect(document.querySelector('.quota-note')).not.toBeNull()
        expect(document.querySelectorAll('.attempt-button').length).toBe(1)

        component.startWriting()
        expect(navigate).not.toHaveBeenCalled()

        // As tentativas continuam acessíveis
        component.openAttempt('c-1')
        expect(navigate).toHaveBeenCalledWith(['/academy/essay/correction', 'c-1'])
    })

    it('shows an error when loading fails', () => {
        http.expectOne(`${apiUrl}/quota`).flush(null, { status: 500, statusText: 'Server Error' })
        http.expectOne(`${apiUrl}/base-text`)
        fixture.detectChanges()

        expect(component.error()).toBe('Não foi possível carregar os textos de base.')
        expect(component.loading()).toBe(false)
    })

    function privacyPills(): (string | undefined)[] {
        return Array.from(fixture.nativeElement.querySelectorAll('.privacy-filter') as NodeListOf<HTMLElement>)
            .map(pill => pill.textContent?.trim())
    }

    it('hides the private filter for students, who never author base texts', () => {
        respond(quota(3))

        expect(privacyPills()).toEqual(['Todas', 'Públicas', 'Da instituição'])
    })

    it('shows the private filter for teachers', () => {
        role = Role.TEACHER
        respond(quota(3))

        expect(privacyPills()).toEqual(['Todas', 'Públicas', 'Da instituição', 'Minhas privadas'])
    })

    it('lists previous attempts in the modal, newest first, and opens the result', () => {
        respond(quota(3))
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true)

        component.selectBaseText('b1')
        http.expectOne(`${apiUrl}/base-text/b1/attempts`).flush([
            { id: 'c-1', attemptNumber: 1, score: 12, maxScore: 25, correctedAt: '2026-12-20T10:00:00' },
            { id: 'c-2', attemptNumber: 2, score: 18.5, maxScore: 25, correctedAt: '2026-12-27T10:00:00' }
        ])
        http.expectOne(`${apiUrl}/base-text/b1`).flush(fullBaseText)
        fixture.detectChanges()

        const buttons: HTMLButtonElement[] = Array.from(document.querySelectorAll('.attempt-button'))
        expect(buttons.map(button => button.querySelector('strong')?.textContent)).toEqual(['18.5/25', '12/25'])

        buttons[0].click()
        expect(navigate).toHaveBeenCalledWith(['/academy/essay/correction', 'c-2'])
    })
})
