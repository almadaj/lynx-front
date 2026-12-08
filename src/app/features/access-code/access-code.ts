import { Component, inject, signal } from '@angular/core'
import { DatePipe } from '@angular/common'
import { Clipboard, ClipboardModule } from '@angular/cdk/clipboard'
import { MatButtonModule } from '@angular/material/button'
import { MatCardModule } from '@angular/material/card'
import { MatChipsModule } from '@angular/material/chips'
import { MatDividerModule } from '@angular/material/divider'
import { MatIcon, MatIconModule } from '@angular/material/icon'
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar'
import { AccessCodeResponseDTO } from '../../models/accessCode.model'
import { AccessCodeRole } from '../../shared/enum/access-code-role.enum'
import { AccessCodeService } from '../../services/api-services/access-code.service'
import { MatTooltipModule } from '@angular/material/tooltip'
import { MatDialog } from '@angular/material/dialog'
import { CreateAccessCodeDialog } from './create-access-code-dialog/create-access-code-dialog'

@Component({
    selector: 'app-access-code',
    standalone: true,
    imports: [
        DatePipe,
        ClipboardModule,
        MatButtonModule,
        MatCardModule,
        MatChipsModule,
        MatDividerModule,
        MatIconModule,
        MatIcon,
        MatTooltipModule,
        MatProgressSpinnerModule,
        MatSnackBarModule
    ],
    templateUrl: './access-code.html',
    styleUrl: './access-code.scss'
})
export class AccessCodeComponent {
    private readonly dialog = inject(MatDialog)
    private readonly accessCodeService = inject(AccessCodeService)
    private readonly clipboard = inject(Clipboard)
    private readonly snackBar = inject(MatSnackBar)

    readonly codes = signal<AccessCodeResponseDTO[]>([])
    readonly loading = signal(false)
    readonly error = signal(false)
    readonly revokingId = signal<string | null>(null)

    readonly AccessCodeRole = AccessCodeRole

    constructor() {
        this.loadCodes()
    }

    loadCodes(): void {
        this.loading.set(true)
        this.error.set(false)

        this.accessCodeService.listAll().subscribe({
            next: codes => {
                this.codes.set(codes)
                this.loading.set(false)
            },
            error: () => {
                this.error.set(true)
                this.loading.set(false)
            }
        })
    }

    copyCode(code: string): void {
        const copied = this.clipboard.copy(code)

        if (copied) {
            this.snackBar.open(
                'Código copiado!',
                'Fechar',
                { duration: 2500 }
            )
        }
    }

    revokeCode(accessCodeId: string): void {
        this.revokingId.set(accessCodeId)

        this.accessCodeService.revokeCode(accessCodeId).subscribe({
            next: updatedCode => {
                this.codes.update(codes =>
                    codes.map(code =>
                        code.id === updatedCode.id ? updatedCode : code
                    )
                )

                this.revokingId.set(null)

                this.snackBar.open(
                    'Código revogado com sucesso!',
                    'Fechar',
                    { duration: 3000 }
                )
            },
            error: () => {
                this.revokingId.set(null)

                this.snackBar.open(
                    'Não foi possível revogar o código.',
                    'Fechar',
                    { duration: 3000 }
                )
            }
        })
    }

    getStatus(code: AccessCodeResponseDTO): string {
        if (!code.active) return 'Revogado'

        if (code.expiresAt && new Date(code.expiresAt) <= new Date()) {
            return 'Expirado'
        }

        return 'Ativo'
    }

    getStatusClass(code: AccessCodeResponseDTO): string {
        const status = this.getStatus(code)

        if (status === 'Ativo') return 'status-active'
        if (status === 'Expirado') return 'status-expired'

        return 'status-revoked'
    }

    getRoleLabel(role: AccessCodeRole): string {
        return role === AccessCodeRole.STUDENT ? 'Aluno' : 'Professor'
    }

    get activeCount(): number {
        return this.codes().filter(code => this.getStatus(code) === 'Ativo').length
    }

    openCreateDialog(): void {
        const dialogRef = this.dialog.open(CreateAccessCodeDialog, {
            width: '480px',
            maxWidth: 'calc(100vw - 32px)',
            disableClose: true,
            autoFocus: false
        })

        dialogRef.afterClosed().subscribe(createdCode => {
            if (!createdCode) return

            this.codes.update(codes => [createdCode, ...codes])
        })
    }
}