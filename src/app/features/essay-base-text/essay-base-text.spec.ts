import { signal } from '@angular/core'
import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { provideRouter } from '@angular/router'
import { environment } from '../../environments/environment'
import { EssayBaseTextSummaryDTO, EssayCategory, EssayRecommendedLevel } from '../../models/essay.model'
import { Language } from '../../models/language.model'
import { AuthService } from '../../services/api-services/auth.service'
import { EssayBaseText } from './essay-base-text'

const apiUrl = `${environment.apiUrl}/api/essay/base-text`

const baseTexts: EssayBaseTextSummaryDTO[] = [
    {
        id: 'b1', title: 'Texto B1', category: EssayCategory.SPORTS, language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.B1_B2, minWordCount: 160, privacy: 1,
        authorId: 'me', authorName: 'Eu', companyId: 'c-1', createdAt: '2026-12-01'
    },
    {
        id: 'b2', title: 'Texto B2', category: EssayCategory.CONFLICTS, language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.C1_C2, minWordCount: 250, privacy: 0,
        authorId: 'other', authorName: 'Outra Professora', companyId: 'c-2', createdAt: '2026-12-02'
    }
]

describe('EssayBaseText', () => {
    let fixture: ComponentFixture<EssayBaseText>
    let component: EssayBaseText
    let http: HttpTestingController

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [EssayBaseText],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                { provide: AuthService, useValue: { user: signal({ id: 'me' }) } }
            ]
        })
        http = TestBed.inject(HttpTestingController)
        fixture = TestBed.createComponent(EssayBaseText)
        component = fixture.componentInstance
        http.expectOne(apiUrl).flush(baseTexts)
        fixture.detectChanges()
    })

    afterEach(() => http.verify())

    it('lists the visible base texts with their visibility', () => {
        const cards: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.base-text-card'))

        expect(cards.length).toBe(2)
        expect(cards[0].querySelector('.meta')?.textContent).toContain('Institucional')
        expect(cards[1].querySelector('.meta')?.textContent).toContain('Pública')
    })

    it('shows edit and delete only on the texts the user authored', () => {
        const cards: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.base-text-card'))

        expect(cards[0].querySelector('.actions')).not.toBeNull()
        expect(cards[1].querySelector('.actions')).toBeNull()
        expect(cards[1].querySelector('.author')?.textContent).toContain('Outra Professora')
    })

    it('removes the base text after the delete is confirmed', () => {
        component.openDeleteModal('b1')
        component.confirmDelete()

        const request = http.expectOne(`${apiUrl}/b1`)
        expect(request.request.method).toBe('DELETE')
        request.flush(null)

        expect(component.baseTexts().map(baseText => baseText.id)).toEqual(['b2'])
        expect(component.pendingDeleteId()).toBeNull()
    })
})
