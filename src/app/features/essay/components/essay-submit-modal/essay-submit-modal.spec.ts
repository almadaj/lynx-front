import { ComponentFixture, TestBed } from '@angular/core/testing'
import { CertificationProfileSummaryDTO } from '../../../../models/essay.model'
import { Language, LanguageLevel } from '../../../../models/language.model'
import { EssaySubmitModal, EssaySubmitOptions } from './essay-submit-modal'

const profiles: CertificationProfileSummaryDTO[] = [
    { code: 'DELF_B2', label: 'DELF B2', language: Language.FRENCH, targetLevel: LanguageLevel.B2, maxScore: 25 },
    { code: 'DALF_C1', label: 'DALF C1', language: Language.FRENCH, targetLevel: LanguageLevel.C1, maxScore: 25 }
]

describe('EssaySubmitModal', () => {
    let fixture: ComponentFixture<EssaySubmitModal>
    let component: EssaySubmitModal
    let submitted: EssaySubmitOptions | null

    function setInputs(overrides: Record<string, unknown> = {}): void {
        const inputs = { isOpen: true, profiles, essayLanguage: Language.FRENCH, wordCount: 200, minWordCount: 160, remainingEssays: 3, ...overrides }
        Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value))
        fixture.detectChanges()
    }

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [EssaySubmitModal] })
        fixture = TestBed.createComponent(EssaySubmitModal)
        component = fixture.componentInstance
        submitted = null
        component.submitted.subscribe(options => submitted = options)
    })

    it('defaults to the first profile, the essay language and no teacher review', () => {
        setInputs()

        component.submit()

        expect(submitted).toEqual({ profileCode: 'DELF_B2', feedbackLanguage: Language.FRENCH, requestTeacherReview: false })
    })

    it('sends the teacher review request and the chosen profile', () => {
        setInputs()

        component.profileCode.set('DALF_C1')
        component.feedbackLanguage.set(Language.PORTUGUESE)
        component.requestTeacherReview.set(true)
        component.submit()

        expect(submitted).toEqual({ profileCode: 'DALF_C1', feedbackLanguage: Language.PORTUGUESE, requestTeacherReview: true })
    })

    it('blocks the submit without quota or without a profile for the language', () => {
        setInputs({ remainingEssays: 0 })
        expect(component.canSubmit()).toBe(false)

        setInputs({ remainingEssays: 3, profiles: [] })
        expect(component.canSubmit()).toBe(false)
        expect(document.querySelector('.field .warning')?.textContent).toContain('Ainda não há certificação')
    })

    it('blocks the submit while the essay is below the minimum word count', () => {
        setInputs({ wordCount: 159 })

        expect(component.belowMinimum()).toBe(true)
        expect(component.canSubmit()).toBe(false)

        component.submit()
        expect(submitted).toBeNull()

        setInputs({ wordCount: 160 })
        expect(component.canSubmit()).toBe(true)
    })
})
