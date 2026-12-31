import { Component, computed, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import {
    AssignmentAttemptDTO,
    AssignmentAttemptStatus,
    AssignmentAttemptStatusDescription,
    AssignmentItemDTO,
    AssignmentReviewRequestDTO
} from '../../../models/assignment.model'
import { AssignmentService } from '../../../services/api-services/assignment.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { QuestionType } from '../../../shared/enum/question-type.enum'
import { AssignmentQuestion } from '../assignment-question/assignment-question'
import { AssignmentDates, formatScore } from '../assignment-utils'

interface AnswerDraft {
    isCorrect: boolean | null
    comment: string
}

@Component({
    selector: 'app-assignment-review',
    imports: [FormsModule, MatIconModule, AssignmentQuestion],
    templateUrl: './assignment-review.html',
    styleUrls: ['../assignment-page.scss', './assignment-review.scss']
})
export class AssignmentReview {
    private readonly route = inject(ActivatedRoute)
    private readonly router = inject(Router)
    private readonly assignmentService = inject(AssignmentService)
    private readonly toast = inject(ToastService)

    readonly classId = this.route.snapshot.paramMap.get('classId') ?? ''
    readonly assignmentId = this.route.snapshot.paramMap.get('assignmentId') ?? ''
    readonly attemptId = this.route.snapshot.paramMap.get('attemptId') ?? ''

    readonly attempt = signal<AssignmentAttemptDTO | null>(null)
    readonly loading = signal(true)
    readonly error = signal<string | null>(null)
    readonly saving = signal(false)

    readonly drafts = signal<Record<string, AnswerDraft>>({})
    readonly generalComment = signal('')

    readonly Status = AssignmentAttemptStatus
    readonly statusLabels = AssignmentAttemptStatusDescription
    readonly formatDate = AssignmentDates.format
    readonly formatScore = formatScore

    readonly inProgress = computed(() => this.attempt()?.status === AssignmentAttemptStatus.IN_PROGRESS)

    // Prévia da contagem com as marcações ainda não salvas
    readonly previewCorrect = computed(() => {
        const attempt = this.attempt()
        if (!attempt) return 0

        return attempt.items.filter(item => {
            if (!item.answer) return false
            return this.isEssay(item) ? this.drafts()[item.id]?.isCorrect === true : item.answer.isCorrect === true
        }).length
    })

    readonly ungradedCount = computed(() =>
        this.attempt()?.items.filter(item =>
            this.isEssay(item) && item.answer && this.drafts()[item.id]?.isCorrect == null
        ).length ?? 0
    )

    constructor() {
        this.fetchAttempt()
    }

    fetchAttempt(): void {
        this.loading.set(true)
        this.error.set(null)

        this.assignmentService.findAttempt(this.attemptId).subscribe({
            next: attempt => {
                this.applyAttempt(attempt)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar tentativa:', err)
                this.error.set('Não foi possível carregar as respostas do aluno.')
                this.loading.set(false)
            }
        })
    }

    private applyAttempt(attempt: AssignmentAttemptDTO): void {
        this.attempt.set(attempt)
        this.generalComment.set(attempt.generalComment ?? '')
        this.drafts.set(Object.fromEntries(attempt.items
            .filter(item => !!item.answer)
            .map(item => [item.id, {
                isCorrect: item.answer!.isCorrect,
                comment: item.answer!.teacherComment ?? ''
            }])
        ))
    }

    isEssay(item: AssignmentItemDTO): boolean {
        return item.questionType === QuestionType.ESSAY_QUESTION
    }

    draft(item: AssignmentItemDTO): AnswerDraft | undefined {
        return this.drafts()[item.id]
    }

    setCorrect(item: AssignmentItemDTO, isCorrect: boolean): void {
        this.updateDraft(item, { isCorrect })
    }

    setComment(item: AssignmentItemDTO, comment: string): void {
        this.updateDraft(item, { comment })
    }

    private updateDraft(item: AssignmentItemDTO, change: Partial<AnswerDraft>): void {
        this.drafts.update(current => ({ ...current, [item.id]: { ...current[item.id], ...change } }))
    }

    resultLabel(item: AssignmentItemDTO): { label: string, tone: string } {
        if (!item.answer) return { label: 'Sem resposta', tone: 'wrong' }

        const isCorrect = this.isEssay(item) ? this.draft(item)?.isCorrect : item.answer.isCorrect
        if (isCorrect === true) return { label: 'Certa', tone: 'correct' }
        if (isCorrect === false) return { label: 'Errada', tone: 'wrong' }
        return { label: 'A corrigir', tone: 'pending' }
    }

    save(): void {
        const attempt = this.attempt()
        if (!attempt || this.saving() || this.inProgress()) return

        // Só questões respondidas; a múltipla escolha é corrigida pelo sistema e recebe apenas comentário
        const dto: AssignmentReviewRequestDTO = {
            answers: attempt.items
                .filter(item => !!item.answer)
                .map(item => {
                    const draft = this.drafts()[item.id]
                    return {
                        itemId: item.id,
                        isCorrect: this.isEssay(item) ? draft?.isCorrect ?? null : null,
                        comment: draft?.comment.trim() || null
                    }
                }),
            generalComment: this.generalComment().trim() || null
        }

        this.saving.set(true)

        this.assignmentService.review(attempt.id, dto).subscribe({
            next: updated => {
                this.applyAttempt(updated)
                this.saving.set(false)
                this.toast.success('Correção salva! O aluno já pode ver o resultado.')
            },
            error: err => {
                console.error('Erro ao salvar correção:', err)
                this.saving.set(false)
                this.toast.error(err?.error?.message ?? 'Não foi possível salvar a correção. Tente novamente.')
            }
        })
    }

    goBack(): void {
        this.router.navigate(['/classes', this.classId, 'assignment', this.assignmentId])
    }
}
