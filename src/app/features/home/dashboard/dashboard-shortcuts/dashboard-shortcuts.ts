import { Component, input } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { RouterLink } from '@angular/router'
import { DashboardTone } from '../dashboard-visuals'

export interface DashboardShortcut {
    label: string
    description: string
    icon: string
    tone: DashboardTone
    route: string[]
}

// Linha de atalhos coloridos para as telas mais usadas a partir do dashboard.
@Component({
    selector: 'app-dashboard-shortcuts',
    standalone: true,
    imports: [MatIconModule, RouterLink],
    templateUrl: './dashboard-shortcuts.html',
    styleUrl: './dashboard-shortcuts.scss'
})
export class DashboardShortcuts {
    readonly shortcuts = input.required<DashboardShortcut[]>()
}
