import { Component, inject, signal } from '@angular/core'
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatInputModule } from '@angular/material/input'
import { MatSelectModule } from '@angular/material/select'
import { LanguageDescription } from '../../../models/curriculum.model'
import {
    EssayBaseTextRequestDTO,
    EssayCategory,
    EssayCategoryDescription,
    EssayRecommendedLevel,
    EssayRecommendedLevelDescription
} from '../../../models/essay.model'
import { Language } from '../../../models/language.model'
import { AuthService } from '../../../services/api-services/auth.service'
import { EssayService } from '../../../services/api-services/essay.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { ESSAY_PRIVACY_OPTIONS } from '../essay-privacy'

// Cria e edita: com :id na rota carrega o texto e salva com PUT
@Component({
    selector: 'app-essay-base-text-form',
    standalone: true,
    imports: [ReactiveFormsModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSelectModule],
    templateUrl: './essay-base-text-form.html',
    styleUrl: './essay-base-text-form.scss'
})
export class EssayBaseTextForm {
    private readonly fb = inject(FormBuilder)
    private readonly route = inject(ActivatedRoute)
    private readonly router = inject(Router)
    private readonly essayService = inject(EssayService)
    private readonly toastService = inject(ToastService)
    private readonly authService = inject(AuthService)

    readonly baseTextId = this.route.snapshot.paramMap.get('id')
    readonly loading = signal(false)
    readonly saving = signal(false)

    readonly categories = Object.values(EssayCategory).map(value => ({ value, label: EssayCategoryDescription[value] }))
    readonly languages = Object.values(Language).map(value => ({ value, label: LanguageDescription[value] }))
    readonly levels = Object.values(EssayRecommendedLevel).map(value => ({ value, label: EssayRecommendedLevelDescription[value] }))
    readonly privacies = ESSAY_PRIVACY_OPTIONS

    readonly form = this.fb.nonNullable.group({
        title: ['', [Validators.required, Validators.maxLength(150)]],
        content: ['', [Validators.required, Validators.maxLength(6000)]],
        instructions: ['', [Validators.required, Validators.maxLength(2000)]],
        category: [EssayCategory.DAILY_LIFE, Validators.required],
        language: [Language.FRENCH, Validators.required],
        recommendedLevel: [EssayRecommendedLevel.B1_B2, Validators.required],
        minWordCount: [160, [Validators.required, Validators.min(20), Validators.max(1000)]],
        privacy: [1, Validators.required]
    })

    constructor() {
        if (this.baseTextId) this.loadBaseText(this.baseTextId)
    }

    private loadBaseText(id: string): void {
        this.loading.set(true)

        this.essayService.findBaseTextById(id).subscribe({
            next: baseText => {
                // Quem não é o autor não edita, mesmo chegando pela URL; o backend também recusa
                if (baseText.authorId !== this.authService.user()?.id) {
                    this.toastService.warning('Só o autor pode editar este texto de base.')
                    this.router.navigate(['/academy/essay/base-text'])
                    return
                }

                this.form.patchValue(baseText)
                this.loading.set(false)
            },
            error: err => {
                console.error('Erro ao carregar texto de base:', err)
                this.toastService.error('Não foi possível carregar o texto de base.')
                this.router.navigate(['/academy/essay/base-text'])
            }
        })
    }

    submit(): void {
        if (this.saving()) return

        if (this.form.invalid) {
            this.form.markAllAsTouched()
            this.toastService.warning('Preencha os campos obrigatórios.')
            return
        }

        const companyId = this.authService.currentCompany()?.companyId
        if (!companyId) {
            this.toastService.warning('Selecione uma instituição antes de salvar o texto de base.')
            return
        }

        const value = this.form.getRawValue()
        const dto: EssayBaseTextRequestDTO = {
            ...value,
            companyId,
            title: value.title.trim(),
            content: value.content.trim(),
            instructions: value.instructions.trim()
        }

        const request = this.baseTextId
            ? this.essayService.updateBaseText(this.baseTextId, dto)
            : this.essayService.createBaseText(dto)

        this.saving.set(true)

        request.subscribe({
            next: () => {
                this.saving.set(false)
                this.toastService.success(this.baseTextId ? 'Texto de base atualizado!' : 'Texto de base criado!')
                this.router.navigate(['/academy/essay/base-text'])
            },
            error: err => {
                console.error('Erro ao salvar texto de base:', err)
                this.toastService.error('Não foi possível salvar o texto de base. Tente novamente.')
                this.saving.set(false)
            }
        })
    }

    cancel(): void {
        this.router.navigate(['/academy/essay/base-text'])
    }
}
