import { Component, inject, PLATFORM_ID, signal } from '@angular/core'
import { isPlatformBrowser } from '@angular/common'
import { RouterLink } from '@angular/router'

type CookieConsentChoice = 'all' | 'essential'

interface StoredCookieConsent {
  readonly choice: CookieConsentChoice
  readonly decidedAt: string
}

const COOKIE_CONSENT_STORAGE_KEY = 'ploomi-cookie-consent'

@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cookie-banner.html',
  styleUrl: './cookie-banner.scss'
})
export class CookieBanner {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID))

  readonly isVisible = signal(this.isBrowser && !this.hasStoredConsent())

  saveChoice(choice: CookieConsentChoice): void {
    // Ainda não há cookies opcionais; a escolha fica registrada para quando houver
    const consent: StoredCookieConsent = { choice, decidedAt: new Date().toISOString() }

    try {
      localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(consent))
    } catch (error) {
      console.error('Não foi possível salvar a preferência de cookies', error)
    }

    this.isVisible.set(false)
  }

  private hasStoredConsent(): boolean {
    try {
      return localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) !== null
    } catch (error) {
      console.error('Não foi possível ler a preferência de cookies', error)
      return false
    }
  }
}
