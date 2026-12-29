import { ComponentFixture, TestBed } from '@angular/core/testing'
import { EssayBaseTextFilters } from '../../../../models/essay.model'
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

    it('emits the visibility when a pill is clicked', () => {
        const pills: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('.privacy-filter'))

        pills[2].click()

        expect(pills.map(pill => pill.textContent?.trim())).toEqual(['Todas', 'Públicas', 'Da instituição', 'Minhas privadas'])
        expect(emitted).toEqual([{ search: '', privacy: 1 }])
    })

    it('hides the private filter when showPrivate is false', () => {
        fixture.componentRef.setInput('showPrivate', false)
        fixture.detectChanges()

        const pills: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('.privacy-filter'))

        expect(pills.map(pill => pill.textContent?.trim())).toEqual(['Todas', 'Públicas', 'Da instituição'])
    })

    it('emits the search together with the selected visibility', () => {
        fixture.componentInstance.selectPrivacy(0)
        fixture.componentInstance.search.set('football')
        fixture.componentInstance.emit()

        expect(emitted.at(-1)).toEqual({ search: 'football', privacy: 0 })
    })
})
