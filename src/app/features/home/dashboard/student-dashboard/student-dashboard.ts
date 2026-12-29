import { isPlatformBrowser } from '@angular/common'
import { Component, computed, DestroyRef, inject, OnInit, PLATFORM_ID, signal } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { Router } from '@angular/router'
import { StudentDashboardDTO } from '../../../../models/dashboard.model'
import { LanguageLevelDescription } from '../../../../models/language.model'
import { AuthService } from '../../../../services/api-services/auth.service'
import { DashboardService } from '../../../../services/api-services/dashboard.service'
import { Role } from '../../../../shared/enum/role.enum'
import { ToastService } from '../../../../shared/toaster/toast.service'

interface GoalCountdown {
    months: number
    days: number
    hours: number
    minutes: number
}

interface Competency {
    key: 'reading' | 'listening' | 'writing' | 'speaking'
    name: string
    description: string
    icon: string
    route: string | null
}

const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

@Component({
    selector: 'app-student-dashboard',
    standalone: true,
    imports: [MatIconModule],
    templateUrl: './student-dashboard.html',
    styleUrl: './student-dashboard.scss'
})
export class StudentDashboard implements OnInit {
    private readonly dashboardService = inject(DashboardService)
    private readonly authService = inject(AuthService)
    private readonly toastService = inject(ToastService)
    private readonly router = inject(Router)
    private readonly destroyRef = inject(DestroyRef)
    private readonly platformId = inject(PLATFORM_ID)

    protected readonly LanguageLevelDescription = LanguageLevelDescription

    readonly dashboard = signal<StudentDashboardDTO | null>(null)
    readonly loading = signal<boolean>(true)
    readonly error = signal<boolean>(false)
    private readonly now = signal<number>(Date.now())

    readonly currentLevel = computed(() => this.dashboard()?.currentLevel ?? null)
    readonly goalTitle = computed(() => this.dashboard()?.goalTitle ?? null)

    // goalDate chega como LocalDate (yyyy-MM-dd); é interpretado no fuso local para não cair no dia anterior.
    readonly goalDate = computed<Date | null>(() => {
        const value = this.dashboard()?.goalDate
        if (!value) return null

        const [year, month, day] = value.split('-').map(Number)
        return new Date(year, month - 1, day)
    })

    readonly formattedGoalDate = computed(() => this.goalDate()?.toLocaleDateString('pt-BR') ?? '')

    readonly goalPassed = computed(() => {
        const target = this.goalDate()
        return !!target && target.getTime() <= this.now()
    })

    readonly countdown = computed<GoalCountdown | null>(() => {
        const target = this.goalDate()
        if (!target) return null

        return this.buildCountdown(new Date(this.now()), target)
    })

    // Ainda sem endpoint: questões, competências e learning seguem mockados.
    readonly overview = {
        questionsAnswered: 0,
        questionsGoal: 0
    }

    // Sem meta definida a divisão daria NaN; enquanto não houver endpoint, fica em 0%.
    readonly questionsPercent = this.overview.questionsGoal
        ? Math.round((this.overview.questionsAnswered / this.overview.questionsGoal) * 100)
        : 0

    // Só redação existe no academy por enquanto; as demais ficam como "em breve" até ganharem rota.
    readonly competencies: Competency[] = [
        {
            key: 'writing',
            name: 'Redação',
            description: 'Expressão escrita',
            icon: 'edit_note',
            route: '/academy/essay'
        },
        {
            key: 'reading',
            name: 'Leitura',
            description: 'Compreensão escrita',
            icon: 'menu_book',
            route: null
        },
        {
            key: 'listening',
            name: 'Escuta',
            description: 'Compreensão oral',
            icon: 'headphones',
            route: null
        },
        {
            key: 'speaking',
            name: 'Fala',
            description: 'Expressão oral',
            icon: 'record_voice_over',
            route: null
        }
    ]

    readonly learningItems = [
        {
            title: 'Les connecteurs logiques',
            description: 'Aprenda a conectar ideias e construir argumentos.',
            category: 'GRAMMAR',
            duration: '15 min',
            icon: 'auto_stories'
        },
        {
            title: 'Compréhension orale',
            description: 'Pratique sua compreensão com exercícios de áudio.',
            category: 'LISTENING',
            duration: '20 min',
            icon: 'graphic_eq'
        },
        {
            title: 'Production écrite',
            description: 'Desenvolva sua escrita para o nível B2.',
            category: 'WRITING',
            duration: '25 min',
            icon: 'edit_document'
        }
    ]

    ngOnInit(): void {
        this.loadDashboard()
        this.startClock()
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
                this.dashboard.set(dashboard.role === Role.STUDENT ? dashboard : null)
                this.loading.set(false)
            },
            error: () => {
                this.error.set(true)
                this.loading.set(false)
                this.toastService.error('Não foi possível carregar seu dashboard.')
            }
        })
    }

    onCompetencyClick(competency: Competency): void {
        if (!competency.route) return
        this.router.navigate([competency.route])
    }

    onLearningClick(title: string): void {
        console.log(`Atividade selecionada: ${title}`)
    }

    onStartMockExam(): void {
        console.log('Iniciar simulado')
    }

    // O teste de nivelamento ainda não existe; o botão já fica no lugar para a feature futura.
    onStartLevelTest(): void {
        this.toastService.warning('O teste de nivelamento estará disponível em breve.')
    }

    goToProfile(): void {
        this.router.navigate(['/profile'])
    }

    // O countdown só precisa andar no browser; no SSR ele é renderizado uma única vez.
    private startClock(): void {
        if (!isPlatformBrowser(this.platformId)) return

        const intervalId = setInterval(() => this.now.set(Date.now()), MINUTE_MS)
        this.destroyRef.onDestroy(() => clearInterval(intervalId))
    }

    private buildCountdown(from: Date, target: Date): GoalCountdown {
        if (target <= from) {
            return { months: 0, days: 0, hours: 0, minutes: 0 }
        }

        let months = (target.getFullYear() - from.getFullYear()) * 12 + (target.getMonth() - from.getMonth())
        let anchor = this.addMonths(from, months)

        if (anchor > target) {
            months--
            anchor = this.addMonths(from, months)
        }

        const remaining = target.getTime() - anchor.getTime()

        return {
            months,
            days: Math.floor(remaining / DAY_MS),
            hours: Math.floor((remaining % DAY_MS) / HOUR_MS),
            minutes: Math.floor((remaining % HOUR_MS) / MINUTE_MS)
        }
    }

    private addMonths(date: Date, months: number): Date {
        const result = new Date(date)
        result.setMonth(result.getMonth() + months)
        return result
    }
}
