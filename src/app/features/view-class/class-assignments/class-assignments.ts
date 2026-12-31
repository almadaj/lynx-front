import { Component, computed, inject, input, OnInit, signal } from '@angular/core'
import { Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import {
    AssignmentAttemptStatus,
    AssignmentAttemptStatusDescription,
    AssignmentAvailability,
    AssignmentAvailabilityDescription,
    AssignmentCorrectionModeDescription,
    QuestionAssignmentSummaryDTO
} from '../../../models/assignment.model'
import { AssignmentService } from '../../../services/api-services/assignment.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { CommonModal } from '../../../shared/common-modal/common-modal'
import { AssignmentDates, availabilityTone, formatScore } from '../../assignment/assignment-utils'

type AssignmentGroup = 'open' | 'answered' | 'closed'

@Component({
    selector: 'app-class-assignments',
    imports: [MatIconModule, CommonModal],
    templateUrl: './class-assignments.html',
    styleUrl: './class-assignments.scss'
})
export class ClassAssignments implements OnInit {
    readonly classId = input.required<string>()
    // Professor da turma ou coordenador+: vê todas as listas e as gerencia. Senão, visão do aluno.
    readonly canManage = input(false)
    // Turma encerrada não recebe listas novas
    readonly classActive = input(true)

    private readonly assignmentService = inject(AssignmentService)
    private readonly toast = inject(ToastService)
    private readonly router = inject(Router)

    readonly assignments = signal<QuestionAssignmentSummaryDTO[]>([])
    readonly loading = signal(false)
    readonly error = signal<string | null>(null)
    readonly toDelete = signal<QuestionAssignmentSummaryDTO | null>(null)
    readonly deleting = signal(false)

    readonly view = signal<AssignmentGroup>('open')

    // O professor não tem tentativa: vê abertas (com as agendadas) e fechadas
    readonly groups = computed(() => {
        const labels: Record<AssignmentGroup, string> = { open: 'Abertas', answered: 'Respondidas', closed: 'Fechadas' }
        const keys: AssignmentGroup[] = this.canManage() ? ['open', 'closed'] : ['open', 'answered', 'closed']

        return keys.map(key => ({
            key,
            label: labels[key],
            count: this.assignments().filter(assignment => this.groupOf(assignment) === key).length
        }))
    })

    readonly visibleAssignments = computed(() =>
        this.assignments().filter(assignment => this.groupOf(assignment) === this.view())
    )

    readonly emptyMessages: Record<AssignmentGroup, string> = {
        open: 'Nenhuma lista aberta no momento.',
        answered: 'Nenhuma lista respondida ainda.',
        closed: 'Nenhuma lista fechada.'
    }

    readonly Availability = AssignmentAvailability
    readonly AttemptStatus = AssignmentAttemptStatus
    readonly availabilityLabels = AssignmentAvailabilityDescription
    readonly modeLabels = AssignmentCorrectionModeDescription
    readonly attemptLabels = AssignmentAttemptStatusDescription
    readonly formatDate = AssignmentDates.format
    readonly availabilityTone = availabilityTone
    readonly formatScore = formatScore

    ngOnInit(): void {
        this.fetchAssignments()
    }

    fetchAssignments(): void {
        this.loading.set(true)
        this.error.set(null)

        this.assignmentService.findByCourseClass(this.classId()).subscribe({
            next: assignments => {
                this.assignments.set(assignments)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao buscar listas:', err)
                this.error.set('Não foi possível carregar as listas de questões.')
                this.loading.set(false)
            }
        })
    }

    create(): void {
        this.router.navigate(['/classes', this.classId(), 'assignment', 'new'])
    }

    open(assignment: QuestionAssignmentSummaryDTO): void {
        const target = this.canManage() ? [] : ['answer']
        this.router.navigate(['/classes', this.classId(), 'assignment', assignment.id, ...target])
    }

    edit(assignment: QuestionAssignmentSummaryDTO): void {
        this.router.navigate(['/classes', this.classId(), 'assignment', assignment.id, 'edit'])
    }

    /**
     * Aluno: respondida quando enviou (aberta ou fechada). Tentativa em andamento numa lista já fechada
     * também conta como respondida, porque o backend a envia automaticamente ao fim do prazo.
     * Fechada é só a que terminou sem tentativa.
     */
    groupOf(assignment: QuestionAssignmentSummaryDTO): AssignmentGroup {
        const closed = assignment.availability === AssignmentAvailability.CLOSED

        if (this.canManage()) return closed ? 'closed' : 'open'

        const submitted = assignment.attemptStatus === AssignmentAttemptStatus.SUBMITTED
            || assignment.attemptStatus === AssignmentAttemptStatus.GRADED

        if (submitted || (closed && assignment.attemptId)) return 'answered'
        return closed ? 'closed' : 'open'
    }

    // Aluno: texto do botão conforme a situação da tentativa
    studentAction(assignment: QuestionAssignmentSummaryDTO): string | null {
        if (!assignment.attemptId) {
            return assignment.availability === AssignmentAvailability.OPEN ? 'Responder' : null
        }

        if (assignment.attemptStatus === AssignmentAttemptStatus.IN_PROGRESS
            && assignment.availability === AssignmentAvailability.OPEN) {
            return 'Continuar'
        }

        return 'Ver resultado'
    }

    confirmDelete(): void {
        const assignment = this.toDelete()
        if (!assignment || this.deleting()) return

        this.deleting.set(true)

        this.assignmentService.delete(assignment.id).subscribe({
            next: () => {
                this.deleting.set(false)
                this.toDelete.set(null)
                this.assignments.update(current => current.filter(item => item.id !== assignment.id))
                this.toast.success('Lista excluída.')
            },
            error: err => {
                console.error('Erro ao excluir lista:', err)
                this.deleting.set(false)
                this.toDelete.set(null)
                this.toast.error(err?.error?.message ?? 'Não foi possível excluir a lista. Tente novamente.')
            }
        })
    }
}
