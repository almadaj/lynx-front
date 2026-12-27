import { DatePipe } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { Component, computed, inject, signal } from '@angular/core'
import { ActivatedRoute, Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import {
    EssayCorrectionDetailDTO,
    EssayCriterionScore,
    EssayErrorCategoryDescription,
    EssayReviewStatus
} from '../../../models/essay.model'
import { EssayService } from '../../../services/api-services/essay.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { EssayHighlightedText } from '../components/essay-highlighted-text/essay-highlighted-text'

// Resultado de uma tentativa, só leitura: nota, critérios, erros da IA e revisão do professor
@Component({
    selector: 'app-essay-correction-result',
    standalone: true,
    imports: [DatePipe, MatIconModule, EssayHighlightedText],
    templateUrl: './essay-correction-result.html',
    styleUrl: './essay-correction-result.scss'
})
export class EssayCorrectionResult {
    private readonly route = inject(ActivatedRoute)
    private readonly router = inject(Router)
    private readonly essayService = inject(EssayService)
    private readonly toastService = inject(ToastService)

    private readonly correctionId = this.route.snapshot.paramMap.get('id') ?? ''

    readonly correction = signal<EssayCorrectionDetailDTO | null>(null)
    readonly loading = signal(true)
    readonly requesting = signal(false)
    readonly error = signal<string | null>(null)

    readonly errorLabels = EssayErrorCategoryDescription

    readonly review = computed(() => this.correction()?.teacherReview ?? null)

    readonly canRequestReview = computed(() => this.correction()?.reviewStatus === EssayReviewStatus.NOT_REQUESTED)
    readonly reviewRequested = computed(() => this.correction()?.reviewStatus === EssayReviewStatus.REQUESTED)

    readonly belowMinimum = computed(() => {
        const correction = this.correction()
        return !!correction && correction.wordCount < correction.minWordCount
    })

    // Critérios exibidos: os revisados pelo professor, se houver, com a nota da IA ao lado
    readonly criteria = computed(() => this.review()?.criteria ?? this.correction()?.criteria ?? [])

    readonly unlocatedErrors = computed(() =>
        (this.correction()?.errors ?? []).filter(error => (error.startIndex ?? -1) < 0).length
    )

    constructor() {
        this.fetchCorrection()
    }

    fetchCorrection(): void {
        this.loading.set(true)
        this.error.set(null)

        this.essayService.findCorrectionById(this.correctionId).subscribe({
            next: correction => {
                this.correction.set(correction)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar correção:', err)
                this.error.set('Não foi possível carregar a correção.')
                this.loading.set(false)
            }
        })
    }

    aiScoreFor(criterion: EssayCriterionScore): number | null {
        if (!this.review()) return null
        return this.correction()?.criteria.find(item => item.code === criterion.code)?.score ?? null
    }

    requestReview(): void {
        if (this.requesting() || !this.canRequestReview()) return

        this.requesting.set(true)

        this.essayService.requestReview(this.correctionId).subscribe({
            next: correction => {
                this.correction.set(correction)
                this.requesting.set(false)
                this.toastService.success('Pedido enviado! Um professor vai corrigir sua redação.')
            },
            error: (err: HttpErrorResponse) => {
                console.error('Erro ao pedir correção:', err)
                this.toastService.error(err.error?.error ?? 'Não foi possível pedir a correção. Tente novamente.')
                this.requesting.set(false)
            }
        })
    }

    goBack(): void {
        this.router.navigate(['/academy/essay'])
    }
}
