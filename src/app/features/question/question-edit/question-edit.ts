
import { Component, computed, inject, signal, OnInit } from "@angular/core"
import { ActivatedRoute, Router } from "@angular/router"
import { MatIconModule } from "@angular/material/icon"
import { QuestionForm } from "../component/question-form/question-form"
import { QuestionService } from "../../../services/api-services/question.service"
import { ToastService } from "../../../shared/toaster/toast.service"
import {
    QuestionFormSubmission,
    QuestionResponseDTO,
    UpdateQuestion
} from "../../../models/question.model"
import { CompanyService } from "../../../services/api-services/company.service"
import { LanguageDescription } from "../../../models/curriculum.model"
import { CommonModal } from "../../../shared/common-modal/common-modal"

@Component({
    selector: "app-question-edit",
    standalone: true,
    imports: [QuestionForm, MatIconModule, CommonModal],
    templateUrl: "./question-edit.html",
    styleUrl: "./question-edit.scss"
})
export class QuestionEdit implements OnInit {
    private route = inject(ActivatedRoute)
    private router = inject(Router)
    private questionService = inject(QuestionService)
    private toastService = inject(ToastService)
    private companyService = inject(CompanyService)

    question = signal<QuestionResponseDTO | null>(null)
    loading = signal(true)
    saving = signal(false)
    error = signal<string | null>(null)
    pendingSubmission = signal<QuestionFormSubmission | null>(null)

    readonly pendingLanguageLabel = computed(() => {
        const language = this.pendingSubmission()?.question.language
        return language ? LanguageDescription[language] : ''
    })

    private questionId = ""

    ngOnInit(): void {
        this.questionId = this.route.snapshot.paramMap.get("id") ?? ""

        if (!this.questionId) {
            this.router.navigate(["/question"])
            return
        }

        this.loadQuestion()
    }

    loadQuestion(): void {
        this.loading.set(true)
        this.error.set(null)

        this.questionService.findById(this.questionId).subscribe({
            next: question => {
                this.question.set(question)
                this.loading.set(false)
            },
            error: err => {
                console.error("Erro ao carregar questão:", err)

                this.error.set(
                    "Não foi possível carregar os dados da questão."
                )

                this.loading.set(false)
            }
        })
    }

    onValidationFailed(): void {
        this.toastService.warning(
            "Preencha os campos obrigatórios e verifique as alternativas."
        )
    }

    // Idioma fora da matriz curricular não impede a edição, apenas pede confirmação.
    // Só pergunta quando o idioma foi alterado, para não repetir o aviso em questões antigas.
    onSubmitted(data: QuestionFormSubmission): void {
        if (this.saving()) return

        if (data.question.language === this.question()?.language) {
            this.updateQuestion(data)
            return
        }

        this.saving.set(true)

        this.companyService.isLanguageOutsideCurriculum(
            data.question.companyId,
            data.question.language
        ).subscribe(isOutsideCurriculum => {
            this.saving.set(false)

            if (isOutsideCurriculum) {
                this.pendingSubmission.set(data)
                return
            }

            this.updateQuestion(data)
        })
    }

    confirmOutsideCurriculum(): void {
        const data = this.pendingSubmission()
        this.pendingSubmission.set(null)

        if (data) this.updateQuestion(data)
    }

    closeCurriculumWarning(): void {
        this.pendingSubmission.set(null)
    }

    private updateQuestion(data: QuestionFormSubmission): void {
        if (this.saving()) return

        this.saving.set(true)

        const dto: UpdateQuestion = {
            privacy: data.question.privacy,
            questionType: data.question.questionType,
            difficulty: data.question.difficulty,
            header: data.question.header.trim() || null,
            body: data.question.body,
            footer: data.question.footer.trim() || null,
            expectedAnswer: data.question.expectedAnswer.trim() || null,
            language: data.question.language,
            alternatives: data.alternatives
        }

        this.questionService.update(this.questionId, dto).subscribe({
            next: () => {
                this.saving.set(false)

                this.toastService.success(
                    "Questão atualizada com sucesso!"
                )

                this.router.navigate(["/question", this.questionId])
            },
            error: err => {
                console.error("Erro ao atualizar questão:", err)

                this.toastService.error(
                    "Não foi possível atualizar a questão. Tente novamente."
                )

                this.saving.set(false)
            }
        })
    }

    goBack(): void {
        this.router.navigate(["/question", this.questionId])
    }

    cancel(): void {
        this.router.navigate(["/question"])
    }
}
