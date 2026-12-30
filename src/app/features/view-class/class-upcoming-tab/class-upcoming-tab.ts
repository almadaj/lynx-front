import { Component, input } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'

// Estado "Em breve" das abas da turma cujos conceitos ainda não existem no sistema
@Component({
    selector: 'app-class-upcoming-tab',
    imports: [MatIconModule],
    templateUrl: './class-upcoming-tab.html',
    styleUrl: './class-upcoming-tab.scss',
})
export class ClassUpcomingTab {
    readonly icon = input.required<string>()
    readonly title = input.required<string>()
    readonly description = input.required<string>()
}
