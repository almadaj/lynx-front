import { FormsModule } from '@angular/forms'
import { Router } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import { QuestionService } from '../../services/api-services/question.service'
import { Component, inject, signal } from '@angular/core'
import { QuestionResponseDTO } from '../../models/question.model'
import { MatSelectModule } from '@angular/material/select'
import { ToastService } from '../../shared/toaster/toast.service'
import { CommonModal } from '../../shared/common-modal/common-modal'
import { AuthService } from '../../services/api-services/auth.service'
import { Role } from '../../shared/enum/role.enum'

@Component({
    selector: 'app-question',
    standalone: true,
    imports: [FormsModule, MatIconModule, MatSelectModule, CommonModal],
    templateUrl: './question.html',
    styleUrl: './question.scss'
})
export class Question {
    private questionService = inject(QuestionService)
    private toastService = inject(ToastService)
    private router = inject(Router)
    private authService = inject(AuthService)

    questions = signal<QuestionResponseDTO[]>([])
    loading = signal(false)
    error = signal<string | null>(null)
    selectedQuestionId = signal<string | null>(null)
    deleteModalOpen = signal(false)

    search = signal('')
    selectedDifficulty = signal('')
    selectedQuestionType = signal('')
    selectedLanguage = signal('')
    selectedPrivacy = signal('')
    selectedAuthor = signal('')

    page = signal(0)
    size = signal(10)
    totalPages = signal(0)
    totalElements = signal(0)

    difficulties = [
        { value: 'VERY_EASY', label: 'Muito fácil' },
        { value: 'EASY', label: 'Fácil' },
        { value: 'MEDIUM', label: 'Médio' },
        { value: 'HARD', label: 'Difícil' },
        { value: 'VERY_HARD', label: 'Muito difícil' }
    ]

    questionTypes = [
        { value: 'MULTIPLE_CHOICE', label: 'Múltipla escolha' },
        { value: 'ESSAY_QUESTION', label: 'Discursiva' }
    ]

    languages = [
        { value: 'ENGLISH', label: 'Inglês' },
        { value: 'SPANISH', label: 'Espanhol' },
        { value: 'FRENCH', label: 'Francês' },
        { value: 'GERMAN', label: 'Alemão' },
        { value: 'ITALIAN', label: 'Italiano' },
        { value: 'PORTUGUESE', label: 'Português' },
        { value: 'DUTCH', label: 'Holandês' },
        { value: 'ARABIC', label: 'Árabe' }
    ]

    privacies = [
        { value: '0', label: 'Públicas' },
        { value: '1', label: 'Institucionais' },
        { value: '2', label: 'Privadas por mim' }
    ]

    readonly authors = [
        { value: 'MINE', label: 'Minhas questões' },
        { value: 'OTHERS', label: 'Demais autores' }
    ]

    constructor() {
        this.fetchQuestions()
    }

    fetchQuestions(): void {
        this.loading.set(true)
        this.error.set(null)

        this.questionService.findAll({
            search: this.search(),
            difficulty: this.selectedDifficulty(),
            questionType: this.selectedQuestionType(),
            language: this.selectedLanguage(),
            privacy: this.selectedPrivacy(),
            author: this.selectedAuthor(),
            page: this.page(),
            size: this.size()
        }).subscribe({
            next: response => {
                this.questions.set(response.content)
                this.totalPages.set(response.totalPages)
                this.totalElements.set(response.totalElements)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao buscar questões:', err)
                this.error.set('Não foi possível carregar as questões.')
                this.loading.set(false)
            }
        })
    }

    searchQuestions(): void {
        this.page.set(0)
        this.fetchQuestions()
    }

    clearFilters(): void {
        this.search.set('')
        this.selectedDifficulty.set('')
        this.selectedQuestionType.set('')
        this.selectedLanguage.set('')
        this.selectedPrivacy.set('')
        this.selectedAuthor.set('')
        this.page.set(0)
        this.fetchQuestions()
    }

    nextPage(): void {
        if (this.page() < this.totalPages() - 1) {
            this.page.update(value => value + 1)
            this.fetchQuestions()
        }
    }

    previousPage(): void {
        if (this.page() > 0) {
            this.page.update(value => value - 1)
            this.fetchQuestions()
        }
    }

    createQuestion(): void {
        this.router.navigate(['/question/new'])
    }

    getDifficultyLabel(value: string): string {
        return this.difficulties.find(item => item.value === value)?.label ?? value
    }

    getQuestionTypeLabel(value: string): string {
        return this.questionTypes.find(item => item.value === value)?.label ?? value
    }

    getLanguageLabel(value: string): string {
        return this.languages.find(item => item.value === value)?.label ?? value
    }

    getPrivacyLabel(value: number): string {
        return this.privacies.find(item => Number(item.value) === value)?.label ?? 'Não informado'
    }

    viewQuestion(id: string) {
        this.router.navigate(['/question', id])
    }

    // Mesma regra do backend: só o autor, sendo professor na instituição da questão
    canManage(question: QuestionResponseDTO): boolean {
        return question.authorId === this.authService.user()?.id
            && this.authService.hasPermissionInCompany(question.companyId, Role.TEACHER)
    }

    editQuestion(question: QuestionResponseDTO) {
        this.router.navigate(['/question', question.id, 'edit'])
    }

    openDeleteModal(id: string): void {
        this.selectedQuestionId.set(id)
        this.deleteModalOpen.set(true)
    }

    closeDeleteModal(): void {
        this.deleteModalOpen.set(false)
        this.selectedQuestionId.set(null)
    }

    confirmDeleteQuestion(): void {
        const id = this.selectedQuestionId()

        if (!id) return

        this.questionService.delete(id).subscribe({
            next: () => {
                const updatedQuestions = this.questions().filter(
                    question => question.id !== id
                )

                const updatedTotal = Math.max(0, this.totalElements() - 1)
                const updatedTotalPages = Math.ceil(updatedTotal / this.size())

                this.questions.set(updatedQuestions)
                this.totalElements.set(updatedTotal)
                this.totalPages.set(updatedTotalPages)

                this.toastService.success('Questão excluída com sucesso!')

                this.closeDeleteModal()

                if (this.page() >= updatedTotalPages && updatedTotalPages > 0) {
                    this.page.set(updatedTotalPages - 1)
                    this.fetchQuestions()
                }
            },
            error: err => {
                console.error('Erro ao excluir questão:', err)

                this.toastService.error(
                    'Não foi possível excluir a questão.'
                )
            }
        })
    }
}