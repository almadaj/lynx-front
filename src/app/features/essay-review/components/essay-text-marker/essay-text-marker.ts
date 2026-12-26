import { DOCUMENT } from '@angular/common'
import { Component, computed, ElementRef, inject, input, output, signal, viewChild } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { MatIconModule } from '@angular/material/icon'
import {
    EssayErrorCategory,
    EssayErrorCategoryDescription,
    EssayTeacherComment
} from '../../../../models/essay.model'

interface TextSegment {
    text: string
    markIndex: number | null
}

interface PendingSelection {
    excerpt: string
    startIndex: number
    endIndex: number
}

// Redação do aluno com as marcações do professor. Selecionar um trecho abre o formulário para indicar o erro.
// O texto é renderizado em segmentos com @for, sem innerHTML, para não interpretar o texto do aluno.
@Component({
    selector: 'app-essay-text-marker',
    standalone: true,
    imports: [FormsModule, MatIconModule],
    templateUrl: './essay-text-marker.html',
    styleUrl: './essay-text-marker.scss'
})
export class EssayTextMarker {
    private readonly document = inject(DOCUMENT)
    private readonly textContainer = viewChild<ElementRef<HTMLElement>>('textContainer')

    readonly text = input.required<string>()
    readonly marks = input.required<EssayTeacherComment[]>()
    readonly marksChange = output<EssayTeacherComment[]>()

    readonly pending = signal<PendingSelection | null>(null)
    readonly overlapWarning = signal(false)
    readonly category = signal<EssayErrorCategory | null>(EssayErrorCategory.SPELLING)
    readonly suggestion = signal('')
    readonly comment = signal('')

    readonly categoryLabels = EssayErrorCategoryDescription
    readonly categories: { value: EssayErrorCategory | null, label: string }[] = [
        ...Object.values(EssayErrorCategory).map(value => ({ value, label: EssayErrorCategoryDescription[value] })),
        { value: null, label: 'Sem categoria' }
    ]

    // Marcações em ordem de posição, com o índice usado na lista numerada
    readonly sortedMarks = computed(() =>
        [...this.marks()].sort((a, b) => a.startIndex - b.startIndex)
    )

    readonly segments = computed<TextSegment[]>(() => {
        const text = this.text()
        const segments: TextSegment[] = []
        let cursor = 0

        this.sortedMarks().forEach((mark, markIndex) => {
            if (mark.startIndex < cursor) return
            if (mark.startIndex > cursor) segments.push({ text: text.slice(cursor, mark.startIndex), markIndex: null })
            segments.push({ text: text.slice(mark.startIndex, mark.endIndex), markIndex })
            cursor = mark.endIndex
        })

        if (cursor < text.length) segments.push({ text: text.slice(cursor), markIndex: null })
        return segments
    })

    readonly canAdd = computed(() => !!this.suggestion().trim() || !!this.comment().trim())

    onSelectionEnd(): void {
        const container = this.textContainer()?.nativeElement
        const selection = this.document.defaultView?.getSelection()
        if (!container || !selection || selection.isCollapsed || !selection.rangeCount) return

        const range = selection.getRangeAt(0)
        if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) return

        let startIndex = this.offsetWithin(container, range.startContainer, range.startOffset)
        let endIndex = this.offsetWithin(container, range.endContainer, range.endOffset)
        const text = this.text()

        // Ignora espaços nas pontas da seleção, comuns ao dar duplo clique numa palavra
        while (startIndex < endIndex && /\s/.test(text[startIndex])) startIndex++
        while (endIndex > startIndex && /\s/.test(text[endIndex - 1])) endIndex--
        if (startIndex === endIndex) return

        const overlaps = this.marks().some(mark => startIndex < mark.endIndex && endIndex > mark.startIndex)
        this.overlapWarning.set(overlaps)
        if (overlaps) return

        this.pending.set({ excerpt: text.slice(startIndex, endIndex), startIndex, endIndex })
        this.suggestion.set(text.slice(startIndex, endIndex))
        this.comment.set('')
    }

    // Posição no texto original: o conteúdo do container é o texto sem alterações, mesmo com os destaques
    private offsetWithin(container: HTMLElement, node: Node, offset: number): number {
        const range = this.document.createRange()
        range.selectNodeContents(container)
        range.setEnd(node, offset)
        return range.toString().length
    }

    addMark(): void {
        const pending = this.pending()
        if (!pending || !this.canAdd()) return

        const suggestion = this.suggestion().trim()
        this.marksChange.emit([
            ...this.marks(),
            {
                ...pending,
                category: this.category(),
                suggestion: suggestion === pending.excerpt ? '' : suggestion,
                comment: this.comment().trim()
            }
        ])
        this.cancel()
    }

    removeMark(mark: EssayTeacherComment): void {
        this.marksChange.emit(this.marks().filter(item => item !== mark))
    }

    cancel(): void {
        this.pending.set(null)
        this.document.defaultView?.getSelection()?.removeAllRanges()
    }

    markTitle(mark: EssayTeacherComment): string {
        return [mark.suggestion && `→ ${mark.suggestion}`, mark.comment].filter(Boolean).join(' · ')
    }
}
