import { Component, computed, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import { MatTabsModule } from '@angular/material/tabs'
import {
    AssignmentAvailability,
    AssignmentCorrectionMode,
    AssignmentItemDTO,
    QuestionAssignmentDetailDTO,
    QuestionAssignmentRequestDTO
} from '../../../models/assignment.model'
import { QuestionResponseDTO } from '../../../models/question.model'
import { AssignmentService } from '../../../services/api-services/assignment.service'
import { QuestionService } from '../../../services/api-services/question.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { CommonModal } from '../../../shared/common-modal/common-modal'
import { AssignmentQuestion } from '../assignment-question/assignment-question'
import { QuestionType } from '../../../shared/enum/question-type.enum'
import {
    EMPTY_QUESTION_FILTERS,
    QuestionSearchBar,
    QuestionSearchFilters
} from '../../../shared/question-search-bar/question-search-bar'
import { AssignmentDates } from '../assignment-utils'

// Questão escolhida para a lista; vem do banco (criação) ou da cópia guardada na lista (edição)
interface SelectedQuestion {
    id: string
    questionType: QuestionType
    header: string | null
    body: string | null
}

// Abas do formulário: a validação leva o professor para a aba do primeiro erro
const INFO_TAB = 0
const QUESTIONS_TAB = 1

interface FormIssue {
    message: string
    tab: number
}

const MAX_QUESTIONS = 100
const PICKER_PAGE_SIZE = 8

const DIFFICULTY_LABELS: Record<string, string> = {
    VERY_EASY: 'Muito fácil',
    EASY: 'Fácil',
    MEDIUM: 'Médio',
    HARD: 'Difícil',
    VERY_HARD: 'Muito difícil'
}

const LANGUAGE_LABELS: Record<string, string> = {
    ENGLISH: 'Inglês',
    SPANISH: 'Espanhol',
    FRENCH: 'Francês',
    GERMAN: 'Alemão',
    ITALIAN: 'Italiano',
    PORTUGUESE: 'Português',
    DUTCH: 'Holandês',
    ARABIC: 'Árabe'
}

@Component({
    selector: 'app-assignment-form',
    imports: [FormsModule, MatIconModule, MatTabsModule, QuestionSearchBar, CommonModal, AssignmentQuestion],
    templateUrl: './assignment-form.html',
    styleUrls: ['../assignment-page.scss', './assignment-form.scss']
})
export class AssignmentForm {
    private readonly route = inject(ActivatedRoute)
    private readonly router = inject(Router)
    private readonly assignmentService = inject(AssignmentService)
    private readonly questionService = inject(QuestionService)
    private readonly toast = inject(ToastService)

    readonly classId = this.route.snapshot.paramMap.get('classId') ?? ''
    readonly assignmentId = this.route.snapshot.paramMap.get('assignmentId')
    readonly isEdit = !!this.assignmentId

    readonly loading = signal(this.isEdit)
    readonly loadError = signal<string | null>(null)
    readonly saving = signal(false)
    readonly submitted = signal(false)
    readonly selectedTab = signal(INFO_TAB)

    // Depois que a lista abre, só título, descrição e prazo podem mudar (regra do backend)
    readonly locked = signal(false)
    readonly original = signal<QuestionAssignmentDetailDTO | null>(null)

    readonly title = signal('')
    readonly description = signal('')
    readonly availableFrom = signal('')
    readonly availableUntil = signal('')
    readonly correctionMode = signal<AssignmentCorrectionMode>(AssignmentCorrectionMode.AT_END)
    readonly maxScore = signal<number | null>(null)
    readonly selected = signal<SelectedQuestion[]>([])

    // Seletor de questões do banco
    readonly filters = signal<QuestionSearchFilters>(EMPTY_QUESTION_FILTERS)
    readonly bankQuestions = signal<QuestionResponseDTO[]>([])
    readonly bankLoading = signal(false)
    readonly bankError = signal<string | null>(null)
    readonly bankPage = signal(0)
    readonly bankTotalPages = signal(0)
    readonly bankTotal = signal(0)

    readonly Mode = AssignmentCorrectionMode
    readonly QuestionType = QuestionType
    readonly maxQuestions = MAX_QUESTIONS

    // Prévia da questão inteira, com gabarito, aberta pelo ícone de olho
    readonly previewOpen = signal(false)
    readonly previewItem = signal<AssignmentItemDTO | null>(null)
    readonly previewLoading = signal(false)
    readonly previewError = signal<string | null>(null)
    private previewRequest = 0

    readonly selectedIds = computed(() => new Set(this.selected().map(question => question.id)))

    readonly issues = computed(() => {
        const issues: FormIssue[] = []
        const info = (message: string) => issues.push({ message, tab: INFO_TAB })
        const from = this.availableFrom()
        const until = this.availableUntil()
        const score = this.maxScore()

        if (!this.title().trim()) info('Informe o título da lista.')
        if (this.title().trim().length > 150) info('O título pode ter até 150 caracteres.')
        if (this.description().length > 3000) info('A descrição pode ter até 3000 caracteres.')
        if (!from) info('Informe a abertura.')
        if (from && until && until <= from) info('O prazo deve ser depois da abertura.')
        if (this.locked() && until && AssignmentDates.isPast(AssignmentDates.fromInput(until))) {
            info('O prazo deve ser uma data futura.')
        }
        if (score !== null && !this.isValidMaxScore(score)) {
            info('A nota máxima deve ser maior que zero, até 999,99, com no máximo duas casas decimais.')
        }
        if (this.selected().length === 0) {
            issues.push({ message: 'Escolha ao menos uma questão.', tab: QUESTIONS_TAB })
        }
        if (this.selected().length > MAX_QUESTIONS) {
            issues.push({ message: `A lista pode ter até ${MAX_QUESTIONS} questões.`, tab: QUESTIONS_TAB })
        }

        return issues
    })

    readonly errors = computed(() => this.issues().map(issue => issue.message))
    readonly infoHasErrors = computed(() => this.issues().some(issue => issue.tab === INFO_TAB))
    readonly questionsHaveErrors = computed(() => this.issues().some(issue => issue.tab === QUESTIONS_TAB))

    constructor() {
        if (this.isEdit) {
            this.fetchAssignment()
        } else {
            this.applyDefaultPeriod()
        }

        this.fetchBank()
    }

    // Abre agora; o prazo é opcional e começa vazio
    private applyDefaultPeriod(): void {
        const now = new Date()
        now.setSeconds(0, 0)
        this.availableFrom.set(this.toLocalInput(now))
    }

    private toLocalInput(date: Date): string {
        const pad = (value: number) => String(value).padStart(2, '0')
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
    }

    fetchAssignment(): void {
        if (!this.assignmentId) return

        this.loading.set(true)
        this.loadError.set(null)

        this.assignmentService.findById(this.assignmentId).subscribe({
            next: assignment => {
                this.original.set(assignment)
                this.locked.set(assignment.availability !== AssignmentAvailability.SCHEDULED)
                this.title.set(assignment.title)
                this.description.set(assignment.description ?? '')
                this.availableFrom.set(AssignmentDates.toInput(assignment.availableFrom))
                this.availableUntil.set(AssignmentDates.toInput(assignment.availableUntil))
                this.correctionMode.set(assignment.correctionMode)
                this.maxScore.set(assignment.maxScore)
                this.selected.set(assignment.items.map(item => ({
                    id: item.sourceQuestionId ?? '',
                    questionType: item.questionType,
                    header: item.header,
                    body: item.body
                })))
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar lista:', err)
                this.loadError.set('Não foi possível carregar a lista.')
                this.loading.set(false)
            }
        })
    }

    fetchBank(): void {
        this.bankLoading.set(true)
        this.bankError.set(null)

        this.questionService.findAll({
            ...this.filters(),
            page: this.bankPage(),
            size: PICKER_PAGE_SIZE
        }).subscribe({
            next: page => {
                this.bankQuestions.set(page.content)
                this.bankTotalPages.set(page.totalPages)
                this.bankTotal.set(page.totalElements)
                this.bankLoading.set(false)
            },
            error: err => {
                console.error('Erro ao buscar questões:', err)
                this.bankError.set('Não foi possível carregar o banco de questões.')
                this.bankLoading.set(false)
            }
        })
    }

    onFiltersChange(filters: QuestionSearchFilters): void {
        this.filters.set(filters)
        this.bankPage.set(0)
        this.fetchBank()
    }

    changeBankPage(delta: number): void {
        const next = this.bankPage() + delta
        if (next < 0 || next >= this.bankTotalPages()) return

        this.bankPage.set(next)
        this.fetchBank()
    }

    add(question: QuestionResponseDTO): void {
        if (this.locked() || this.selectedIds().has(question.id) || this.selected().length >= MAX_QUESTIONS) return

        this.selected.update(current => [...current, {
            id: question.id,
            questionType: question.questionType,
            header: question.header,
            body: question.body
        }])
    }

    remove(index: number): void {
        if (this.locked()) return
        this.selected.update(current => current.filter((_, position) => position !== index))
    }

    move(index: number, delta: number): void {
        const target = index + delta
        if (this.locked() || target < 0 || target >= this.selected().length) return

        this.selected.update(current => {
            const next = [...current]
            ;[next[index], next[target]] = [next[target], next[index]]
            return next
        })
    }

    /**
     * Questão já copiada para a lista: mostra a cópia, que é o que o aluno vê.
     * Questão do banco: busca a versão completa, porque a listagem não traz as alternativas.
     */
    openPreview(questionId: string): void {
        const snapshot = this.original()?.items.find(item => item.sourceQuestionId === questionId)

        this.previewOpen.set(true)
        this.previewError.set(null)
        const request = ++this.previewRequest

        if (snapshot) {
            this.previewItem.set(snapshot)
            this.previewLoading.set(false)
            return
        }

        this.previewItem.set(null)
        this.previewLoading.set(true)

        this.questionService.findById(questionId).subscribe({
            next: question => {
                if (request !== this.previewRequest) return
                this.previewItem.set(this.toPreviewItem(question))
                this.previewLoading.set(false)
            },
            error: err => {
                if (request !== this.previewRequest) return
                console.error('Erro ao carregar questão:', err)
                this.previewError.set('Não foi possível carregar a questão.')
                this.previewLoading.set(false)
            }
        })
    }

    closePreview(): void {
        this.previewRequest++
        this.previewOpen.set(false)
        this.previewItem.set(null)
    }

    private toPreviewItem(question: QuestionResponseDTO): AssignmentItemDTO {
        return {
            id: question.id,
            sourceQuestionId: question.id,
            itemOrder: 0,
            questionType: question.questionType,
            header: question.header,
            body: question.body,
            footer: question.footer,
            expectedAnswer: question.expectedAnswer,
            alternatives: (question.alternatives ?? []).map(alternative => ({
                id: alternative.id,
                altOrder: alternative.altOrder,
                alternativeText: alternative.alternativeText,
                isCorrect: alternative.correct
            })),
            answer: null
        }
    }

    // Prévia curta do enunciado para as listas
    preview(question: { header: string | null, body: string | null }): string {
        const text = [question.header, question.body].filter(Boolean).join(' — ')
        return text.length > 160 ? `${text.slice(0, 160)}…` : text || 'Sem enunciado'
    }

    typeLabel(type: QuestionType): string {
        return type === QuestionType.MULTIPLE_CHOICE ? 'Múltipla escolha' : 'Discursiva'
    }

    difficultyLabel(value: string): string {
        return DIFFICULTY_LABELS[value] ?? value
    }

    languageLabel(value: string): string {
        return LANGUAGE_LABELS[value] ?? value
    }

    // Mesmas regras do backend: maior que zero, até 3 dígitos inteiros e 2 decimais
    private isValidMaxScore(score: number): boolean {
        const cents = score * 100
        return Number.isFinite(score) && score > 0 && score < 1000 && Math.abs(cents - Math.round(cents)) < 1e-6
    }

    onMaxScoreChange(value: number | string | null): void {
        this.maxScore.set(value === null || value === '' ? null : Number(value))
    }

    save(): void {
        this.submitted.set(true)
        if (this.saving()) return

        const firstIssue = this.issues()[0]
        if (firstIssue) {
            this.selectedTab.set(firstIssue.tab)
            return
        }

        const dto: QuestionAssignmentRequestDTO = {
            courseClassId: this.classId,
            title: this.title().trim(),
            description: this.description().trim() || null,
            availableFrom: AssignmentDates.fromInput(this.availableFrom()),
            availableUntil: this.availableUntil() ? AssignmentDates.fromInput(this.availableUntil()) : null,
            correctionMode: this.correctionMode(),
            maxScore: this.maxScore(),
            questionIds: this.selected().map(question => question.id)
        }

        // Lista aberta: os campos travados vão exatamente como estão salvos, senão o backend recusa
        const original = this.original()
        if (this.locked() && original) {
            dto.availableFrom = original.availableFrom
        }

        this.saving.set(true)

        const request = this.assignmentId
            ? this.assignmentService.update(this.assignmentId, dto)
            : this.assignmentService.create(dto)

        request.subscribe({
            next: assignment => {
                this.saving.set(false)
                this.toast.success(this.isEdit ? 'Lista atualizada.' : 'Lista criada.')
                this.router.navigate(['/classes', this.classId, 'assignment', assignment.id])
            },
            error: err => {
                console.error('Erro ao salvar lista:', err)
                this.saving.set(false)
                this.toast.error(err?.error?.message ?? 'Não foi possível salvar a lista. Tente novamente.')
            }
        })
    }

    goBack(): void {
        if (this.assignmentId) {
            this.router.navigate(['/classes', this.classId, 'assignment', this.assignmentId])
        } else {
            this.router.navigate(['/classes', this.classId])
        }
    }
}
