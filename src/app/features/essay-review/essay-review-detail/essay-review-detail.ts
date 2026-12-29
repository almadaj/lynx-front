import { DatePipe } from '@angular/common'
import { Component, computed, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import {
    EssayAiStatus,
    EssayCorrectionDetailDTO,
    EssayCriterionScore,
    EssayErrorCategoryDescription,
    EssayReviewStatus,
    EssayTeacherComment,
    EssayTeacherReviewRequestDTO
} from '../../../models/essay.model'
import { EssayService } from '../../../services/api-services/essay.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { EssayTextMarker } from '../components/essay-text-marker/essay-text-marker'

// Nota de cada critério em passos de 0,5, como na grade do DELF
const SCORE_STEP = 0.5

@Component({
    selector: 'app-essay-review-detail',
    standalone: true,
    imports: [DatePipe, FormsModule, MatIconModule, EssayTextMarker],
    templateUrl: './essay-review-detail.html',
    styleUrl: './essay-review-detail.scss'
})
export class EssayReviewDetail {
    private readonly route = inject(ActivatedRoute)
    private readonly router = inject(Router)
    private readonly essayService = inject(EssayService)
    private readonly toastService = inject(ToastService)

    private readonly correctionId = this.route.snapshot.paramMap.get('id') ?? ''

    readonly correction = signal<EssayCorrectionDetailDTO | null>(null)
    readonly loading = signal(true)
    readonly saving = signal(false)
    readonly error = signal<string | null>(null)

    // Rascunho da revisão: começa na revisão anterior do professor ou na nota da IA
    readonly criteriaDraft = signal<EssayCriterionScore[]>([])
    readonly generalComment = signal('')
    // Erros que o professor marca selecionando trechos da redação
    readonly commentsDraft = signal<EssayTeacherComment[]>([])

    readonly errorLabels = EssayErrorCategoryDescription
    readonly scoreStep = SCORE_STEP

    readonly finalScore = computed(() =>
        this.criteriaDraft().reduce((total, criterion) => total + criterion.score, 0)
    )

    readonly hasInvalidScore = computed(() =>
        this.criteriaDraft().some(criterion => !this.isValidScore(criterion))
    )

    readonly reviewRequested = computed(() => this.correction()?.reviewStatus === EssayReviewStatus.REQUESTED)
    readonly aiPending = computed(() => this.correction()?.aiStatus === EssayAiStatus.PENDING)
    readonly aiFailed = computed(() => this.correction()?.aiStatus === EssayAiStatus.FAILED)

    readonly belowMinimum = computed(() => {
        const correction = this.correction()
        return !!correction && correction.wordCount < correction.minWordCount
    })

    constructor() {
        this.fetchCorrection()
    }

    fetchCorrection(): void {
        this.loading.set(true)
        this.error.set(null)

        this.essayService.findCorrectionById(this.correctionId).subscribe({
            next: correction => {
                this.applyCorrection(correction)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar redação:', err)
                this.error.set('Não foi possível carregar a redação.')
                this.loading.set(false)
            }
        })
    }

    private applyCorrection(correction: EssayCorrectionDetailDTO): void {
        this.correction.set(correction)
        this.criteriaDraft.set(this.initialCriteria(correction))
        this.generalComment.set(correction.teacherReview?.generalComment ?? '')
        this.commentsDraft.set(correction.teacherReview?.comments ?? [])
    }

    // Revisão anterior, senão a nota da IA; sem resultado da IA, a grade do perfil zerada
    private initialCriteria(correction: EssayCorrectionDetailDTO): EssayCriterionScore[] {
        const criteria = correction.teacherReview?.criteria ?? correction.criteria
        if (criteria) return criteria.map(criterion => ({ ...criterion }))

        return (correction.rubric ?? []).map(({ code, label, maxScore }) => ({ code, label, maxScore, score: 0, comment: '' }))
    }

    aiScoreFor(code: string): number | null {
        return this.correction()?.criteria?.find(criterion => criterion.code === code)?.score ?? null
    }

    updateScore(code: string, value: number | string): void {
        const score = Number(value)
        this.criteriaDraft.update(current =>
            current.map(criterion => criterion.code === code ? { ...criterion, score } : criterion)
        )
    }

    updateComment(code: string, comment: string): void {
        this.criteriaDraft.update(current =>
            current.map(criterion => criterion.code === code ? { ...criterion, comment } : criterion)
        )
    }

    isValidScore(criterion: EssayCriterionScore): boolean {
        const { score, maxScore } = criterion
        return Number.isFinite(score) && score >= 0 && score <= maxScore && Number.isInteger(score / SCORE_STEP)
    }

    save(): void {
        if (this.saving() || this.hasInvalidScore()) return

        const dto: EssayTeacherReviewRequestDTO = {
            criteria: this.criteriaDraft().map(({ code, score, comment }) => ({ code, score, comment: comment.trim() })),
            comments: this.commentsDraft(),
            generalComment: this.generalComment().trim()
        }

        this.saving.set(true)

        this.essayService.reviewCorrection(this.correctionId, dto).subscribe({
            next: correction => {
                this.applyCorrection(correction)
                this.saving.set(false)
                this.toastService.success('Correção salva! O aluno já pode ver a nota revisada.')
            },
            error: err => {
                console.error('Erro ao salvar correção:', err)
                this.toastService.error('Não foi possível salvar a correção. Tente novamente.')
                this.saving.set(false)
            }
        })
    }

    goBack(): void {
        this.router.navigate(['/academy/essay/review'])
    }
}
