import { isPlatformBrowser } from '@angular/common'
import { inject, Injectable, PLATFORM_ID } from '@angular/core'
import { EssayDraft } from '../../models/essay.model'
import { AuthService } from '../../services/api-services/auth.service'

const STORAGE_PREFIX = 'ploomi.essay-draft'

// Rascunho da redação neste navegador, por usuário e texto de base.
// Fica só no aparelho do aluno; se depois precisar valer entre aparelhos, este service passa a chamar a API.
// O armazenamento pode estar bloqueado (aba anônima, dados limpos), então toda leitura e escrita é protegida.
@Injectable({
    providedIn: 'root'
})
export class EssayDraftService {
    private readonly authService = inject(AuthService)
    private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID))

    load(baseTextId: string): EssayDraft | null {
        if (!this.isBrowser) return null

        try {
            const stored = localStorage.getItem(this.key(baseTextId))
            return stored ? JSON.parse(stored) as EssayDraft : null
        } catch {
            return null
        }
    }

    has(baseTextId: string): boolean {
        return !!this.load(baseTextId)?.text.trim()
    }

    save(baseTextId: string, draft: Omit<EssayDraft, 'updatedAt'>): EssayDraft | null {
        if (!this.isBrowser) return null

        const saved: EssayDraft = { ...draft, updatedAt: new Date().toISOString() }

        try {
            localStorage.setItem(this.key(baseTextId), JSON.stringify(saved))
            return saved
        } catch {
            return null
        }
    }

    clear(baseTextId: string): void {
        if (!this.isBrowser) return

        try {
            localStorage.removeItem(this.key(baseTextId))
        } catch {
            // Sem acesso ao armazenamento não há rascunho para remover
        }
    }

    private key(baseTextId: string): string {
        return `${STORAGE_PREFIX}.${this.authService.user()?.id ?? 'anonymous'}.${baseTextId}`
    }
}
