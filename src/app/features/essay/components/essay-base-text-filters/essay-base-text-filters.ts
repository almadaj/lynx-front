import { Component, computed, input, output, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { MatIconModule } from '@angular/material/icon'
import { MatSelectModule } from '@angular/material/select'
import { LanguageDescription } from '../../../../models/curriculum.model'
import {
    EssayBaseTextAuthorFilter,
    EssayBaseTextFilters,
    EssayCategory,
    EssayCategoryDescription,
    EssayRecommendedLevel,
    EssayRecommendedLevelDescription
} from '../../../../models/essay.model'
import { Language } from '../../../../models/language.model'

interface PrivacyFilter {
    value: number | null
    label: string
}

interface SelectOption<T> {
    value: T
    label: string
}

function toOptions<T extends string>(descriptions: Record<T, string>): SelectOption<T>[] {
    return (Object.keys(descriptions) as T[]).map(value => ({ value, label: descriptions[value] }))
}

// Busca, visibilidade, categoria, idioma, nível e autoria, usados nas abas Escrever e Textos de base.
// Só filtra dentro do que o usuário já pode ver: privadas são sempre as dele.
@Component({
    selector: 'app-essay-base-text-filters',
    standalone: true,
    imports: [FormsModule, MatIconModule, MatSelectModule],
    templateUrl: './essay-base-text-filters.html',
    styleUrl: './essay-base-text-filters.scss'
})
export class EssayBaseTextFiltersBar {
    // Aluno não cria textos de base: sem privadas próprias e sem autoria para filtrar
    readonly canAuthor = input(true)
    readonly filtersChange = output<EssayBaseTextFilters>()

    readonly search = signal('')
    readonly privacy = signal<number | null>(null)
    readonly category = signal<EssayCategory | null>(null)
    readonly language = signal<Language | null>(null)
    readonly recommendedLevel = signal<EssayRecommendedLevel | null>(null)
    readonly author = signal<EssayBaseTextAuthorFilter | null>(null)

    private readonly allPrivacyFilters: PrivacyFilter[] = [
        { value: null, label: 'Todas' },
        { value: 0, label: 'Públicas' },
        { value: 1, label: 'Da instituição' },
        { value: 2, label: 'Minhas privadas' }
    ]

    readonly privacyFilters = computed(() =>
        this.canAuthor() ? this.allPrivacyFilters : this.allPrivacyFilters.filter(filter => filter.value !== 2)
    )

    readonly categories = toOptions(EssayCategoryDescription)
    readonly languages = toOptions(LanguageDescription)
    readonly levels = toOptions(EssayRecommendedLevelDescription)
    readonly authors: SelectOption<EssayBaseTextAuthorFilter>[] = [
        { value: 'MINE', label: 'Meus textos' },
        { value: 'OTHERS', label: 'Demais autores' }
    ]

    selectPrivacy(value: number | null): void {
        if (this.privacy() === value) return

        this.privacy.set(value)
        this.emit()
    }

    clearSearch(): void {
        this.search.set('')
        this.emit()
    }

    clearFilters(): void {
        this.search.set('')
        this.privacy.set(null)
        this.category.set(null)
        this.language.set(null)
        this.recommendedLevel.set(null)
        this.author.set(null)
        this.emit()
    }

    emit(): void {
        this.filtersChange.emit({
            search: this.search(),
            privacy: this.privacy(),
            category: this.category(),
            language: this.language(),
            recommendedLevel: this.recommendedLevel(),
            author: this.canAuthor() ? this.author() : null
        })
    }
}
