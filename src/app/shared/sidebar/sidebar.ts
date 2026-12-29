import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { NavigationEnd, Router, RouterLink, RouterModule } from '@angular/router';
import { filter } from 'rxjs';
import { MatIcon } from "@angular/material/icon";
import { AuthService } from '../../services/api-services/auth.service';
import { NotificationService } from '../../services/api-services/notification.service';
import { Role } from '../enum/role.enum';

interface MenuItem {
  label: string
  icon?: string
  route?: string
  children?: MenuItem[],
  role?: Role[]
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterModule, MatIcon],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss', './sidebar-submenu.scss'],
  host: {
    '[class.compact]': 'isCompact()',
    '(document:keydown.escape)': 'closeIfCompact()',
  },
})
export class Sidebar {
  // Mesmo valor de $breakpoint-md em _tokens.scss
  private static readonly compactQuery = '(max-width: 900px)'

  isOpen = signal<boolean>(true)
  // Em telas menores a sidebar abre sobreposta ao conteúdo em vez de empurrá-lo
  readonly isCompact = signal<boolean>(false)

  constructor(
    private router: Router,
  ) {
    inject(BreakpointObserver)
      .observe(Sidebar.compactQuery)
      .pipe(takeUntilDestroyed())
      .subscribe(state => {
        this.isCompact.set(state.matches)
        this.isOpen.set(!state.matches)
      })

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(event => {
        this.closeIfCompact()
        this.expandActiveSubmenu(event.urlAfterRedirects)
      })

    this.expandActiveSubmenu(this.router.url)
  }

  // Labels dos itens com subitens abertos
  readonly expandedSubmenus = signal<ReadonlySet<string>>(new Set())

  private readonly notificationService = inject(NotificationService)
  private readonly authService = inject(AuthService)

  readonly user = this.authService.user
  readonly unreadCount = this.notificationService.unreadCount

  get initials(): string {
    const name = this.user()?.name?.trim()

    if (!name) {
      return '?'
    }

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase()
  }

  menu = signal<MenuItem[]>([
    {
      label: 'Dashboard',
      route: '/dashboard',
      icon: 'dashboard'
    },
    {
      label: 'Acadêmico',
      icon: 'school',
      role: [Role.STUDENT],
      children: [
        { label: 'Redação', route: '/academy/essay' },
        //   { label: 'Turmas', route: '/dashboard/turmas' },
        //   { label: 'Disciplinas', route: '/dashboard/disciplinas' },
        //   { label: 'Avaliações', route: '/dashboard/avaliacoes' }
        //   { label: 'Questões', route: '/question' }
      ]
    },
    {
      label: "Minha Instituição",
      route: "/my-company",
      icon: 'store',
      role: [Role.STUDENT]
    },
    {
      label: "Turmas",
      route: "/classes",
      icon: 'book',
      role: [Role.STUDENT]
    },
    {
      label: "Questões",
      route: "/question",
      icon: 'poll',
      role: [Role.TEACHER]
    },
    {
      label: "Acessos",
      route: "/access-code",
      icon: 'fingerprint',
      role: [Role.HEADTEACHER]
    },
  ]);

  hasAccess(roles?: Role[]): boolean {
    return !roles || roles.some(role => this.authService.hasPermission(role))
  }

  isSubmenuExpanded(label: string): boolean {
    return this.expandedSubmenus().has(label)
  }

  // Com a sidebar recolhida os subitens não aparecem, então o clique abre a sidebar já com o grupo aberto
  toggleSubmenu(label: string): void {
    if (!this.isOpen()) {
      this.open()
      this.expandSubmenu(label)
      return
    }

    if (this.isSubmenuExpanded(label)) {
      this.expandedSubmenus.update(current => new Set([...current].filter(item => item !== label)))
    } else {
      this.expandSubmenu(label)
    }
  }

  private expandSubmenu(label: string): void {
    this.expandedSubmenus.update(current => new Set(current).add(label))
  }

  // Abre o grupo quando a rota atual é de um dos subitens, para o item ativo ficar visível
  private expandActiveSubmenu(url: string): void {
    const activeParent = this.menu().find(item =>
      item.children?.some(child => child.route && url.startsWith(child.route))
    )

    if (activeParent) {
      this.expandSubmenu(activeParent.label)
    }
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  closeIfCompact(): void {
    if (this.isCompact()) {
      this.close()
    }
  }

  toggle(): void {
    this.isOpen.update(value => !value);
  }

  logout(): void {
    this.authService.logout();
  }
}
