import { Component, inject, OnInit, signal, computed } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { Location } from "@angular/common";
import { MatTabsModule } from '@angular/material/tabs'
import { MatIconModule } from "@angular/material/icon";
import { CourseClassService } from "../../services/api-services/courseClass.service";
import { CourseClassResponseDTO } from "../../models/courseClass.model";
import { DateFormatter, ScheduleFormatter } from '../../shared/common-functions/shared.functions';
import { ClassStudents } from "./class-students/class-students";
import { EditClassModal } from "./edit-class-modal/edit-class-modal";
import { ClassUpcomingTab } from "./class-upcoming-tab/class-upcoming-tab";
import { ClassAssignments } from "./class-assignments/class-assignments";
import { AuthService } from "../../services/api-services/auth.service";
import { Role } from "../../shared/enum/role.enum";

interface UpcomingTab {
    label: string
    icon: string
    title: string
    description: string
}


@Component({
    selector: 'app-view-class',
    imports: [MatIconModule, MatTabsModule, ClassStudents, EditClassModal, ClassUpcomingTab, ClassAssignments],
    templateUrl: './view-class.html',
    styleUrl: './view-class.scss',
})
export class ViewClass implements OnInit {
    private route = inject(ActivatedRoute)
    readonly DateFormatter = DateFormatter;
    readonly ScheduleFormatter = ScheduleFormatter;
    private router = inject(Router)
    private location = inject(Location)
    private courseService = inject(CourseClassService)
    private authService = inject(AuthService)

    readonly classId = signal<string>('')

    course = signal<CourseClassResponseDTO | null>(null)
    loading = signal(false)
    error = signal<string | null>(null)
    isEditOpen = signal(false)

    // Abas de conceitos que ainda não existem no sistema; mostram um estado "Em breve"
    readonly upcomingTabs: readonly UpcomingTab[] = [
        {
            label: 'Provas',
            icon: 'assignment',
            title: 'Provas da turma',
            description: 'Em breve você poderá aplicar provas e acompanhar os resultados dos alunos por aqui.'
        },
        {
            label: 'Materiais',
            icon: 'menu_book',
            title: 'Materiais de estudo',
            description: 'Em breve você poderá compartilhar apostilas, arquivos e links com a turma.'
        }
    ]

    // Mesma regra do backend: editar a turma e mexer nos alunos exige coordenador ou acima;
    // turma encerrada só pode ser alterada pela direção
    canManage = computed(() => {
        const course = this.course()
        if (!course) return false

        const required = this.isActive() ? Role.HEADTEACHER : Role.PRINCIPAL
        return this.authService.hasPermissionInCompany(course.companyId, required)
    })

    // Mesma regra do backend para as listas de questões: professor responsável pela turma ou coordenador+
    canManageAssignments = computed(() => {
        const course = this.course()
        if (!course) return false

        if (this.authService.hasPermissionInCompany(course.companyId, Role.HEADTEACHER)) return true

        return this.authService.roleInCompany(course.companyId) === Role.TEACHER
            && course.teacher?.id === this.authService.user()?.id
    })

    // Quem não gerencia só vê as listas se estiver matriculado na turma
    isEnrolled = computed(() => {
        const userId = this.authService.user()?.id
        return !!userId && (this.course()?.students ?? []).some(student => student.id === userId)
    })

    availableSeats = computed(() => {
        const course = this.course()
        if (!course) return null
        return Math.max(course.maxStudents - (course.students?.length ?? 0), 0)
    })

    sortedSchedules = computed(() => ScheduleFormatter.sort(this.course()?.schedules ?? []))

    isActive = computed(() => {
        const endDate = this.course()?.endDate
        if (!endDate) return true
        return new Date(endDate) >= new Date()
    })

    ngOnInit(): void {
        const classId = this.route.snapshot.paramMap.get('classId')

        if (!classId) {
            this.error.set('Identificador da turma não encontrado.')
            return
        }

        this.classId.set(classId)
        this.fetchClass()
    }

    onClassSaved(updated: CourseClassResponseDTO): void {
        this.course.set(updated)
        this.isEditOpen.set(false)
    }

    // Atualiza contadores sem o estado de carregamento, que recriaria as abas
    refreshClass(): void {
        this.courseService.getCourseById(this.classId()).subscribe({
            next: (classCourse) => this.course.set(classCourse),
            error: (error) => console.error('Erro ao atualizar turma:', error)
        })
    }

    goBack() {
        this.router.navigate(['/classes'])
    }

    fetchClass(): void {
        if (!this.classId()) {
            this.error.set('Identificador da turma não encontrado.')
            return
        }

        this.loading.set(true)
        this.error.set(null)

        this.courseService.getCourseById(this.classId()).subscribe({
            next: (classCourse) => {
                this.course.set(classCourse)
                this.loading.set(false)
            },
            error: (error) => {
                console.error('Erro ao buscar turma:', error)
                this.error.set('Não foi possível carregar os dados da turma.')
                this.loading.set(false)
            }
        })
    }
}
