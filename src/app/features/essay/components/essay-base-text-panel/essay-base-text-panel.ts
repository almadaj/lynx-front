import { Component, input, output } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { LanguageDescription } from '../../../../models/curriculum.model'
import {
    EssayBaseTextResponseDTO,
    EssayCategoryDescription,
    EssayRecommendedLevelDescription
} from '../../../../models/essay.model'

// Texto de base ao lado do editor; recolhido, mostra só o botão para abrir de novo
@Component({
    selector: 'app-essay-base-text-panel',
    standalone: true,
    imports: [MatIconModule],
    templateUrl: './essay-base-text-panel.html',
    styleUrl: './essay-base-text-panel.scss',
    host: {
        '[class.collapsed]': 'collapsed()'
    }
})
export class EssayBaseTextPanel {
    readonly baseText = input.required<EssayBaseTextResponseDTO>()
    readonly collapsed = input(false)

    readonly toggle = output<void>()

    readonly categoryLabels = EssayCategoryDescription
    readonly languageLabels = LanguageDescription
    readonly levelLabels = EssayRecommendedLevelDescription
}
