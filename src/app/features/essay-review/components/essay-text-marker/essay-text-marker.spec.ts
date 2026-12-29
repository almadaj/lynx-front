import { ComponentFixture, TestBed } from '@angular/core/testing'
import { EssayErrorCategory, EssayTeacherComment } from '../../../../models/essay.model'
import { EssayTextMarker } from './essay-text-marker'

const text = 'Les supporters sont violent et tres bruyants.'

function mark(excerpt: string, overrides: Partial<EssayTeacherComment> = {}): EssayTeacherComment {
    const startIndex = text.indexOf(excerpt)
    return { excerpt, startIndex, endIndex: startIndex + excerpt.length, category: EssayErrorCategory.SPELLING, suggestion: '', comment: '', ...overrides }
}

describe('EssayTextMarker', () => {
    let fixture: ComponentFixture<EssayTextMarker>
    let component: EssayTextMarker
    let emitted: EssayTeacherComment[][]

    function render(marks: EssayTeacherComment[]): void {
        fixture.componentRef.setInput('text', text)
        fixture.componentRef.setInput('marks', marks)
        fixture.detectChanges()
    }

    // Seleciona `excerpt` no texto renderizado, como o professor faria com o mouse
    function select(excerpt: string): void {
        const container: HTMLElement = fixture.nativeElement.querySelector('.essay-text')
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
        let node = walker.nextNode()

        while (node && !node.textContent?.includes(excerpt)) node = walker.nextNode()
        if (!node) throw new Error(`"${excerpt}" não encontrado`)

        const start = node.textContent!.indexOf(excerpt)
        const range = document.createRange()
        range.setStart(node, start)
        range.setEnd(node, start + excerpt.length)
        window.getSelection()?.removeAllRanges()
        window.getSelection()?.addRange(range)
        component.onSelectionEnd()
        fixture.detectChanges()
    }

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [EssayTextMarker] })
        fixture = TestBed.createComponent(EssayTextMarker)
        component = fixture.componentInstance
        emitted = []
        component.marksChange.subscribe(marks => emitted.push(marks))
    })

    it('keeps the text intact and highlights the marks', () => {
        render([mark('sont violent', { category: EssayErrorCategory.AGREEMENT })])

        const container: HTMLElement = fixture.nativeElement.querySelector('.essay-text')
        expect(container.textContent).toBe(text)
        expect(container.querySelector('mark.category-agreement')?.textContent).toBe('sont violent')
    })

    it('marks a selected word with the exact positions, even after an existing mark', () => {
        render([mark('sont violent')])

        select('tres')
        component.suggestion.set('très')
        component.comment.set('Falta o acento.')
        component.addMark()

        const added = emitted[0].at(-1)
        expect(added).toEqual({
            excerpt: 'tres',
            startIndex: text.indexOf('tres'),
            endIndex: text.indexOf('tres') + 4,
            category: EssayErrorCategory.SPELLING,
            suggestion: 'très',
            comment: 'Falta o acento.'
        })
    })

    it('shows the mark button next to the selection and opens the form in a modal', () => {
        render([])
        const element: HTMLElement = fixture.nativeElement

        expect(element.querySelector('.mark-button')).toBeNull()

        select('tres')
        const button: HTMLButtonElement = element.querySelector('.mark-button')!
        expect(button.textContent).toContain('Marcar erro')
        expect(component.formOpen()).toBe(false)

        button.click()
        fixture.detectChanges()

        expect(component.formOpen()).toBe(true)
        expect(element.querySelector('.mark-form .selected-excerpt')?.textContent).toContain('tres')
        expect(element.querySelector('.mark-button')).toBeNull()
    })

    it('closes the modal and drops the selection when cancelled', () => {
        render([])
        select('tres')
        component.openForm()

        component.cancel()
        fixture.detectChanges()

        expect(component.formOpen()).toBe(false)
        expect(component.pending()).toBeNull()
        expect(fixture.nativeElement.querySelector('.mark-button')).toBeNull()
    })

    it('hides the mark button when the selection is cleared', () => {
        render([])
        select('tres')

        window.getSelection()?.removeAllRanges()
        component.onSelectionEnd()
        fixture.detectChanges()

        expect(fixture.nativeElement.querySelector('.mark-button')).toBeNull()
    })

    it('trims spaces around the selection', () => {
        render([])

        select(' tres ')

        expect(component.pending()?.excerpt).toBe('tres')
    })

    it('refuses a selection that overlaps a mark', () => {
        render([mark('sont violent')])

        select('violent')

        expect(component.pending()).toBeNull()
        expect(fixture.nativeElement.querySelector('.warning')).not.toBeNull()
    })

    it('removes a mark', () => {
        const existing = mark('tres')
        render([existing])

        component.removeMark(existing)

        expect(emitted).toEqual([[]])
    })
})
