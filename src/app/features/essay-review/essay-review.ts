import { DatePipe } from '@angular/common'
import { Component, computed, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import {
    EssayCorrectionSummaryDTO,
    EssayReviewStatus,
    EssayReviewStatusDescription
} from '../../models/essay.model'
import { AuthService } from '../../services/api-services/auth.service'
import { EssayService } from '../../services/api-services/essay.service'
import { Role } from '../../shared/enum/role.enum'

interface StatusFilter {
    value: EssayReviewStatus | ''
    label: string
}

// Professor vê os alunos das turmas dele; coordenação e direção veem todos os alunos da instituição.
// O recorte é feito pelo backend; aqui só muda o texto do cabeçalho.
@Component({
    selector: 'app-essay-review',
    standalone: true,
    imports: [DatePipe, FormsModule, MatIconModule],
    templateUrl: './essay-review.html',
    styleUrl: './essay-review.scss'
})
export class EssayReview {
    private readonly essayService = inject(EssayService)
    private readonly authService = inject(AuthService)
    private readonly router = inject(Router)

    readonly isManager = computed(() => this.authService.hasPermission(Role.HEADTEACHER))

    readonly corrections = signal<EssayCorrectionSummaryDTO[]>([])
    readonly loading = signal(false)
    readonly error = signal<string | null>(null)
    readonly reviewStatus = signal<EssayReviewStatus | ''>(EssayReviewStatus.REQUESTED)
    readonly search = signal('')

    readonly statusLabels = EssayReviewStatusDescription
    readonly ReviewStatus = EssayReviewStatus

    readonly statusFilters: StatusFilter[] = [
        { value: EssayReviewStatus.REQUESTED, label: 'Correção solicitada' },
        { value: EssayReviewStatus.REVIEWED, label: 'Corrigidas' },
        { value: EssayReviewStatus.NOT_REQUESTED, label: 'Só IA' },
        { value: '', label: 'Todas' }
    ]

    constructor() {
        this.fetchCorrections()
    }

    fetchCorrections(): void {
        this.loading.set(true)
        this.error.set(null)

        this.essayService.findCorrections({ reviewStatus: this.reviewStatus(), search: this.search() }).subscribe({
            next: corrections => {
                this.corrections.set(corrections)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar correções:', err)
                this.error.set('Não foi possível carregar as redações.')
                this.loading.set(false)
            }
        })
    }

    selectStatus(status: EssayReviewStatus | ''): void {
        if (this.reviewStatus() === status) return

        this.reviewStatus.set(status)
        this.fetchCorrections()
    }

    clearSearch(): void {
        this.search.set('')
        this.fetchCorrections()
    }

    openCorrection(id: string): void {
        this.router.navigate(['/academy/essay/review', id])
    }
}
