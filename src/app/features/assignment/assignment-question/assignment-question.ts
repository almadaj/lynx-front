import { Component, computed, input, output } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { AssignmentAlternativeDTO, AssignmentItemDTO } from '../../../models/assignment.model'
import { QuestionType } from '../../../shared/enum/question-type.enum'

type AlternativeState = 'correct' | 'wrong' | 'chosen' | 'idle'

/**
 * Enunciado e alternativas de uma questão da lista. O gabarito só aparece quando o backend o envia
 * (isCorrect e expectedAnswer preenchidos). Controles extras (resposta aberta, correção) entram por ng-content.
 */
@Component({
    selector: 'app-assignment-question',
    imports: [MatIconModule],
    templateUrl: './assignment-question.html',
    styleUrl: './assignment-question.scss'
})
export class AssignmentQuestion {
    readonly item = input.required<AssignmentItemDTO>()
    // Alternativa marcada pelo aluno; por padrão, a da resposta salva
    readonly chosenAlternativeId = input<string | null | undefined>(undefined)
    readonly selectable = input(false)
    readonly showNumber = input(true)
    readonly select = output<string>()

    readonly isMultipleChoice = computed(() => this.item().questionType === QuestionType.MULTIPLE_CHOICE)

    readonly chosenId = computed(() => {
        const chosen = this.chosenAlternativeId()
        return chosen !== undefined ? chosen : this.item().answer?.selectedAlternativeId ?? null
    })

    readonly alternatives = computed(() =>
        [...this.item().alternatives].sort((a, b) => a.altOrder - b.altOrder)
    )

    letter(index: number): string {
        return String.fromCharCode(65 + index)
    }

    state(alternative: AssignmentAlternativeDTO): AlternativeState {
        const chosen = this.chosenId() === alternative.id

        if (alternative.isCorrect === true) return 'correct'
        if (chosen && alternative.isCorrect === false) return 'wrong'
        if (chosen) return 'chosen'
        return 'idle'
    }

    icon(state: AlternativeState): string | null {
        switch (state) {
            case 'correct': return 'check_circle'
            case 'wrong': return 'cancel'
            case 'chosen': return 'radio_button_checked'
            default: return null
        }
    }

    choose(alternative: AssignmentAlternativeDTO): void {
        if (this.selectable()) this.select.emit(alternative.id)
    }
}
