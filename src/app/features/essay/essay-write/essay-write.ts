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
import { LanguageDescription } from '../../../models/curriculum.model'
import {
    EssayBaseTextResponseDTO,
    EssayCategoryDescription,
    EssayRecommendedLevelDescription
} from '../../../models/essay.model'
import { EssayService } from '../../../services/api-services/essay.service'
import { EssayDraftService } from '../essay-draft.service'

// Espera depois da última tecla antes de salvar o rascunho
const AUTOSAVE_DELAY_MS = 800

// Limite de tamanho da spec (DELF): até 4.000 caracteres por redação
export const ESSAY_MAX_LENGTH = 4000

type MobilePanel = 'base-text' | 'essay'

@Component({
    selector: 'app-essay-write',
    standalone: true,
    imports: [DatePipe, MatIconModule],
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
    private readonly draftService = inject(EssayDraftService)

    private readonly editor = viewChild<ElementRef<HTMLTextAreaElement>>('editor')
    private readonly baseTextId = this.route.snapshot.paramMap.get('baseTextId') ?? ''
    private autosaveTimer?: ReturnType<typeof setTimeout>
    private dirty = false

    readonly baseText = signal<EssayBaseTextResponseDTO | null>(null)
    readonly loading = signal(true)
    readonly error = signal<string | null>(null)

    readonly text = signal('')
    readonly lastSavedAt = signal<string | null>(null)
    readonly baseTextCollapsed = signal(false)
    readonly mobilePanel = signal<MobilePanel>('essay')

    readonly maxLength = ESSAY_MAX_LENGTH
    readonly categoryLabels = EssayCategoryDescription
    readonly languageLabels = LanguageDescription
    readonly levelLabels = EssayRecommendedLevelDescription

    readonly wordCount = computed(() => {
        const trimmed = this.text().trim()
        return trimmed ? trimmed.split(/\s+/).length : 0
    })

    readonly missingWords = computed(() => {
        const minimum = this.baseText()?.minWordCount ?? 0
        return Math.max(minimum - this.wordCount(), 0)
    })

    constructor() {
        inject(DestroyRef).onDestroy(() => this.saveNow())
        this.fetchBaseText()
    }

    fetchBaseText(): void {
        this.loading.set(true)
        this.error.set(null)

        this.essayService.findBaseTextById(this.baseTextId).subscribe({
            next: baseText => {
                this.baseText.set(baseText)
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

    // A posição do cursor muda sem digitar (clique, setas); guarda para voltar no mesmo ponto
    onCaretMove(): void {
        if (!this.text().trim()) return

        this.dirty = true
        clearTimeout(this.autosaveTimer)
        this.autosaveTimer = setTimeout(() => this.saveNow(), AUTOSAVE_DELAY_MS)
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
