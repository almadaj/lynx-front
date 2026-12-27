import { Component, computed, input, output, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { MatIconModule } from '@angular/material/icon'
import { EssayBaseTextFilters } from '../../../../models/essay.model'

interface PrivacyFilter {
    value: number | null
    label: string
}

// Busca por título e filtro por visibilidade, usados nas abas Escrever e Textos de base.
// Só filtra dentro do que o usuário já pode ver: privadas são sempre as dele.
@Component({
    selector: 'app-essay-base-text-filters',
    standalone: true,
    imports: [FormsModule, MatIconModule],
    templateUrl: './essay-base-text-filters.html',
    styleUrl: './essay-base-text-filters.scss'
})
export class EssayBaseTextFiltersBar {
    // Aluno não cria textos de base, então não tem privadas próprias para filtrar
    readonly showPrivate = input(true)
    readonly filtersChange = output<EssayBaseTextFilters>()

    readonly search = signal('')
    readonly privacy = signal<number | null>(null)

    private readonly allPrivacyFilters: PrivacyFilter[] = [
        { value: null, label: 'Todas' },
        { value: 0, label: 'Públicas' },
        { value: 1, label: 'Da instituição' },
        { value: 2, label: 'Minhas privadas' }
    ]

    readonly privacyFilters = computed(() =>
        this.showPrivate() ? this.allPrivacyFilters : this.allPrivacyFilters.filter(filter => filter.value !== 2)
    )

    selectPrivacy(value: number | null): void {
        if (this.privacy() === value) return

        this.privacy.set(value)
        this.emit()
    }

    clearSearch(): void {
        this.search.set('')
        this.emit()
    }

    emit(): void {
        this.filtersChange.emit({ search: this.search(), privacy: this.privacy() })
    }
}
