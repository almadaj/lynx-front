import { ComponentFixture, TestBed } from '@angular/core/testing'
import {
    EMPTY_ESSAY_BASE_TEXT_FILTERS,
    EssayBaseTextFilters,
    EssayCategory,
    EssayRecommendedLevel
} from '../../../../models/essay.model'
import { Language } from '../../../../models/language.model'
import { EssayBaseTextFiltersBar } from './essay-base-text-filters'

describe('EssayBaseTextFiltersBar', () => {
    let fixture: ComponentFixture<EssayBaseTextFiltersBar>
    let emitted: EssayBaseTextFilters[]

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [EssayBaseTextFiltersBar] })
        fixture = TestBed.createComponent(EssayBaseTextFiltersBar)
        emitted = []
        fixture.componentInstance.filtersChange.subscribe(filters => emitted.push(filters))
        fixture.detectChanges()
    })

    function selectLabels(): string[] {
        return Array.from(fixture.nativeElement.querySelectorAll('mat-select'))
            .map(select => (select as HTMLElement).getAttribute('aria-label') ?? '')
    }

    it('emits the visibility when a pill is clicked', () => {
        const pills: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('.privacy-filter'))

        pills[2].click()

        expect(pills.map(pill => pill.textContent?.trim())).toEqual(['Todas', 'Públicas', 'Da instituição', 'Minhas privadas'])
        expect(emitted).toEqual([{ ...EMPTY_ESSAY_BASE_TEXT_FILTERS, privacy: 1 }])
    })

    it('hides the private and author filters when the user cannot author base texts', () => {
        fixture.componentRef.setInput('canAuthor', false)
        fixture.detectChanges()

        const pills: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('.privacy-filter'))

        expect(pills.map(pill => pill.textContent?.trim())).toEqual(['Todas', 'Públicas', 'Da instituição'])
        expect(selectLabels()).toEqual(['Categoria', 'Nível recomendado', 'Idioma'])
    })

    it('shows the author filter for teachers', () => {
        expect(selectLabels()).toEqual(['Categoria', 'Nível recomendado', 'Idioma', 'Autoria'])
    })

    it('emits the search together with the selected filters', () => {
        const component = fixture.componentInstance

        component.selectPrivacy(0)
        component.search.set('football')
        component.category.set(EssayCategory.SPORTS)
        component.language.set(Language.ENGLISH)
        component.recommendedLevel.set(EssayRecommendedLevel.A1_A2)
        component.author.set('OTHERS')
        component.emit()

        expect(emitted.at(-1)).toEqual({
            search: 'football',
            privacy: 0,
            category: EssayCategory.SPORTS,
            language: Language.ENGLISH,
            recommendedLevel: EssayRecommendedLevel.A1_A2,
            author: 'OTHERS'
        })
    })

    it('never sends the author filter when the user cannot author base texts', () => {
        fixture.componentRef.setInput('canAuthor', false)
        fixture.componentInstance.author.set('MINE')

        fixture.componentInstance.emit()

        expect(emitted.at(-1)?.author).toBeNull()
    })

    it('clears every filter and the search', () => {
        const component = fixture.componentInstance
        component.search.set('football')
        component.category.set(EssayCategory.SPORTS)
        component.selectPrivacy(1)

        fixture.nativeElement.querySelector('.clear-filters').click()

        expect(emitted.at(-1)).toEqual(EMPTY_ESSAY_BASE_TEXT_FILTERS)
        expect(component.privacy()).toBeNull()
    })
})
