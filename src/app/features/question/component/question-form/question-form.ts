
import {
    Component,
    EventEmitter,
    Input,
    Output,
    OnChanges,
    SimpleChanges,
    inject,
    signal
} from "@angular/core"
import {
    AbstractControl,
    FormArray,
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    ValidationErrors,
    Validators
} from "@angular/forms"
import {
    ClassifyQuestionRequest,
    ClassifyQuestionResponse,
    QuestionFormSubmission,
    QuestionResponseDTO,
    RegisterAlternativeDTO,
    RegisterQuestionDTO
} from "../../../../models/question.model"
import { Difficulty } from "../../../../shared/enum/difficulty.enum"
import { getRateLimitMessage, isRateLimitError } from "../../../../shared/common-functions/rate-limit"
import { QuestionType } from "../../../../shared/enum/question-type.enum"
import { Language } from "../../../../models/language.model"
import { MatIconModule } from "@angular/material/icon"
import { MatTooltipModule } from '@angular/material/tooltip'
import { UserService } from "../../../../services/api-services/user.service"
import { UserCompany } from "../../../../models/user.model"
import { QuestionClassificationService } from "../../../../services/ia-integration/question-classification.service"
import { QuestionClassificationModal } from "../ question-classification-modal/ question-classification-modal"
import { ToastService } from "../../../../shared/toaster/toast.service"

type AlternativeForm = FormGroup<{
    alternativeText: FormControl<string>
    correct: FormControl<boolean>
}>

@Component({
    selector: "app-question-form",
    standalone: true,
    imports: [
        ReactiveFormsModule,
        MatIconModule,
        MatTooltipModule,
        QuestionClassificationModal
    ],
    templateUrl: "./question-form.html",
    styleUrl: "./question-form.scss"
})

export class QuestionForm implements OnChanges {
    private fb = inject(FormBuilder)
    private userService = inject(UserService)
    private classificationService = inject(QuestionClassificationService)
    private toastService = inject(ToastService)

    @Input() initialData?: QuestionResponseDTO
    @Input() loading = false
    @Output() submitted = new EventEmitter<QuestionFormSubmission>()
    @Output() cancelled = new EventEmitter<void>()
    @Output() validationFailed = new EventEmitter<void>()

    readonly difficulties = Object.values(Difficulty)
    readonly questionTypes = Object.values(QuestionType)
    readonly languages = Object.values(Language)
    classifying = signal(false)
    classificationResult = signal<ClassifyQuestionResponse | null>(null)
    classificationError = signal<string | null>(null)
    companies = signal<UserCompany[]>([])
    selectedCompany = signal<UserCompany | null>(null)

