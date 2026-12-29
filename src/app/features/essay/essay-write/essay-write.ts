import { DatePipe } from '@angular/common'
import {
    afterNextRender,
    Component,
    computed,
    DestroyRef,
    ElementRef,
    inject,
    Injector,
    signal,
    viewChild
} from '@angular/core'
import { ActivatedRoute, Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import { forkJoin } from 'rxjs'
import {
    CertificationProfileSummaryDTO,
    EssayAiStatus,
    EssayBaseTextResponseDTO,
    EssayQuotaDTO,
    EssayRecommendedLevel
} from '../../../models/essay.model'
import { LanguageLevel } from '../../../models/language.model'
import { EssayService } from '../../../services/api-services/essay.service'
import { EssayCorrectionService } from '../../../services/ia-integration/essay-correction.service'
import { getRateLimitMessage, isRateLimitError } from '../../../shared/common-functions/rate-limit'
import { ToastService } from '../../../shared/toaster/toast.service'
import { EssayBaseTextPanel } from '../components/essay-base-text-panel/essay-base-text-panel'
import { EssaySubmitModal, EssaySubmitOptions } from '../components/essay-submit-modal/essay-submit-modal'
import { EssayDraftService } from '../essay-draft.service'

// Espera depois da última tecla antes de salvar o rascunho
const AUTOSAVE_DELAY_MS = 800

// Limite de tamanho da spec (DELF/DALF): até 4.000 caracteres por redação
export const ESSAY_MAX_LENGTH = 8000

// Níveis de cada faixa recomendada, para sugerir primeiro a certificação do mesmo nível
const LEVELS_BY_RANGE: Record<EssayRecommendedLevel, LanguageLevel[]> = {
    [EssayRecommendedLevel.A1_A2]: [LanguageLevel.A1, LanguageLevel.A2],
    [EssayRecommendedLevel.B1_B2]: [LanguageLevel.B1, LanguageLevel.B2],
    [EssayRecommendedLevel.C1_C2]: [LanguageLevel.C1, LanguageLevel.C2]
}

type MobilePanel = 'base-text' | 'essay'

@Component({
    selector: 'app-essay-write',
    standalone: true,
    imports: [DatePipe, MatIconModule, EssayBaseTextPanel, EssaySubmitModal],
    templateUrl: './essay-write.html',
    styleUrl: './essay-write.scss',
    host: {
        '(window:beforeunload)': 'saveNow()',
        '(document:visibilitychange)': 'saveNow()'
    }
})
export class EssayWrite {
    private readonly route = inject(ActivatedRoute)
    private readonly router = inject(Router)
    private readonly injector = inject(Injector)
    private readonly essayService = inject(EssayService)
    private readonly correctionService = inject(EssayCorrectionService)
    private readonly draftService = inject(EssayDraftService)
    private readonly toastService = inject(ToastService)

    private readonly editor = viewChild<ElementRef<HTMLTextAreaElement>>('editor')
    private readonly baseTextId = this.route.snapshot.paramMap.get('baseTextId') ?? ''
    private autosaveTimer?: ReturnType<typeof setTimeout>
    private dirty = false

    readonly baseText = signal<EssayBaseTextResponseDTO | null>(null)
    readonly quota = signal<EssayQuotaDTO | null>(null)
    readonly profiles = signal<CertificationProfileSummaryDTO[]>([])
    readonly loading = signal(true)
    readonly error = signal<string | null>(null)

    readonly text = signal('')
    readonly lastSavedAt = signal<string | null>(null)
    readonly baseTextCollapsed = signal(false)
    readonly mobilePanel = signal<MobilePanel>('essay')

    readonly submitOpen = signal(false)
    readonly sending = signal(false)

    readonly maxLength = ESSAY_MAX_LENGTH

    // Mesma regra do backend (EssayTextSanitizer.countWords): só conta trechos com letra ou número,
    // para que pontuação solta como « » ou — não some palavras que o servidor não reconhece
    readonly wordCount = computed(() => {
        const trimmed = this.text().trim()
        return trimmed ? trimmed.split(/\s+/).filter(token => /[\p{L}\p{N}]/u.test(token)).length : 0
    })

    readonly missingWords = computed(() => {
        const minimum = this.baseText()?.minWordCount ?? 0
        return Math.max(minimum - this.wordCount(), 0)
    })

    readonly remainingEssays = computed(() => {
        const quota = this.quota()
        return quota ? Math.max(quota.limit - quota.used, 0) : null
    })

    // Certificações do idioma da redação, com as do nível recomendado primeiro
    readonly availableProfiles = computed(() => {
        const baseText = this.baseText()
        if (!baseText) return []

        const levels = LEVELS_BY_RANGE[baseText.recommendedLevel]
        const matchesLevel = (profile: CertificationProfileSummaryDTO) =>
            profile.targetLevel !== null && levels.includes(profile.targetLevel)

        return this.profiles()
            .filter(profile => profile.language === baseText.language)
            .sort((a, b) => Number(matchesLevel(b)) - Number(matchesLevel(a)))
    })

    constructor() {
        inject(DestroyRef).onDestroy(() => this.saveNow())
        this.fetchData()
    }

    fetchData(): void {
        this.loading.set(true)
        this.error.set(null)

        forkJoin({
            baseText: this.essayService.findBaseTextById(this.baseTextId),
            quota: this.essayService.getQuota(),
            profiles: this.essayService.findProfiles()
        }).subscribe({
            next: ({ baseText, quota, profiles }) => {
                this.baseText.set(baseText)
                this.quota.set(quota)
                this.profiles.set(profiles)
                this.loading.set(false)
                this.restoreDraft()
            },
            error: err => {
                console.error('Erro ao carregar texto de base:', err)
                this.error.set('Não foi possível carregar o texto de base.')
                this.loading.set(false)
            }
        })
    }

    // Volta o texto, o cursor e a rolagem de onde o aluno parou
    private restoreDraft(): void {
        const draft = this.draftService.load(this.baseTextId)
        if (!draft) return

        this.text.set(draft.text)
        this.lastSavedAt.set(draft.updatedAt)

        afterNextRender(() => {
            const textarea = this.editor()?.nativeElement
            if (!textarea) return

            textarea.focus()
            textarea.setSelectionRange(draft.caret, draft.caret)
            textarea.scrollTop = draft.scrollTop
        }, { injector: this.injector })
    }

    onInput(value: string): void {
        this.text.set(value)
        this.scheduleSave()
    }

    // A posição do cursor muda sem digitar (clique, setas); guarda para voltar no mesmo ponto
    onCaretMove(): void {
        if (this.text().trim()) this.scheduleSave()
    }

    private scheduleSave(): void {
        this.dirty = true
        clearTimeout(this.autosaveTimer)
        this.autosaveTimer = setTimeout(() => this.saveNow(), AUTOSAVE_DELAY_MS)
    }

    saveNow(): void {
        clearTimeout(this.autosaveTimer)
        if (!this.dirty) return

        const textarea = this.editor()?.nativeElement

        if (!this.text().trim()) {
            this.draftService.clear(this.baseTextId)
            this.lastSavedAt.set(null)
            this.dirty = false
            return
        }

        const saved = this.draftService.save(this.baseTextId, {
            text: this.text(),
            caret: textarea?.selectionStart ?? this.text().length,
            scrollTop: textarea?.scrollTop ?? 0
        })

        if (saved) {
            this.lastSavedAt.set(saved.updatedAt)
            this.dirty = false
        }
    }

    openSubmit(): void {
        this.saveNow()
        this.submitOpen.set(true)
    }

    closeSubmit(): void {
        if (!this.sending()) this.submitOpen.set(false)
    }

    submitEssay(options: EssaySubmitOptions): void {
        if (this.sending()) return

        this.sending.set(true)

        this.correctionService.correct({ baseTextId: this.baseTextId, text: this.text(), ...options }).subscribe({
            next: correction => {
                this.draftService.clear(this.baseTextId)
                this.dirty = false
                this.sending.set(false)
                this.submitOpen.set(false)

                // A IA corrige em segundo plano; a tela da tentativa mostra o andamento
                if (correction.aiStatus === EssayAiStatus.FAILED) {
                    this.toastService.error('Redação salva, mas não foi possível enviá-la para correção agora.')
                } else {
                    this.toastService.success('Redação enviada! Avisaremos quando a correção ficar pronta.')
                }
                this.router.navigate(['/academy/essay/correction', correction.id])
            },
            error: err => {
                console.error('Erro ao enviar redação:', err)
                this.toastService.error(isRateLimitError(err)
                    ? getRateLimitMessage(err)
                    : 'Não foi possível enviar a redação. Seu rascunho continua salvo.')
                this.sending.set(false)
            }
        })
    }

    toggleBaseText(): void {
        this.baseTextCollapsed.update(collapsed => !collapsed)
    }

    showPanel(panel: MobilePanel): void {
        this.mobilePanel.set(panel)
    }

    goBack(): void {
        this.router.navigate(['/academy/essay'])
    }
}
