import { Component, computed, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import {
    AssignmentAnswerRequestDTO,
    AssignmentAttemptDTO,
    AssignmentAttemptStatus,
    AssignmentAvailability,
    AssignmentCorrectionMode,
    AssignmentItemDTO,
    QuestionAssignmentSummaryDTO
} from '../../../models/assignment.model'
import { AssignmentService } from '../../../services/api-services/assignment.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { CommonModal } from '../../../shared/common-modal/common-modal'
import { QuestionType } from '../../../shared/enum/question-type.enum'
import { AssignmentQuestion } from '../assignment-question/assignment-question'
import { AssignmentDates, formatScore } from '../assignment-utils'

const DEADLINE_MESSAGE = 'O prazo da lista terminou'

@Component({
    selector: 'app-assignment-answer',
    imports: [FormsModule, MatIconModule, CommonModal, AssignmentQuestion],
    templateUrl: './assignment-answer.html',
    styleUrls: ['../assignment-page.scss', './assignment-answer.scss']
})
export class AssignmentAnswer {
    private readonly route = inject(ActivatedRoute)
    private readonly router = inject(Router)
    private readonly assignmentService = inject(AssignmentService)
    private readonly toast = inject(ToastService)

    readonly classId = this.route.snapshot.paramMap.get('classId') ?? ''
    readonly assignmentId = this.route.snapshot.paramMap.get('assignmentId') ?? ''

    // O aluno não acessa o detalhe da lista; os dados de capa vêm da listagem da turma
    readonly summary = signal<QuestionAssignmentSummaryDTO | null>(null)
    readonly attempt = signal<AssignmentAttemptDTO | null>(null)
    readonly loading = signal(true)
    readonly error = signal<string | null>(null)
    readonly starting = signal(false)

    // Rascunhos por questão: texto das abertas e, na correção imediata, a alternativa ainda não confirmada
    readonly textDrafts = signal<Record<string, string>>({})
    readonly pendingChoices = signal<Record<string, string>>({})
    readonly savingItemId = signal<string | null>(null)

    readonly submitOpen = signal(false)
    readonly submitting = signal(false)

    readonly Mode = AssignmentCorrectionMode
    readonly Status = AssignmentAttemptStatus
    readonly Availability = AssignmentAvailability
    readonly formatDate = AssignmentDates.format
    readonly formatDeadline = (value: string | null) => AssignmentDates.deadline(value)
    readonly formatScore = formatScore

    readonly inProgress = computed(() => this.attempt()?.status === AssignmentAttemptStatus.IN_PROGRESS)
    readonly immediate = computed(() => this.attempt()?.correctionMode === AssignmentCorrectionMode.IMMEDIATE)

    readonly answeredCount = computed(() => this.attempt()?.items.filter(item => !!item.answer).length ?? 0)
    readonly unansweredCount = computed(() => (this.attempt()?.totalCount ?? 0) - this.answeredCount())

    readonly pendingReviewCount = computed(() =>
        this.attempt()?.items.filter(item =>
            item.questionType === QuestionType.ESSAY_QUESTION && item.answer && item.answer.isCorrect === null
        ).length ?? 0
    )

    constructor() {
        this.load()
    }

    load(): void {
        this.loading.set(true)
        this.error.set(null)

        this.assignmentService.findByCourseClass(this.classId).subscribe({
            next: assignments => {
                const summary = assignments.find(assignment => assignment.id === this.assignmentId) ?? null
                this.summary.set(summary)

                if (!summary) {
                    this.error.set('Lista não encontrada ou ainda não disponível.')
                    this.loading.set(false)
                    return
                }

                if (summary.attemptId) {
                    this.fetchAttempt()
                } else {
                    this.loading.set(false)
                }
            },
            error: err => {
                console.error('Erro ao carregar lista:', err)
                this.error.set('Não foi possível carregar a lista.')
                this.loading.set(false)
            }
        })
    }

    private fetchAttempt(): void {
        this.assignmentService.findMyAttempt(this.assignmentId).subscribe({
            next: attempt => {
                this.applyAttempt(attempt)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar tentativa:', err)
                this.error.set('Não foi possível carregar as suas respostas.')
                this.loading.set(false)
            }
        })
    }

    private applyAttempt(attempt: AssignmentAttemptDTO): void {
        this.attempt.set(attempt)

        // Mantém o que o aluno ainda está digitando; preenche com a resposta salva nas demais
        this.textDrafts.update(current => {
            const next = { ...current }
            for (const item of attempt.items) {
                if (next[item.id] === undefined && item.answer?.textAnswer) {
                    next[item.id] = item.answer.textAnswer
                }
            }
            return next
        })
    }

    start(): void {
        if (this.starting()) return
        this.starting.set(true)

        this.assignmentService.start(this.assignmentId).subscribe({
            next: attempt => {
                this.applyAttempt(attempt)
                this.starting.set(false)
            },
            error: err => {
                console.error('Erro ao iniciar lista:', err)
                this.starting.set(false)
                this.toast.error(err?.error?.message ?? 'Não foi possível iniciar a lista. Tente novamente.')
            }
        })
    }

    // Na correção imediata a resposta salva não pode mudar
    isLocked(item: AssignmentItemDTO): boolean {
        return !this.inProgress() || (this.immediate() && !!item.answer)
    }

    chosenAlternative(item: AssignmentItemDTO): string | null {
        return this.pendingChoices()[item.id] ?? item.answer?.selectedAlternativeId ?? null
    }

    onChoose(item: AssignmentItemDTO, alternativeId: string): void {
        if (this.isLocked(item) || this.savingItemId()) return

        if (this.immediate()) {
            this.pendingChoices.update(current => ({ ...current, [item.id]: alternativeId }))
            return
        }

        if (item.answer?.selectedAlternativeId === alternativeId) return
        this.saveAnswer(item, { selectedAlternativeId: alternativeId })
    }

    confirmChoice(item: AssignmentItemDTO): void {
        const alternativeId = this.pendingChoices()[item.id]
        if (!alternativeId) return
        this.saveAnswer(item, { selectedAlternativeId: alternativeId })
    }

    textDraft(item: AssignmentItemDTO): string {
        return this.textDrafts()[item.id] ?? ''
    }

    setTextDraft(item: AssignmentItemDTO, value: string): void {
        this.textDrafts.update(current => ({ ...current, [item.id]: value }))
    }

    // Abertas: há texto e ele difere do que está salvo
    canSaveText(item: AssignmentItemDTO): boolean {
        const draft = this.textDraft(item).trim()
        return !!draft && draft !== (item.answer?.textAnswer ?? '').trim()
    }

    saveText(item: AssignmentItemDTO): void {
        if (!this.canSaveText(item)) return
        this.saveAnswer(item, { textAnswer: this.textDraft(item).trim() })
    }

    private saveAnswer(item: AssignmentItemDTO, dto: AssignmentAnswerRequestDTO): void {
        const attempt = this.attempt()
        if (!attempt || this.savingItemId()) return

        this.savingItemId.set(item.id)

        this.assignmentService.saveAnswer(attempt.id, item.id, dto).subscribe({
            next: updated => {
                this.savingItemId.set(null)
                this.pendingChoices.update(current => {
                    const { [item.id]: _, ...rest } = current
                    return rest
                })
                this.applyAttempt(updated)
            },
            error: err => {
                console.error('Erro ao salvar resposta:', err)
                this.savingItemId.set(null)
                this.handleError(err, 'Não foi possível salvar a resposta. Tente novamente.')
            }
        })
    }

    submit(): void {
        const attempt = this.attempt()
        if (!attempt || this.submitting()) return

        this.submitting.set(true)

        this.assignmentService.submit(attempt.id).subscribe({
            next: updated => {
                this.submitting.set(false)
                this.submitOpen.set(false)
                this.applyAttempt(updated)
                this.toast.success('Lista enviada!')
                window.scrollTo({ top: 0, behavior: 'smooth' })
            },
            error: err => {
                console.error('Erro ao enviar lista:', err)
                this.submitting.set(false)
                this.submitOpen.set(false)
                this.handleError(err, 'Não foi possível enviar a lista. Tente novamente.')
            }
        })
    }

    // Prazo vencido: o backend já fechou a tentativa, então recarrega para mostrar o resultado
    private handleError(err: { error?: { message?: string } }, fallback: string): void {
        const message = err?.error?.message
        this.toast.error(message ?? fallback)

        if (message === DEADLINE_MESSAGE || message === 'A lista já foi enviada') {
            this.fetchAttempt()
        }
    }

    resultLabel(item: AssignmentItemDTO): { label: string, tone: string } | null {
        const answer = item.answer

        if (!answer) {
            return this.inProgress() ? null : { label: 'Sem resposta', tone: 'wrong' }
        }

        if (answer.isCorrect === true) return { label: 'Certa', tone: 'correct' }
        if (answer.isCorrect === false) return { label: 'Errada', tone: 'wrong' }
        if (this.inProgress()) return { label: 'Resposta salva', tone: 'saved' }
        return { label: 'Aguardando correção', tone: 'pending' }
    }

    goBack(): void {
        this.router.navigate(['/classes', this.classId])
    }
}