    constructor() {
        this.fetchCompanyInfo()
        this.form.get("questionType")?.valueChanges.subscribe(() => {
            this.alternatives.updateValueAndValidity()
        })
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['initialData'] && this.initialData) {
            this.populateForm(this.initialData)
        }
    }

    private populateForm(data: QuestionResponseDTO): void {
        this.form.patchValue({
            companyId: data.companyId,
            privacy: data.privacy,
            questionType: data.questionType,
            difficulty: data.difficulty,
            header: data.header ?? '',
            body: data.body ?? '',
            footer: data.footer ?? '',
            expectedAnswer: data.expectedAnswer ?? '',
            language: data.language
        })

        this.alternatives.clear()

        for (const alternative of data.alternatives ?? []) {
            this.alternatives.push(
                this.fb.group({
                    alternativeText: this.fb.nonNullable.control(
                        alternative.alternativeText,
                        Validators.required
                    ),
                    correct: this.fb.nonNullable.control(
                        alternative.correct
                    )
                })
            )
        }
        this.alternatives.updateValueAndValidity()
    }

    private alternativesValidator = (control: AbstractControl): ValidationErrors | null => {
        const questionType = control.parent?.get("questionType")?.value

        if (questionType !== QuestionType.MULTIPLE_CHOICE) {
            return null
        }

        const alternatives = (control as FormArray).controls

        const filledAlternatives = alternatives.filter(
            alternative => !!alternative.get("alternativeText")?.value?.trim()
        )

        const correctAlternatives = filledAlternatives.filter(
            alternative => alternative.get("correct")?.value === true
        )

        if (filledAlternatives.length < 2) {
            return { minAlternatives: true }
        }

        if (correctAlternatives.length !== 1) {
            return { exactlyOneCorrect: true }
        }

        return null
    }

    readonly form = this.fb.group({
        companyId: ["", Validators.required],
        privacy: [0, Validators.required],
        questionType: [QuestionType.MULTIPLE_CHOICE, Validators.required],
        difficulty: [Difficulty.MEDIUM, Validators.required],
        header: [""],
        body: ["", Validators.required],
        footer: [""],
        expectedAnswer: [""],
        language: [Language.PORTUGUESE, Validators.required],
        alternatives: this.createAlternativesArray()
    })

    get alternatives(): FormArray<AlternativeForm> {
        return this.form.get("alternatives") as FormArray<AlternativeForm>
    }

    get isMultipleChoice(): boolean {
        return this.form.get("questionType")?.value === QuestionType.MULTIPLE_CHOICE
    }

    get canClassify(): boolean {
        const body = this.form.get('body')?.value?.trim()

        if (!body) return false

        if (this.isMultipleChoice) {
            const filledAlternatives = this.alternatives.controls.filter(
                control => control.get('alternativeText')?.value?.trim()
            )

            return filledAlternatives.length >= 2
        }

        return !!this.form.get('expectedAnswer')?.value?.trim()
    }

    private createAlternativesArray(): FormArray<AlternativeForm> {
        return this.fb.array<AlternativeForm>([], {
            validators: [this.alternativesValidator]
        })
    }

    fetchCompanyInfo(): void {
        this.userService.findMyInfo().subscribe({
            next: user => {
                this.companies.set(user.companies)

                const company = user.companies[0] ?? null
                this.selectedCompany.set(company)

                if (company && !this.initialData) {
                    this.form.patchValue({
                        companyId: company.companyId
                    })
                }
            }
        })
    }

    onCompanyChange(companyId: string): void {
        const company = this.companies().find(
            company => company.companyId === companyId
        ) ?? null

        this.selectedCompany.set(company)
    }

    addAlternative(): void {
        const alternative: AlternativeForm = this.fb.group({
            alternativeText: this.fb.nonNullable.control("", Validators.required),
            correct: this.fb.nonNullable.control(false)
        })

        this.alternatives.push(alternative)
    }

    private buildClassificationRequest(): ClassifyQuestionRequest {
        const { header, body, footer, expectedAnswer } = this.form.getRawValue()

        const statement = [header, body, footer]
            .filter(value => value?.trim())
            .join("\n\n")

        const alternatives = this.isMultipleChoice
            ? this.alternatives.controls
                .map(control => control.get("alternativeText")?.value?.trim())
                .filter((value): value is string => !!value)
            : []

        const correctAlternative = this.isMultipleChoice
            ? this.alternatives.controls.find(
                control => control.get("correct")?.value === true
            )
            : null

        return {
            statement,
            expectedAnswer: this.isMultipleChoice
                ? correctAlternative?.get("alternativeText")?.value?.trim() ?? ""
                : expectedAnswer ?? "",
            alternatives
        }
    }

    classifyWithAI(): void {
        if (!this.canClassify || this.classifying()) return

        this.classifying.set(true)
        this.classificationError.set(null)
        this.classificationResult.set(null)

        const request = this.buildClassificationRequest()

        this.classificationService.classify(request).subscribe({
            next: result => {
                this.classificationResult.set(result)
                this.classifying.set(false)
            },
            error: err => {
                console.error('Erro ao classificar questão:', err)
                this.classificationError.set(
                    isRateLimitError(err)
                        ? getRateLimitMessage(err)
                        : 'Não foi possível classificar a questão. Tente novamente.'
                )
                this.classifying.set(false)
            }
        })
    }

    setCorrectAlternative(index: number): void {
        this.alternatives.controls.forEach((control, i) => {
            control.get('correct')?.setValue(i === index)
        })
    }

    getAlternativeLabel(index: number): string {
        return String.fromCharCode(65 + index)
    }

    removeAlternative(index: number): void {
        this.alternatives.removeAt(index)
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched()
            this.validationFailed.emit()
            return
        }

        const { alternatives, ...questionData } = this.form.getRawValue()

        const alternativesData: RegisterAlternativeDTO[] = this.isMultipleChoice
            ? alternatives.map((alternative, index) => ({
                altOrder: index + 1,
                alternativeText: alternative.alternativeText.trim(),
                isCorrect: alternative.correct
            }))
            : []

        this.submitted.emit({
            question: questionData as RegisterQuestionDTO,
            alternatives: alternativesData
        })
    }
}
