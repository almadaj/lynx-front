import { Component, computed, inject, OnInit, signal } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { isManagementDashboard, ManagementDashboardDTO } from '../../../../models/dashboard.model'
import { LanguageLevel } from '../../../../models/language.model'
import { AuthService } from '../../../../services/api-services/auth.service'
import { DashboardService } from '../../../../services/api-services/dashboard.service'
import { ToastService } from '../../../../shared/toaster/toast.service'
import { DashboardHero, HeroStat } from '../dashboard-hero/dashboard-hero'
import { DashboardShortcut, DashboardShortcuts } from '../dashboard-shortcuts/dashboard-shortcuts'
import { DashboardTone, RankedItem, toLearningGoalItems } from '../dashboard-visuals'
import { LevelChart } from '../level-chart/level-chart'
import { RankedBarChart } from '../ranked-bar-chart/ranked-bar-chart'

interface AttentionItem {
    label: string
    value: number
    icon: string
    // Tom usado quando há pendência; sem pendência o item fica verde.
    tone: DashboardTone
}

interface LevelChartPanel {
    title: string
    subtitle: string
    icon: string
    tone: DashboardTone
    values: Record<LanguageLevel, number>
}

@Component({
    selector: 'app-management-dashboard',
    standalone: true,
    imports: [MatIconModule, DashboardHero, DashboardShortcuts, LevelChart, RankedBarChart],
    templateUrl: './management-dashboard.html',
    styleUrl: './management-dashboard.scss'
})
export class ManagementDashboard implements OnInit {
    private readonly dashboardService = inject(DashboardService)
    private readonly authService = inject(AuthService)
    private readonly toastService = inject(ToastService)

    readonly dashboard = signal<ManagementDashboardDTO | null>(null)
    readonly loading = signal<boolean>(true)
    readonly error = signal<boolean>(false)

    readonly eyebrow = computed(() => {
        const company = this.authService.currentCompany()?.publicName
        return company ? `Área da gestão · ${company}` : 'Área da gestão'
    })

    readonly shortcuts = computed<DashboardShortcut[]>(() => {
        const companyId = this.authService.currentCompany()?.companyId

        return [
            { label: 'Turmas', description: 'Turmas e matrículas', icon: 'class', tone: 'blue', route: ['/classes'] },
            ...(companyId ? [{ label: 'Membros', description: 'Alunos, professores e gestão', icon: 'group', tone: 'green' as const, route: ['/company', companyId, 'member'] }] : []),
            { label: 'Códigos de acesso', description: 'Convide novos membros', icon: 'vpn_key', tone: 'yellow', route: ['/access-code'] },
            { label: 'Instituição', description: 'Dados e currículo', icon: 'apartment', tone: 'pink', route: ['/my-company'] }
        ]
    })

    readonly heroStats = computed<HeroStat[]>(() => {
        const data = this.dashboard()
        if (!data) return []

        return [
            { label: 'Turmas ativas', value: data.activeClasses, total: data.totalClasses, icon: 'class', tone: 'purple' },
            { label: 'Alunos em turma', value: Math.max(0, data.totalStudents - data.studentsWithoutClass), total: data.totalStudents, icon: 'groups', tone: 'green' },
            { label: 'Com perfil de aprendizagem', value: data.studentsWithLearningProfile, total: data.totalStudents, icon: 'person_search', tone: 'pink' },
            { label: 'Professores ativos', value: data.activeTeachers, icon: 'school', tone: 'yellow' }
        ]
    })

    readonly attentionItems = computed<AttentionItem[]>(() => {
        const data = this.dashboard()
        if (!data) return []

        return [
            { label: 'Turmas ativas sem professor', value: data.activeClassesWithoutTeacher, icon: 'person_off', tone: 'red' },
            { label: 'Alunos sem turma', value: data.studentsWithoutClass, icon: 'group_remove', tone: 'yellow' }
        ]
    })

    readonly allClear = computed(() => this.attentionItems().every(item => item.value === 0))

    readonly learningGoals = computed<RankedItem[]>(() => toLearningGoalItems(this.dashboard()?.learningGoals))

    readonly levelCharts = computed<LevelChartPanel[]>(() => {
        const data = this.dashboard()
        if (!data) return []

        return [
            { title: 'Turmas ativas por nível', subtitle: 'Distribuição das turmas em andamento', icon: 'stacked_bar_chart', tone: 'blue', values: data.activeClassesByLevel },
            { title: 'Alunos por nível atual', subtitle: 'Nível CEFR atual dos alunos', icon: 'bar_chart', tone: 'purple', values: data.studentsByCurrentLevel }
        ]
    })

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
                this.dashboard.set(isManagementDashboard(dashboard) ? dashboard : null)
                this.loading.set(false)
            },
            error: () => {
                this.error.set(true)
                this.loading.set(false)
                this.toastService.error('Não foi possível carregar o dashboard da instituição.')
            }
        })
    }
}
