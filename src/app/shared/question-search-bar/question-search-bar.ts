import { Component, output, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { MatIconModule } from '@angular/material/icon'
import { MatSelectModule } from '@angular/material/select'

export interface QuestionSearchFilters {
    search: string
    difficulty: string
    questionType: string
    language: string
    privacy: string
    author: string
}

export const EMPTY_QUESTION_FILTERS: QuestionSearchFilters = {
    search: '',
    difficulty: '',
    questionType: '',
    language: '',
    privacy: '',
    author: ''
}

/**
 * Busca e filtros do banco de questões, com o mesmo visual da página do banco.
 * Emite os filtros ao buscar, ao trocar um filtro e ao limpar.
 */
@Component({
    selector: 'app-question-search-bar',
    imports: [FormsModule, MatIconModule, MatSelectModule],
    templateUrl: './question-search-bar.html',
    styleUrl: './question-search-bar.scss'
})
export class QuestionSearchBar {
    readonly filtersChange = output<QuestionSearchFilters>()

    readonly search = signal('')
    readonly difficulty = signal('')
    readonly questionType = signal('')
    readonly language = signal('')
    readonly privacy = signal('')
    readonly author = signal('')

    readonly difficulties = [
        { value: 'VERY_EASY', label: 'Muito fácil' },
        { value: 'EASY', label: 'Fácil' },
        { value: 'MEDIUM', label: 'Médio' },
        { value: 'HARD', label: 'Difícil' },
        { value: 'VERY_HARD', label: 'Muito difícil' }
    ]

    readonly questionTypes = [
        { value: 'MULTIPLE_CHOICE', label: 'Múltipla escolha' },
        { value: 'ESSAY_QUESTION', label: 'Discursiva' }
    ]

    readonly languages = [
        { value: 'ENGLISH', label: 'Inglês' },
        { value: 'SPANISH', label: 'Espanhol' },
        { value: 'FRENCH', label: 'Francês' },
        { value: 'GERMAN', label: 'Alemão' },
        { value: 'ITALIAN', label: 'Italiano' },
        { value: 'PORTUGUESE', label: 'Português' },
        { value: 'DUTCH', label: 'Holandês' },
        { value: 'ARABIC', label: 'Árabe' }
    ]

    readonly privacies = [
        { value: '0', label: 'Públicas' },
        { value: '1', label: 'Institucionais' },
        { value: '2', label: 'Privadas por mim' }
    ]

    readonly authors = [
        { value: 'MINE', label: 'Minhas questões' },
        { value: 'OTHERS', label: 'Demais autores' }
    ]

    apply(): void {
        this.filtersChange.emit({
            search: this.search(),
            difficulty: this.difficulty(),
            questionType: this.questionType(),
            language: this.language(),
            privacy: this.privacy(),
            author: this.author()
        })
    }

    clearSearch(): void {
        this.search.set('')
        this.apply()
    }

    clearFilters(): void {
        this.search.set('')
        this.difficulty.set('')
        this.questionType.set('')
        this.language.set('')
        this.privacy.set('')
        this.author.set('')
        this.apply()
    }
}
