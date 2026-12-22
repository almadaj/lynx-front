import { Component, computed, inject, OnInit, signal } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { Certification, CertificationDescription } from '../../../../models/curriculum.model'
import { ManagementDashboardDTO } from '../../../../models/dashboard.model'
import { LanguageLevel } from '../../../../models/language.model'
import { AuthService } from '../../../../services/api-services/auth.service'
import { DashboardService } from '../../../../services/api-services/dashboard.service'
import { Role } from '../../../../shared/enum/role.enum'
import { ToastService } from '../../../../shared/toaster/toast.service'

type KpiTone = 'blue' | 'green' | 'purple'

interface DashboardKpi {
    label: string
    value: number
    detail: string
    icon: string
    tone: KpiTone
}

interface AttentionItem {
    label: string
    value: number
    icon: string
}

interface ChartBar {
    label: string
    value: number
    // Altura/largura relativa ao maior valor do gráfico (0-100).
    percent: number
}

interface LevelChart {
    title: string
    subtitle: string
    icon: string
    bars: ChartBar[]
    empty: boolean
}

const LEVEL_ORDER: LanguageLevel[] = Object.values(LanguageLevel)

@Component({
    selector: 'app-management-dashboard',
    standalone: true,
    imports: [MatIconModule],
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

    readonly kpis = computed<DashboardKpi[]>(() => {
        const data = this.dashboard()
        if (!data) return []

        return [
            { label: 'Turmas', value: data.totalClasses, detail: `${data.activeClasses} ativas`, icon: 'class', tone: 'purple' },
            { label: 'Alunos', value: data.totalStudents, detail: `${data.studentsWithLearningProfile} com perfil de aprendizagem`, icon: 'groups', tone: 'blue' },
            { label: 'Professores ativos', value: data.activeTeachers, detail: 'Com vínculo ativo', icon: 'school', tone: 'green' }
        ]
    })

    readonly attentionItems = computed<AttentionItem[]>(() => {
        const data = this.dashboard()
        if (!data) return []

        return [
            { label: 'Turmas ativas sem professor', value: data.activeClassesWithoutTeacher, icon: 'person_off' },
            { label: 'Alunos sem turma', value: data.studentsWithoutClass, icon: 'group_remove' }
        ]
    })

    readonly levelCharts = computed<LevelChart[]>(() => {
        const data = this.dashboard()
        if (!data) return []

        return [
            this.buildLevelChart('Turmas ativas por nível', 'Distribuição das turmas em andamento', 'stacked_bar_chart', data.activeClassesByLevel),
            this.buildLevelChart('Alunos por nível atual', 'Nível CEFR atual dos alunos', 'bar_chart', data.studentsByCurrentLevel)
        ]
    })

    readonly certificationBars = computed<ChartBar[]>(() => {
        const interests = this.dashboard()?.certificationInterests ?? {}
        const entries = (Object.entries(interests) as [Certification, number][])
            .filter(([, value]) => value > 0)
            .sort(([, a], [, b]) => b - a)

        return this.toBars(entries.map(([certification, value]) => ({
            label: CertificationDescription[certification] ?? certification,
            value
        })))
    })

    readonly learningProfileCoverage = computed<number>(() => {
        const data = this.dashboard()
        if (!data?.totalStudents) return 0

        return Math.round((data.studentsWithLearningProfile / data.totalStudents) * 100)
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
                this.dashboard.set(dashboard.role === Role.STUDENT ? null : dashboard)
                this.loading.set(false)
            },
            error: () => {
                this.error.set(true)
                this.loading.set(false)
                this.toastService.error('Não foi possível carregar o dashboard da instituição.')
            }
        })
    }

    private buildLevelChart(title: string, subtitle: string, icon: string, values: Record<LanguageLevel, number>): LevelChart {
        const bars = this.toBars(LEVEL_ORDER.map(level => ({ label: level, value: values?.[level] ?? 0 })))
        return { title, subtitle, icon, bars, empty: bars.every(bar => bar.value === 0) }
    }

    private toBars(items: { label: string, value: number }[]): ChartBar[] {
        const max = Math.max(0, ...items.map(item => item.value))

        return items.map(item => ({
            ...item,
            percent: max ? (item.value / max) * 100 : 0
        }))
    }
}
