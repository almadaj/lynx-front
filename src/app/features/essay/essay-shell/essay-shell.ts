import { Component, computed, inject } from '@angular/core'
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router'
import { MatIconModule } from '@angular/material/icon'
import { AuthService } from '../../../services/api-services/auth.service'
import { Role } from '../../../shared/enum/role.enum'

interface EssayTab {
    label: string
    icon: string
    route: string
    role: Role
}

// Acadêmico › Redação: uma entrada só na sidebar; as abas aparecem conforme o papel.
// Cada aba é uma rota filha com o próprio roleGuard, então esconder a aba não é a única proteção.
@Component({
    selector: 'app-essay-shell',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
    templateUrl: './essay-shell.html',
    styleUrl: './essay-shell.scss'
})
export class EssayShell {
    private readonly authService = inject(AuthService)

    private readonly tabs: EssayTab[] = [
        { label: 'Escrever', icon: 'edit', route: '/academy/essay', role: Role.STUDENT },
        { label: 'Textos de base', icon: 'library_books', route: '/academy/essay/base-text', role: Role.TEACHER },
        { label: 'Correções', icon: 'rate_review', route: '/academy/essay/review', role: Role.TEACHER }
    ]

    readonly visibleTabs = computed(() =>
        this.tabs.filter(tab => this.authService.hasPermission(tab.role))
    )
}
