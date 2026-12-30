import { Component, DestroyRef, OnInit, inject, input, output, signal } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { CommonModal } from '../../../shared/common-modal/common-modal'
import { ScheduleEditor } from '../../../shared/schedule-editor/schedule-editor'
import { ScheduleFormatter } from '../../../shared/common-functions/shared.functions'
import { CourseClassService } from '../../../services/api-services/courseClass.service'
import { CompanyService } from '../../../services/api-services/company.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import {
    CourseClassResponseDTO,
    CourseClassScheduleDTO,
    UpdateCourseClassDTO
} from '../../../models/courseClass.model'
import { Language, LanguageLevel } from '../../../models/language.model'
import { UserResponseDTO } from '../../../models/user.model'

interface EditClassForm {
    name: string
    maxStudents: number
    teacherId: string
    language: Language | ''
    level: LanguageLevel | ''
    startDate: string
    endDate: string
}

// Edição da turma (dados gerais, professor e horários). Carrega a turma pelo id
// para servir tanto à página da turma quanto à listagem.
@Component({
    selector: 'app-edit-class-modal',
    imports: [CommonModal, ScheduleEditor],
    templateUrl: './edit-class-modal.html',
    styleUrl: '../../my-classes/new-class-modal/new-class-modal.scss',
})
export class EditClassModal implements OnInit {
    readonly classId = input.required<string>()
    readonly saved = output<CourseClassResponseDTO>()
    readonly close = output<void>()

    private readonly destroyRef = inject(DestroyRef)
    private readonly courseService = inject(CourseClassService)
    private readonly companyService = inject(CompanyService)
    private readonly toast = inject(ToastService)

    readonly languages = Object.values(Language)
    readonly levels = Object.values(LanguageLevel)

    course = signal<CourseClassResponseDTO | null>(null)
    form = signal<EditClassForm | null>(null)
    schedules = signal<CourseClassScheduleDTO[]>([])
    teachers = signal<UserResponseDTO[]>([])
    loading = signal(true)
    saving = signal(false)
    errorMessage = signal('')

    ngOnInit(): void {
        this.courseService.getCourseById(this.classId())
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: course => {
                    this.course.set(course)
                    this.form.set({
                        name: course.name ?? '',
                        maxStudents: course.maxStudents,
                        teacherId: course.teacher?.id ?? '',
                        language: course.language,
                        level: course.level,
                        startDate: this.datePart(course.startDate),
                        endDate: this.datePart(course.endDate),
                    })
                    this.schedules.set(ScheduleFormatter.sort(course.schedules ?? []))
                    this.loading.set(false)
                    this.loadTeachers(course.companyId)
                },
                error: err => {
                    console.error('Erro ao carregar turma', err)
                    this.errorMessage.set('Não foi possível carregar os dados da turma.')
                    this.loading.set(false)
                }
            })
    }

    private loadTeachers(companyId: string): void {
        this.companyService.getAllTeachersByCompany(companyId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: teachers => this.teachers.set(teachers),
                error: err => {
                    console.error('Erro ao buscar professores', err)
                    this.errorMessage.set('Não foi possível buscar os professores da instituição.')
                }
            })
    }

    updateField<K extends keyof EditClassForm>(field: K, value: EditClassForm[K]): void {
        this.form.update(current => current ? { ...current, [field]: value } : current)
    }

    onMaxStudentsChange(value: string): void {
        this.updateField('maxStudents', Number(value))
    }

    save(): void {
        const form = this.form()
        const course = this.course()

        if (!form || !course || this.saving() || !this.validate(form, course)) {
            return
        }

        this.saving.set(true)

        this.courseService.update(course.id, this.buildPayload(form, course))
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: updated => {
                    this.saving.set(false)
                    this.toast.success('Turma atualizada com sucesso.')
                    this.saved.emit(updated)
                },
                error: err => {
                    console.error('Erro ao atualizar turma', err)
                    this.saving.set(false)
                    this.errorMessage.set(
                        err?.error?.message ?? 'Não foi possível salvar as alterações. Tente novamente.'
                    )
                }
            })
    }

    // Datas só vão no PATCH quando mudam, para não sobrescrever o horário gravado nelas
    private buildPayload(form: EditClassForm, course: CourseClassResponseDTO): UpdateCourseClassDTO {
        const payload: UpdateCourseClassDTO = {
            name: form.name.trim(),
            maxStudents: form.maxStudents,
            language: form.language as Language,
            level: form.level as LanguageLevel,
            schedules: ScheduleFormatter.toPayload(this.schedules()),
        }

        if (form.teacherId && form.teacherId !== course.teacher?.id) {
            payload.teacherId = form.teacherId
        }

        if (form.startDate !== this.datePart(course.startDate)) {
            payload.startDate = `${form.startDate}T00:00:00`
        }

        if (form.endDate && form.endDate !== this.datePart(course.endDate)) {
            payload.endDate = `${form.endDate}T00:00:00`
        }

        return payload
    }

    private validate(form: EditClassForm, course: CourseClassResponseDTO): boolean {
        const enrolled = course.students?.length ?? 0
        let error = ''

        if (!form.name.trim()) {
            error = 'Informe o nome da turma.'
        } else if (!form.language) {
            error = 'Selecione o idioma da turma.'
        } else if (!form.level) {
            error = 'Selecione o nível da turma.'
        } else if (!Number.isInteger(form.maxStudents) || form.maxStudents < 1 || form.maxStudents > 100) {
            error = 'Informe um número de alunos entre 1 e 100.'
        } else if (form.maxStudents < enrolled) {
            error = `A turma já tem ${enrolled} alunos matriculados. Remova alunos antes de reduzir o limite.`
        } else if (!form.startDate) {
            error = 'Informe a data de início.'
        } else if (form.endDate && form.endDate <= form.startDate) {
            error = 'A data de término deve ser posterior à data de início.'
        } else {
            error = ScheduleFormatter.validate(this.schedules()) ?? ''
        }

        this.errorMessage.set(error)
        return !error
    }

    private datePart(date: string | null | undefined): string {
        return date ? date.split('T')[0] : ''
    }
}
