import { Component, inject } from '@angular/core'
import { ViewportScroller } from '@angular/common'
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router'
import { LandingFooter } from '../landing/landing-footer/landing-footer'
import { COMPANY_INFO } from '../../shared/constants/company-info'

export type LegalDocument = 'privacy' | 'terms' | 'cookies'

interface LegalDocumentLink {
  readonly id: LegalDocument
  readonly label: string
  readonly path: string
}

@Component({
  selector: 'app-legal-page',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LandingFooter],
  templateUrl: './legal-page.html',
  styleUrl: './legal-page.scss'
})
export class LegalPage {
  private readonly route = inject(ActivatedRoute)

  readonly company = COMPANY_INFO
  readonly document = this.route.snapshot.data['document'] as LegalDocument

  readonly documents: readonly LegalDocumentLink[] = [
    { id: 'privacy', label: 'Política de Privacidade', path: '/privacy-policy' },
    { id: 'terms', label: 'Termos de Uso', path: '/terms-of-use' },
    { id: 'cookies', label: 'Política de Cookies', path: '/cookie-policy' }
  ]

  readonly currentTitle = this.documents.find(item => item.id === this.document)?.label ?? ''

  constructor() {
    // O roteador não restaura o scroll, então a página abriria no meio quando acessada pelo rodapé
    inject(ViewportScroller).scrollToPosition([0, 0])
  }
}
