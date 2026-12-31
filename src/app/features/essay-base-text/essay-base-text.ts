import { Component, inject, signal } from '@angular/core'
import { Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import { LanguageDescription } from '../../models/curriculum.model'
import {
    EssayBaseTextFilters,
    EssayBaseTextSummaryDTO,
    EssayCategoryDescription,
    EssayRecommendedLevelDescription,
    EMPTY_ESSAY_BASE_TEXT_FILTERS
} from '../../models/essay.model'
import { AuthService } from '../../services/api-services/auth.service'
import { EssayService } from '../../services/api-services/essay.service'
import { CommonModal } from '../../shared/common-modal/common-modal'
import { ToastService } from '../../shared/toaster/toast.service'
import { EssayBaseTextFiltersBar } from '../essay/components/essay-base-text-filters/essay-base-text-filters'
import { ESSAY_PRIVACY_OPTIONS } from './essay-privacy'

@Component({
    selector: 'app-essay-base-text',
    standalone: true,
    imports: [MatIconModule, CommonModal, EssayBaseTextFiltersBar],
    templateUrl: './essay-base-text.html',
    styleUrl: './essay-base-text.scss'
})
export class EssayBaseText {
    private readonly essayService = inject(EssayService)
    private readonly toastService = inject(ToastService)
    private readonly router = inject(Router)
    private readonly authService = inject(AuthService)

    readonly baseTexts = signal<EssayBaseTextSummaryDTO[]>([])
    readonly loading = signal(false)
    readonly error = signal<string | null>(null)
    readonly pendingDeleteId = signal<string | null>(null)
    readonly filters = signal<EssayBaseTextFilters>(EMPTY_ESSAY_BASE_TEXT_FILTERS)

    readonly categoryLabels = EssayCategoryDescription
    readonly languageLabels = LanguageDescription
    readonly levelLabels = EssayRecommendedLevelDescription

    constructor() {
        this.fetchBaseTexts()
    }

    fetchBaseTexts(): void {
        this.loading.set(true)
        this.error.set(null)

        this.essayService.findBaseTexts(this.filters()).subscribe({
            next: baseTexts => {
                this.baseTexts.set(baseTexts)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar textos de base:', err)
                this.error.set('Não foi possível carregar os textos de base.')
                this.loading.set(false)
            }
        })
    }

    onFiltersChange(filters: EssayBaseTextFilters): void {
        this.filters.set(filters)
        this.fetchBaseTexts()
    }

    // Só o autor edita e exclui; o backend aplica a mesma regra
    isAuthor(baseText: EssayBaseTextSummaryDTO): boolean {
        return baseText.authorId === this.authService.user()?.id
    }

    getPrivacy(privacy: number): { label: string, icon: string } {
        return ESSAY_PRIVACY_OPTIONS.find(option => option.value === privacy) ?? ESSAY_PRIVACY_OPTIONS[0]
    }

    createBaseText(): void {
        this.router.navigate(['/academy/essay/base-text/new'])
    }

    editBaseText(id: string): void {
        this.router.navigate(['/academy/essay/base-text', id, 'edit'])
    }

    openDeleteModal(id: string): void {
        this.pendingDeleteId.set(id)
    }

    closeDeleteModal(): void {
        this.pendingDeleteId.set(null)
    }

    confirmDelete(): void {
        const id = this.pendingDeleteId()
        if (!id) return

        this.essayService.deleteBaseText(id).subscribe({
            next: () => {
                this.baseTexts.update(current => current.filter(baseText => baseText.id !== id))
                this.toastService.success('Texto de base excluído com sucesso!')
                this.closeDeleteModal()
            },
            error: err => {
                console.error('Erro ao excluir texto de base:', err)
                this.toastService.error('Não foi possível excluir o texto de base.')
            }
        })
    }
}
