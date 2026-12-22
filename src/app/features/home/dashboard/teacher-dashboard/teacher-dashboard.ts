import { Component, computed, inject, OnInit, signal } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { TeacherDashboardDTO } from '../../../../models/dashboard.model'
import { AuthService } from '../../../../services/api-services/auth.service'
import { DashboardService } from '../../../../services/api-services/dashboard.service'
import { Role } from '../../../../shared/enum/role.enum'
import { ToastService } from '../../../../shared/toaster/toast.service'
import { DashboardHero, HeroStat } from '../dashboard-hero/dashboard-hero'
import { DashboardShortcut, DashboardShortcuts } from '../dashboard-shortcuts/dashboard-shortcuts'
import { RankedItem, toLanguageSkillItems, toLearningGoalItems } from '../dashboard-visuals'
import { LevelChart } from '../level-chart/level-chart'
import { RankedBarChart } from '../ranked-bar-chart/ranked-bar-chart'

interface QuestionSource {
    label: string
    value: number
    percent: number
    tone: 'own' | 'institution'
}

@Component({
    selector: 'app-teacher-dashboard',
    standalone: true,
    imports: [MatIconModule, DashboardHero, DashboardShortcuts, LevelChart, RankedBarChart],
    templateUrl: './teacher-dashboard.html',
    styleUrl: './teacher-dashboard.scss'
})
export class TeacherDashboard implements OnInit {
    private readonly dashboardService = inject(DashboardService)
    private readonly authService = inject(AuthService)
    private readonly toastService = inject(ToastService)

    readonly dashboard = signal<TeacherDashboardDTO | null>(null)
    readonly loading = signal<boolean>(true)
    readonly error = signal<boolean>(false)

    readonly eyebrow = computed(() => {
        const company = this.authService.currentCompany()?.publicName
        return company ? `Área do professor · ${company}` : 'Área do professor'
    })

    readonly shortcuts: DashboardShortcut[] = [
        { label: 'Criar questão', description: 'Adicione ao banco de questões', icon: 'add_circle', tone: 'purple', route: ['/question/new'] },
        { label: 'Banco de questões', description: 'Suas e da instituição', icon: 'quiz', tone: 'green', route: ['/question'] },
        { label: 'Minhas turmas', description: 'Alunos e atividades', icon: 'class', tone: 'blue', route: ['/classes'] }
    ]

    readonly heroStats = computed<HeroStat[]>(() => {
        const data = this.dashboard()
        if (!data) return []

        return [
            { label: 'Turmas ativas', value: data.activeClasses, total: data.totalClasses, icon: 'class', tone: 'purple' },
            { label: 'Alunos nas turmas ativas', value: data.totalStudents, icon: 'groups', tone: 'blue' },
            { label: 'Questões disponíveis', value: data.totalQuestions, icon: 'quiz', tone: 'green' }
        ]
    })

    // A proporção usa a soma das partes para que a rosca sempre feche em 100%.
    readonly questionSources = computed<QuestionSource[]>(() => {
        const data = this.dashboard()
        if (!data) return []

        const total = data.ownQuestions + data.institutionQuestions
        const percentOf = (value: number) => total ? Math.round((value / total) * 100) : 0

        return [
            { label: 'Criadas por você', value: data.ownQuestions, percent: percentOf(data.ownQuestions), tone: 'own' },
            { label: 'Da instituição', value: data.institutionQuestions, percent: percentOf(data.institutionQuestions), tone: 'institution' }
        ]
    })

    readonly hasQuestions = computed(() => this.questionSources().some(source => source.value > 0))
    readonly ownPercent = computed(() => this.questionSources()[0]?.percent ?? 0)

    readonly learningGoals = computed<RankedItem[]>(() => toLearningGoalItems(this.dashboard()?.learningGoals))
    readonly prioritySkills = computed<RankedItem[]>(() => toLanguageSkillItems(this.dashboard()?.prioritySkills))

    ngOnInit(): void {
        this.loadDashboard()
    }

    loadDashboard(): void {
        const companyId = this.authService.currentCompany()?.companyId
        if (!companyId) {
            this.error.set(true)
            this.loading.set(false)
            return
        }

        this.loading.set(true)
        this.error.set(false)

        this.dashboardService.findMine(companyId).subscribe({
            next: dashboard => {
                this.dashboard.set(dashboard.role === Role.TEACHER ? dashboard : null)
                this.loading.set(false)
            },
            error: () => {
                this.error.set(true)
                this.loading.set(false)
                this.toastService.error('Não foi possível carregar seu dashboard.')
            }
        })
    }
}
