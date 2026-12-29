import { Component, computed, input } from '@angular/core'
import { EssayError, EssayErrorCategoryDescription, EssayTeacherComment } from '../../../../models/essay.model'

export interface HighlightSegment {
    text: string
    // Rótulo exibido ao lado do trecho: número do erro da IA ou "P" + número da marcação do professor
    label: string | null
    category: string | null
    source: 'ai' | 'teacher' | null
    title: string | null
}

interface Range {
    start: number
    end: number
    label: string
    category: string | null
    source: 'ai' | 'teacher'
    title: string
}

// Redação do aluno com os erros da IA e as marcações do professor destacados, só leitura.
// O texto é montado em segmentos com @for, sem innerHTML, para não interpretar o texto do aluno.
@Component({
    selector: 'app-essay-highlighted-text',
    standalone: true,
    templateUrl: './essay-highlighted-text.html',
    styleUrl: './essay-highlighted-text.scss'
})
export class EssayHighlightedText {
    readonly text = input.required<string>()
    readonly errors = input<EssayError[]>([])
    readonly comments = input<EssayTeacherComment[]>([])

    readonly segments = computed<HighlightSegment[]>(() => buildSegments(this.text(), this.errors(), this.comments()))
}

export function buildSegments(text: string, errors: EssayError[], comments: EssayTeacherComment[]): HighlightSegment[] {
    if (!text) return []

    const ranges: Range[] = []

    errors.forEach((error, index) => {
        const start = error.startIndex ?? -1
        const end = error.endIndex ?? -1
        if (start < 0 || end <= start || end > text.length) return
        ranges.push({
            start, end,
            label: String(index + 1),
            category: error.category.toLowerCase(),
            source: 'ai',
            title: `${EssayErrorCategoryDescription[error.category]}: ${error.suggestion}`
        })
    })

    comments.forEach((comment, index) => {
        if (comment.startIndex < 0 || comment.endIndex <= comment.startIndex || comment.endIndex > text.length) return
        ranges.push({
            start: comment.startIndex,
            end: comment.endIndex,
            label: `P${index + 1}`,
            category: comment.category ? comment.category.toLowerCase() : null,
            source: 'teacher',
            title: [comment.suggestion, comment.comment].filter(Boolean).join(' · ') || 'Marcação do professor'
        })
    })

    // Trechos sobrepostos: fica o primeiro; os outros aparecem só na lista
    ranges.sort((a, b) => a.start - b.start || (a.source === 'teacher' ? -1 : 1))

    const segments: HighlightSegment[] = []
    let cursor = 0

    for (const range of ranges) {
        if (range.start < cursor) continue
        if (range.start > cursor) {
            segments.push({ text: text.slice(cursor, range.start), label: null, category: null, source: null, title: null })
        }
        segments.push({
            text: text.slice(range.start, range.end),
            label: range.label,
            category: range.category,
            source: range.source,
            title: range.title
        })
        cursor = range.end
    }

    if (cursor < text.length) {
        segments.push({ text: text.slice(cursor), label: null, category: null, source: null, title: null })
    }

    return segments
}
