import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router'
import { environment } from '../../../environments/environment'
import {
    CertificationProfileSummaryDTO,
    EssayBaseTextResponseDTO,
    EssayCategory,
    EssayDraft,
    EssayRecommendedLevel
} from '../../../models/essay.model'
import { Language, LanguageLevel } from '../../../models/language.model'
import { EssayDraftService } from '../essay-draft.service'
import { EssayWrite } from './essay-write'

const essayUrl = `${environment.apiUrl}/api/essay`
const apiUrl = `${essayUrl}/base-text/b1`

const baseText: EssayBaseTextResponseDTO = {
    id: 'b1', title: 'Le télétravail', category: EssayCategory.DAILY_LIFE, language: Language.FRENCH,
    recommendedLevel: EssayRecommendedLevel.B1_B2, minWordCount: 5, privacy: 1, authorId: 't-1',
    authorName: 'Prof', companyId: 'c-1', createdAt: '2026-12-01',
    content: 'Le télétravail change la vie des salariés.', instructions: 'Donnez votre opinion.'
}

const profiles: CertificationProfileSummaryDTO[] = [
    { code: 'DALF_C1', label: 'DALF C1', language: Language.FRENCH, targetLevel: LanguageLevel.C1, maxScore: 25 },
    { code: 'DELF_B2', label: 'DELF B2', language: Language.FRENCH, targetLevel: LanguageLevel.B2, maxScore: 25 },
    { code: 'GOETHE_B1', label: 'Goethe B1', language: Language.GERMAN, targetLevel: LanguageLevel.B1, maxScore: 100 }
]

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
        http.expectOne(`${essayUrl}/quota`).flush({ used: 2, limit: 10, resetsAt: '2027-01-01T00:00:00.000Z' })
        http.expectOne(`${essayUrl}/profiles`).flush(profiles)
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

    it('counts words like the backend, ignoring loose punctuation', () => {
        create()
        component.onInput('Je pense « vraiment » — oui !')

        expect(component.wordCount()).toBe(4)
        expect(component.missingWords()).toBe(1)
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

    it('offers only profiles of the essay language, with the recommended level first', () => {
        create()

        expect(component.availableProfiles().map(profile => profile.code)).toEqual(['DELF_B2', 'DALF_C1'])
        expect(component.remainingEssays()).toBe(8)
    })

    it('sends the essay with the chosen options and clears the draft', () => {
        create()
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true)
        component.onInput('Mon texte final')

        component.submitEssay({ profileCode: 'DELF_B2', feedbackLanguage: Language.PORTUGUESE, requestTeacherReview: true })

        const request = http.expectOne(`${essayUrl}/correct`)
        expect(request.request.body).toEqual({
            baseTextId: 'b1',
            text: 'Mon texte final',
            profileCode: 'DELF_B2',
            feedbackLanguage: Language.PORTUGUESE,
            requestTeacherReview: true
        })
        request.flush({ id: 'c-1', aiStatus: 'PENDING', score: null, maxScore: 25 })

        expect(draftService.clear).toHaveBeenCalledWith('b1')
        // A IA corrige em segundo plano: o aluno vai direto para a tentativa, sem esperar a nota
        expect(navigate).toHaveBeenCalledWith(['/academy/essay/correction', 'c-1'])
    })

    it('keeps the draft when sending fails', () => {
        create()
        component.onInput('Mon texte final')

        component.submitEssay({ profileCode: 'DELF_B2', feedbackLanguage: Language.FRENCH, requestTeacherReview: false })
        http.expectOne(`${essayUrl}/correct`).flush(null, { status: 500, statusText: 'Server Error' })

        expect(draftService.clear).not.toHaveBeenCalled()
        expect(component.sending()).toBe(false)
    })
})
