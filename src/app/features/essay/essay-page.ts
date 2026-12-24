import { DatePipe } from '@angular/common'
import { Component, computed, inject, signal } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { forkJoin } from 'rxjs'
import { LanguageDescription } from '../../models/curriculum.model'
import {
    EssayBaseTextSummaryDTO,
    EssayCategory,
    EssayCategoryDescription,
    EssayQuotaDTO,
    EssayRecommendedLevel,
    EssayRecommendedLevelDescription
} from '../../models/essay.model'
import { Language } from '../../models/language.model'
import { EssayService } from '../../services/api-services/essay.service'

@Component({
    selector: 'app-essay-page',
    standalone: true,
    imports: [DatePipe, MatIconModule],
    templateUrl: './essay-page.html',
    styleUrl: './essay-page.scss'
})
export class EssayPage {
    private readonly essayService = inject(EssayService)

    readonly quota = signal<EssayQuotaDTO | null>(null)
    readonly baseTexts = signal<EssayBaseTextSummaryDTO[]>([])
    readonly selectedBaseTextId = signal<string | null>(null)
    readonly loading = signal(false)
    readonly error = signal<string | null>(null)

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

    constructor() {
        this.fetchData()
    }

    fetchData(): void {
        this.loading.set(true)
        this.error.set(null)

        forkJoin({
            quota: this.essayService.getQuota(),
            baseTexts: this.essayService.findBaseTexts()
        }).subscribe({
            next: ({ quota, baseTexts }) => {
                this.quota.set(quota)
                this.baseTexts.set(baseTexts)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar redações:', err)
                this.error.set('Não foi possível carregar os textos de base.')
                this.loading.set(false)
            }
        })
    }

    selectBaseText(baseTextId: string): void {
        if (this.quotaExhausted()) return
        this.selectedBaseTextId.set(baseTextId)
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
