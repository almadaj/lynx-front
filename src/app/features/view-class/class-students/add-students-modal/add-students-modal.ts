import { Component, DestroyRef, OnInit, computed, inject, input, output, signal } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { CommonModal } from '../../../../shared/common-modal/common-modal'
import { CompanyService } from '../../../../services/api-services/company.service'
import { CourseClassService } from '../../../../services/api-services/courseClass.service'
import { ToastService } from '../../../../shared/toaster/toast.service'
import { UserResponseDTO } from '../../../../models/user.model'

// Lista os alunos da instituição que ainda não estão na turma e matricula os
// selecionados de uma vez (o backend aceita ou rejeita o lote inteiro).
@Component({
    selector: 'app-add-students-modal',
    imports: [CommonModal],
    templateUrl: './add-students-modal.html',
    styleUrl: './add-students-modal.scss',
})
export class AddStudentsModal implements OnInit {
    readonly classId = input.required<string>()
    readonly companyId = input.required<string>()
    readonly enrolledIds = input<string[]>([])
    readonly availableSeats = input<number | null>(null)
    readonly added = output<void>()
    readonly close = output<void>()

    private readonly destroyRef = inject(DestroyRef)
    private readonly companyService = inject(CompanyService)
    private readonly courseService = inject(CourseClassService)
    private readonly toast = inject(ToastService)

    students = signal<UserResponseDTO[]>([])
    selected = signal<Set<string>>(new Set())
    search = signal('')
    loading = signal(true)
    saving = signal(false)
    errorMessage = signal('')

    readonly candidates = computed(() => {
        const enrolled = new Set(this.enrolledIds())
        const term = this.search().trim().toLowerCase()

        return this.students()
            .filter(student => !enrolled.has(student.id))
            .filter(student =>
                !term ||
                student.name?.toLowerCase().includes(term) ||
                student.email?.toLowerCase().includes(term)
            )
    })

    readonly exceedsSeats = computed(() => {
        const seats = this.availableSeats()
        return seats !== null && this.selected().size > seats
    })

    ngOnInit(): void {
        this.companyService.getAllStudentsByCompany(this.companyId())
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: students => {
                    this.students.set(students)
                    this.loading.set(false)
                },
                error: err => {
                    console.error('Erro ao buscar alunos da instituição', err)
                    this.errorMessage.set('Não foi possível buscar os alunos da instituição.')
                    this.loading.set(false)
                }
            })
    }

    toggle(studentId: string): void {
        this.selected.update(current => {
            const next = new Set(current)
            if (next.has(studentId)) {
                next.delete(studentId)
            } else {
                next.add(studentId)
            }
            return next
        })
    }

    isSelected(studentId: string): boolean {
        return this.selected().has(studentId)
    }

    confirm(): void {
        const userIds = [...this.selected()]

        if (userIds.length === 0) {
            this.errorMessage.set('Selecione pelo menos um aluno.')
            return
        }

        if (this.exceedsSeats()) {
            this.errorMessage.set(`A turma só tem ${this.availableSeats()} vaga(s) disponível(is).`)
            return
        }

        this.saving.set(true)
        this.errorMessage.set('')

        this.courseService.addStudents(this.classId(), userIds)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.saving.set(false)
                    this.toast.success(userIds.length === 1
                        ? 'Aluno adicionado à turma.'
                        : `${userIds.length} alunos adicionados à turma.`)
                    this.added.emit()
                },
                error: err => {
                    console.error('Erro ao adicionar alunos', err)
                    this.saving.set(false)
                    this.errorMessage.set(
                        err?.error?.message ?? 'Não foi possível adicionar os alunos. Tente novamente.'
                    )
                }
            })
    }
}
