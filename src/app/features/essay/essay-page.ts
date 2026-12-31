import { DatePipe } from '@angular/common'
import { Component, computed, inject, signal } from '@angular/core'
import { Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import { forkJoin } from 'rxjs'
import { LanguageDescription } from '../../models/curriculum.model'
import {
    EssayAiStatus,
    EssayBaseTextFilters,
    EssayCorrectionDetailDTO,
    EssayBaseTextResponseDTO,
    EssayBaseTextSummaryDTO,
    EssayCategory,
    EssayCategoryDescription,
    EssayQuotaDTO,
    EssayRecommendedLevel,
    EssayRecommendedLevelDescription,
    EMPTY_ESSAY_BASE_TEXT_FILTERS
} from '../../models/essay.model'
import { Language } from '../../models/language.model'
import { AuthService } from '../../services/api-services/auth.service'
import { EssayService } from '../../services/api-services/essay.service'
import { CommonModal } from '../../shared/common-modal/common-modal'
import { Role } from '../../shared/enum/role.enum'
import { EssayBaseTextFiltersBar } from './components/essay-base-text-filters/essay-base-text-filters'
import { EssayDraftService } from './essay-draft.service'

@Component({
    selector: 'app-essay-page',
    standalone: true,
    imports: [DatePipe, MatIconModule, CommonModal, EssayBaseTextFiltersBar],
    templateUrl: './essay-page.html',
    styleUrl: './essay-page.scss'
})
export class EssayPage {
    private readonly essayService = inject(EssayService)
    private readonly draftService = inject(EssayDraftService)
    private readonly router = inject(Router)
    private readonly authService = inject(AuthService)

    readonly quota = signal<EssayQuotaDTO | null>(null)
    readonly baseTexts = signal<EssayBaseTextSummaryDTO[]>([])
    readonly selectedBaseTextId = signal<string | null>(null)
    readonly loading = signal(false)
    readonly error = signal<string | null>(null)
    readonly filters = signal<EssayBaseTextFilters>(EMPTY_ESSAY_BASE_TEXT_FILTERS)
    readonly aiStatus = EssayAiStatus

    // Privado é privado ao autor: só professor+ cria textos de base, então só ele tem privadas
    readonly canAuthorBaseTexts = computed(() => this.authService.hasPermission(Role.TEACHER))

    readonly hasActiveFilters = computed(() => {
        const { search, ...selects } = this.filters()
        return !!search.trim() || Object.values(selects).some(value => value !== null)
    })

    // Modal com o texto de base completo, buscado só ao abrir
    readonly selectedBaseText = signal<EssayBaseTextResponseDTO | null>(null)
    readonly detailLoading = signal(false)
    // Tentativas anteriores do aluno para o texto aberto no modal
    readonly attempts = signal<EssayCorrectionDetailDTO[]>([])
    readonly detailError = signal<string | null>(null)

    readonly remainingEssays = computed(() => {
        const quota = this.quota()
        return quota ? Math.max(quota.limit - quota.used, 0) : 0
    })

    readonly quotaUsagePercent = computed(() => {
        const quota = this.quota()
        if (!quota || quota.limit === 0) return 100
        return Math.min((quota.used / quota.limit) * 100, 100)
    })

    readonly quotaExhausted = computed(() => this.quota() !== null && this.remainingEssays() === 0)

    // Lido uma vez ao carregar a lista, para não acessar o armazenamento a cada renderização
    readonly draftIds = signal<ReadonlySet<string>>(new Set())

    readonly selectedHasDraft = computed(() => {
        const id = this.selectedBaseTextId()
        return !!id && this.draftIds().has(id)
    })

    constructor() {
        this.fetchData()
    }

    fetchData(): void {
        this.loading.set(true)
        this.error.set(null)

        forkJoin({
            quota: this.essayService.getQuota(),
            baseTexts: this.essayService.findBaseTexts(this.filters())
        }).subscribe({
            next: ({ quota, baseTexts }) => {
                this.quota.set(quota)
                this.applyBaseTexts(baseTexts)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar redações:', err)
                this.error.set('Não foi possível carregar os textos de base.')
                this.loading.set(false)
            }
        })
    }

    onFiltersChange(filters: EssayBaseTextFilters): void {
        this.filters.set(filters)
        this.loading.set(true)
        this.error.set(null)

        this.essayService.findBaseTexts(filters).subscribe({
            next: baseTexts => {
                this.applyBaseTexts(baseTexts)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao buscar textos de base:', err)
                this.error.set('Não foi possível carregar os textos de base.')
                this.loading.set(false)
            }
        })
    }

    private applyBaseTexts(baseTexts: EssayBaseTextSummaryDTO[]): void {
        this.baseTexts.set(baseTexts)
        this.draftIds.set(new Set(baseTexts.filter(item => this.draftService.has(item.id)).map(item => item.id)))
    }

    // Sem cota o modal continua abrindo para consulta (texto e tentativas); só a escrita fica bloqueada
    selectBaseText(baseTextId: string): void {
        this.selectedBaseTextId.set(baseTextId)
        this.selectedBaseText.set(null)
        this.detailError.set(null)
        this.detailLoading.set(true)
        this.attempts.set([])

        // Sem tentativas a lista só não aparece; uma falha aqui não impede abrir o texto
        this.essayService.findAttempts(baseTextId).subscribe({
            next: attempts => {
                if (this.selectedBaseTextId() === baseTextId) this.attempts.set([...attempts].reverse())
            },
            error: err => console.error('Erro ao carregar tentativas:', err)
        })

        this.essayService.findBaseTextById(baseTextId).subscribe({
            next: baseText => {
                this.selectedBaseText.set(baseText)
                this.detailLoading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar texto de base:', err)
                this.detailError.set('Não foi possível carregar o texto de base.')
                this.detailLoading.set(false)
            }
        })
    }

    closeBaseText(): void {
        this.selectedBaseTextId.set(null)
        this.selectedBaseText.set(null)
        this.attempts.set([])
    }

    openAttempt(correctionId: string): void {
        this.router.navigate(['/academy/essay/correction', correctionId])
    }

    startWriting(): void {
        const id = this.selectedBaseTextId()
        if (!id || !this.selectedBaseText() || this.quotaExhausted()) return

        this.router.navigate(['/academy/essay/write', id])
    }

    getLanguageLabel(language: Language): string {
        return LanguageDescription[language] ?? language
    }

    getCategoryLabel(category: EssayCategory): string {
        return EssayCategoryDescription[category] ?? category
    }

    getLevelLabel(level: EssayRecommendedLevel): string {
        return `Nível ${EssayRecommendedLevelDescription[level] ?? level}`
    }
}
