import { Component, computed, inject, signal } from '@angular/core'
import { ActivatedRoute, Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import {
    AssignmentAttemptStatus,
    AssignmentAttemptStatusDescription,
    AssignmentAttemptSummaryDTO,
    AssignmentAvailability,
    AssignmentAvailabilityDescription,
    AssignmentCorrectionModeDescription,
    QuestionAssignmentDetailDTO
} from '../../../models/assignment.model'
import { AssignmentService } from '../../../services/api-services/assignment.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { CommonModal } from '../../../shared/common-modal/common-modal'
import { AssignmentQuestion } from '../assignment-question/assignment-question'
import { AssignmentDates, availabilityTone, formatScore } from '../assignment-utils'

@Component({
    selector: 'app-assignment-detail',
    imports: [MatIconModule, CommonModal, AssignmentQuestion],
    templateUrl: './assignment-detail.html',
    styleUrls: ['../assignment-page.scss', './assignment-detail.scss']
})
export class AssignmentDetail {
    private readonly route = inject(ActivatedRoute)
    private readonly router = inject(Router)
    private readonly assignmentService = inject(AssignmentService)
    private readonly toast = inject(ToastService)

    readonly classId = this.route.snapshot.paramMap.get('classId') ?? ''
    readonly assignmentId = this.route.snapshot.paramMap.get('assignmentId') ?? ''

    readonly assignment = signal<QuestionAssignmentDetailDTO | null>(null)
    readonly loading = signal(true)
    readonly error = signal<string | null>(null)

    readonly attempts = signal<AssignmentAttemptSummaryDTO[]>([])
    readonly attemptsLoading = signal(true)
    readonly attemptsError = signal<string | null>(null)

    readonly deleteOpen = signal(false)
    readonly deleting = signal(false)

    readonly Availability = AssignmentAvailability
    readonly availabilityLabels = AssignmentAvailabilityDescription
    readonly modeLabels = AssignmentCorrectionModeDescription
    readonly attemptLabels = AssignmentAttemptStatusDescription
    readonly formatDate = AssignmentDates.format
    readonly formatDeadline = (value: string | null) => AssignmentDates.deadline(value)
    readonly availabilityTone = availabilityTone
    readonly formatScore = formatScore

    readonly submittedCount = computed(() =>
        this.attempts().filter(attempt => attempt.status && attempt.status !== AssignmentAttemptStatus.IN_PROGRESS).length
    )

    readonly pendingReviewCount = computed(() =>
        this.attempts().filter(attempt => attempt.pendingReviewCount > 0).length
    )

    constructor() {
        this.fetchAssignment()
        this.fetchAttempts()
    }

    fetchAssignment(): void {
        this.loading.set(true)
        this.error.set(null)

        this.assignmentService.findById(this.assignmentId).subscribe({
            next: assignment => {
                this.assignment.set(assignment)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar lista:', err)
                this.error.set('Não foi possível carregar a lista.')
                this.loading.set(false)
            }
        })
    }

    fetchAttempts(): void {
        this.attemptsLoading.set(true)
        this.attemptsError.set(null)

        this.assignmentService.findAttempts(this.assignmentId).subscribe({
            next: attempts => {
                this.attempts.set(attempts)
                this.attemptsLoading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar respostas:', err)
                this.attemptsError.set('Não foi possível carregar as respostas dos alunos.')
                this.attemptsLoading.set(false)
            }
        })
    }

    statusClass(attempt: AssignmentAttemptSummaryDTO): string {
        return attempt.status ? attempt.status.toLowerCase() : 'not_started'
    }

    statusLabel(attempt: AssignmentAttemptSummaryDTO): string {
        return attempt.status ? this.attemptLabels[attempt.status] : 'Não iniciou'
    }

    openAttempt(attempt: AssignmentAttemptSummaryDTO): void {
        if (!attempt.attemptId) return
        this.router.navigate(['/classes', this.classId, 'assignment', this.assignmentId, 'attempt', attempt.attemptId])
    }

    edit(): void {
        this.router.navigate(['/classes', this.classId, 'assignment', this.assignmentId, 'edit'])
    }

    confirmDelete(): void {
        if (this.deleting()) return
        this.deleting.set(true)

        this.assignmentService.delete(this.assignmentId).subscribe({
            next: () => {
                this.deleting.set(false)
                this.deleteOpen.set(false)
                this.toast.success('Lista excluída.')
                this.goBack()
            },
            error: err => {
                console.error('Erro ao excluir lista:', err)
                this.deleting.set(false)
                this.deleteOpen.set(false)
                this.toast.error(err?.error?.message ?? 'Não foi possível excluir a lista. Tente novamente.')
            }
        })
    }

    goBack(): void {
        this.router.navigate(['/classes', this.classId])
    }
}
