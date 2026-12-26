import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router'
import { environment } from '../../../environments/environment'
import { EssayBaseTextResponseDTO, EssayCategory, EssayDraft, EssayRecommendedLevel } from '../../../models/essay.model'
import { Language } from '../../../models/language.model'
import { EssayDraftService } from '../essay-draft.service'
import { EssayWrite } from './essay-write'

const apiUrl = `${environment.apiUrl}/api/essay/base-text/b1`

const baseText: EssayBaseTextResponseDTO = {
    id: 'b1', title: 'Le télétravail', category: EssayCategory.DAILY_LIFE, language: Language.FRENCH,
    recommendedLevel: EssayRecommendedLevel.B1_B2, minWordCount: 5, privacy: 1, authorId: 't-1',
    authorName: 'Prof', companyId: 'c-1', createdAt: '2026-12-01',
    content: 'Le télétravail change la vie des salariés.', instructions: 'Donnez votre opinion.'
}

describe('EssayWrite', () => {
    let fixture: ComponentFixture<EssayWrite>
    let component: EssayWrite
    let http: HttpTestingController
    let stored: EssayDraft | null
    let draftService: { load: () => EssayDraft | null, save: ReturnType<typeof vi.fn>, clear: ReturnType<typeof vi.fn> }

    function create(): void {
        fixture = TestBed.createComponent(EssayWrite)
        component = fixture.componentInstance
        http.expectOne(apiUrl).flush(baseText)
        fixture.detectChanges()
    }

    function textarea(): HTMLTextAreaElement {
        return fixture.nativeElement.querySelector('textarea')
    }

    beforeEach(() => {
        stored = null
        draftService = {
            load: () => stored,
            save: vi.fn((_id: string, draft: Omit<EssayDraft, 'updatedAt'>) => ({ ...draft, updatedAt: '2026-12-26T10:00:00.000Z' })),
            clear: vi.fn()
        }

        TestBed.configureTestingModule({
            imports: [EssayWrite],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                { provide: EssayDraftService, useValue: draftService },
                { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ baseTextId: 'b1' }) } } }
            ]
        })
        http = TestBed.inject(HttpTestingController)
    })

    afterEach(() => {
        vi.useRealTimers()
        http.verify()
    })

    it('keeps the full base text next to the editor', () => {
        create()

        expect(fixture.nativeElement.querySelector('.base-text-panel .content')?.textContent).toContain('change la vie')
        expect(fixture.nativeElement.querySelector('.instructions-box')?.textContent).toContain('Donnez votre opinion.')
    })

    it('restores the draft text and the cursor where the student stopped', async () => {
        stored = { text: 'Je pense que le télétravail aide.', caret: 9, scrollTop: 0, updatedAt: '2026-12-25T09:00:00.000Z' }
        create()
        await fixture.whenStable()

        expect(textarea().value).toBe(stored.text)
        expect(textarea().selectionStart).toBe(9)
        expect(component.wordCount()).toBe(6)
        expect(component.missingWords()).toBe(0)
    })

    it('autosaves after the student stops typing', () => {
        vi.useFakeTimers()
        create()

        textarea().value = 'Bonjour à tous'
        textarea().dispatchEvent(new Event('input'))
        expect(draftService.save).not.toHaveBeenCalled()

        vi.advanceTimersByTime(800)

        expect(draftService.save).toHaveBeenCalledWith('b1', expect.objectContaining({ text: 'Bonjour à tous' }))
        expect(component.lastSavedAt()).toBe('2026-12-26T10:00:00.000Z')
    })

    it('saves pending text when leaving the page', () => {
        create()

        component.onInput('Texte en cours')
        fixture.destroy()

        expect(draftService.save).toHaveBeenCalledWith('b1', expect.objectContaining({ text: 'Texte en cours' }))
    })

    it('keeps the editor in the page when switching panels on small screens', () => {
        create()
        component.onInput('Texte en cours')

        component.showPanel('base-text')
        fixture.detectChanges()
        component.showPanel('essay')
        fixture.detectChanges()

        expect(textarea().value).toBe('Texte en cours')
    })
})
