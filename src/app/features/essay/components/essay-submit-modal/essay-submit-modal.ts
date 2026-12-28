import { Component, computed, input, linkedSignal, output } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { MatIconModule } from '@angular/material/icon'
import { LanguageDescription } from '../../../../models/curriculum.model'
import { CertificationProfileSummaryDTO } from '../../../../models/essay.model'
import { Language } from '../../../../models/language.model'
import { CommonModal } from '../../../../shared/common-modal/common-modal'

export interface EssaySubmitOptions {
    profileCode: string
    feedbackLanguage: Language
    requestTeacherReview: boolean
}

// Confirma o envio: grade da certificação, idioma do feedback e pedido de correção por um professor
@Component({
    selector: 'app-essay-submit-modal',
    standalone: true,
    imports: [FormsModule, MatIconModule, CommonModal],
    templateUrl: './essay-submit-modal.html',
    styleUrl: './essay-submit-modal.scss'
})
export class EssaySubmitModal {
    readonly isOpen = input(false)
    readonly profiles = input.required<CertificationProfileSummaryDTO[]>()
    readonly essayLanguage = input.required<Language>()
    readonly wordCount = input.required<number>()
    readonly minWordCount = input.required<number>()
    readonly remainingEssays = input<number | null>(null)
    readonly sending = input(false)

    readonly closed = output<void>()
    readonly submitted = output<EssaySubmitOptions>()

    readonly languages = Object.values(Language).map(value => ({ value, label: LanguageDescription[value] }))

    // Padrões que o aluno pode trocar: primeira certificação do idioma e feedback no idioma da redação
    readonly profileCode = linkedSignal(() => this.profiles()[0]?.code ?? '')
    readonly feedbackLanguage = linkedSignal(() => this.essayLanguage())
    readonly requestTeacherReview = linkedSignal(() => {
        this.isOpen()
        return false
    })

    readonly belowMinimum = computed(() => this.wordCount() < this.minWordCount())
    readonly quotaExhausted = computed(() => this.remainingEssays() === 0)

    readonly canSubmit = computed(() =>
        !!this.profileCode() && !this.sending() && !this.quotaExhausted() && this.wordCount() > 0 && !this.belowMinimum()
    )

    submit(): void {
        if (!this.canSubmit()) return

        this.submitted.emit({
            profileCode: this.profileCode(),
            feedbackLanguage: this.feedbackLanguage(),
            requestTeacherReview: this.requestTeacherReview()
        })
    }
}
