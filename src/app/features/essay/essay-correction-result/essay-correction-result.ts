import { DatePipe } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { Component, computed, inject, signal } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { ActivatedRoute, Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import { filter, Observable } from 'rxjs'
import {
    EssayAiStatus,
    EssayCorrectionDetailDTO,
    EssayCriterionScore,
    EssayErrorCategoryDescription,
    EssayReviewStatus
} from '../../../models/essay.model'
import { EssayService } from '../../../services/api-services/essay.service'
import { NotificationStreamService } from '../../../services/events/notification/notification-stream.service'
import { EssayCorrectionService } from '../../../services/ia-integration/essay-correction.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { EssayHighlightedText } from '../components/essay-highlighted-text/essay-highlighted-text'

// Resultado de uma tentativa: nota, critérios, erros da IA e revisão do professor.
// Enquanto a IA corrige, mostra o andamento; se ela falhar, oferece as opções ao aluno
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
    private readonly correctionService = inject(EssayCorrectionService)
    private readonly toastService = inject(ToastService)

    private readonly correctionId = this.route.snapshot.paramMap.get('id') ?? ''

    readonly correction = signal<EssayCorrectionDetailDTO | null>(null)
    readonly loading = signal(true)
    readonly requesting = signal(false)
    readonly error = signal<string | null>(null)

    readonly errorLabels = EssayErrorCategoryDescription

    readonly review = computed(() => this.correction()?.teacherReview ?? null)

    readonly aiPending = computed(() => this.correction()?.aiStatus === EssayAiStatus.PENDING)
    readonly aiFailed = computed(() => this.correction()?.aiStatus === EssayAiStatus.FAILED)
    readonly aiCompleted = computed(() => this.correction()?.aiStatus === EssayAiStatus.COMPLETED)

    // Depois de ver o resultado da IA, o aluno ainda pode pedir um professor
    readonly canRequestReview = computed(() =>
        this.aiCompleted() && this.correction()?.reviewStatus === EssayReviewStatus.NOT_REQUESTED
    )
    readonly reviewRequested = computed(() => this.correction()?.reviewStatus === EssayReviewStatus.REQUESTED)

    // A IA falhou e o aluno tinha marcado a correção do professor: pergunta se ainda quer enviar
    readonly askTeacherReview = computed(() => {
        const correction = this.correction()
        return this.aiFailed()
            && !!correction?.requestTeacherReview
            && correction.reviewStatus === EssayReviewStatus.NOT_REQUESTED
    })

    // Só para tentativa que falhou, enquanto o professor não corrigiu; depois de responder a pergunta
    readonly canRetryAi = computed(() =>
        this.aiFailed()
        && this.correction()?.reviewStatus !== EssayReviewStatus.REVIEWED
        && !this.askTeacherReview()
    )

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

        // Quando a IA termina, a notificação da tentativa atualiza a tela aberta
        inject(NotificationStreamService).notifications$
            .pipe(
                filter(notification => notification.referenceId === this.correctionId),
                takeUntilDestroyed()
            )
            .subscribe(() => this.fetchCorrection(false))
    }

    fetchCorrection(showLoading = true): void {
        if (showLoading) this.loading.set(true)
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
        return this.correction()?.criteria?.find(item => item.code === criterion.code)?.score ?? null
    }

    requestReview(): void {
        if (!this.canRequestReview() && !this.askTeacherReview()) return

        this.runAction(
            this.essayService.requestReview(this.correctionId),
            'Pedido enviado! Um professor vai corrigir sua redação.',
            'Não foi possível pedir a correção. Tente novamente.'
        )
    }

    // Resposta "não" à pergunta: segue só com a opção de pedir a IA de novo
    declineReview(): void {
        if (!this.askTeacherReview()) return

        this.runAction(
            this.essayService.declineReview(this.correctionId),
            null,
            'Não foi possível registrar sua resposta. Tente novamente.'
        )
    }

    retryAi(): void {
        if (!this.canRetryAi()) return

        this.runAction(
            this.correctionService.retryAi(this.correctionId),
            'Redação enviada de novo para a IA. Avisaremos quando a correção ficar pronta.',
            'Não foi possível pedir a correção da IA. Tente novamente.'
        )
    }

    private runAction(
        request: Observable<EssayCorrectionDetailDTO>,
        successMessage: string | null,
        fallbackError: string
    ): void {
        if (this.requesting()) return

        this.requesting.set(true)

        request.subscribe({
            next: correction => {
                this.correction.set(correction)
                this.requesting.set(false)
                if (successMessage) this.toastService.success(successMessage)
            },
            error: (err: HttpErrorResponse) => {
                console.error('Erro ao atualizar a correção:', err)
                this.toastService.error(err.error?.error ?? fallbackError)
                this.requesting.set(false)
            }
        })
    }

    goBack(): void {
        this.router.navigate(['/academy/essay'])
    }
}
