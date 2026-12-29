import { ComponentFixture, TestBed } from '@angular/core/testing'
import { EssayError, EssayErrorCategory, EssayTeacherComment } from '../../../../models/essay.model'
import { buildSegments, EssayHighlightedText } from './essay-highlighted-text'

const TEXT = 'Les ecoles doit changer.'

function error(excerpt: string, category = EssayErrorCategory.SPELLING): EssayError {
    const startIndex = TEXT.indexOf(excerpt)
    return { category, excerpt, suggestion: 'x', explanation: 'y', startIndex, endIndex: startIndex < 0 ? -1 : startIndex + excerpt.length }
}

function mark(excerpt: string): EssayTeacherComment {
    const startIndex = TEXT.indexOf(excerpt)
    return { excerpt, startIndex, endIndex: startIndex + excerpt.length, category: null, suggestion: 'doivent', comment: '' }
}

describe('buildSegments', () => {
    it('splits the text around AI errors and teacher marks', () => {
        const segments = buildSegments(TEXT, [error('ecoles')], [mark('doit')])

        expect(segments.map(segment => segment.text).join('')).toBe(TEXT)
        expect(segments.filter(segment => segment.source).map(segment => [segment.text, segment.label, segment.source]))
            .toEqual([['ecoles', '1', 'ai'], ['doit', 'P1', 'teacher']])
    })

    it('skips errors not located in the text (index -1)', () => {
        const segments = buildSegments(TEXT, [error('inexistant')], [])

        expect(segments).toEqual([{ text: TEXT, label: null, category: null, source: null, title: null }])
    })

    it('keeps the first range when two of them overlap', () => {
        const segments = buildSegments(TEXT, [error('ecoles doit', EssayErrorCategory.AGREEMENT), error('doit')], [])

        expect(segments.filter(segment => segment.source).map(segment => segment.text)).toEqual(['ecoles doit'])
    })

    it('returns no segments for an empty text', () => {
        expect(buildSegments('', [error('ecoles')], [])).toEqual([])
    })
})

describe('EssayHighlightedText', () => {
    let fixture: ComponentFixture<EssayHighlightedText>

    it('renders the student text as plain text, never as HTML', () => {
        TestBed.configureTestingModule({ imports: [EssayHighlightedText] })
        fixture = TestBed.createComponent(EssayHighlightedText)
        fixture.componentRef.setInput('text', '<img src=x onerror="alert(1)"> Les ecoles')
        fixture.componentRef.setInput('errors', [{
            category: EssayErrorCategory.SPELLING, excerpt: 'ecoles', suggestion: 'écoles', explanation: '',
            startIndex: 35, endIndex: 41
        }])
        fixture.detectChanges()

        const element: HTMLElement = fixture.nativeElement
        expect(element.querySelector('img')).toBeNull()
        expect(element.textContent).toContain('<img src=x onerror="alert(1)">')
        expect(element.querySelector('mark.category-spelling')?.textContent).toBe('ecoles')
    })
})
