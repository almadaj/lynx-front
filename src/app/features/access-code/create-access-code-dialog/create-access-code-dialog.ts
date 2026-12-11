import { Component, inject, signal } from '@angular/core'
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog'
import { MatButtonModule } from '@angular/material/button'
import { MatCheckboxModule } from '@angular/material/checkbox'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatInputModule } from '@angular/material/input'
import { MatRadioModule } from '@angular/material/radio'
import { MatIconModule } from '@angular/material/icon'
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar'
import { Clipboard, ClipboardModule } from '@angular/cdk/clipboard'
import { AccessCodeResponseDTO, CreateCodeDTO } from '../../../models/accessCode.model'
import { AccessCodeRole } from '../../../shared/enum/access-code-role.enum'
import { AccessCodeService } from '../../../services/api-services/access-code.service'

@Component({
    selector: 'app-create-access-code-dialog',
    standalone: true,
    imports: [
        MatDialogModule,
        MatButtonModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatInputModule,
        MatRadioModule,
        MatIconModule,
        MatSnackBarModule,
        ClipboardModule
    ],
    templateUrl: './create-access-code-dialog.html',
    styleUrl: './create-access-code-dialog.scss'
})
export class CreateAccessCodeDialog {
    private readonly dialogRef = inject(MatDialogRef<CreateAccessCodeDialog>)
    private readonly accessCodeService = inject(AccessCodeService)
    private readonly clipboard = inject(Clipboard)
    private readonly snackBar = inject(MatSnackBar)

    readonly AccessCodeRole = AccessCodeRole

    readonly role = signal<AccessCodeRole>(AccessCodeRole.STUDENT)
    readonly noExpiration = signal(false)
    readonly expiresAt = signal('')
    readonly loading = signal(false)
    readonly errorMessage = signal('')
    readonly createdCode = signal<AccessCodeResponseDTO | null>(null)

    readonly today = this.getLocalDate()

    private getLocalDate(): string {
        const date = new Date()
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${year}-${month}-${day}`
    }

    onDateChange(event: Event): void {
        const input = event.target as HTMLInputElement
        this.expiresAt.set(input.value)
        this.errorMessage.set('')
    }

    createCode(): void {
        if (this.loading() || this.createdCode()) return

        if (!this.noExpiration() && !this.expiresAt()) {
            this.errorMessage.set('Selecione uma data de validade ou marque a opção sem prazo.')
            return
        }

        if (!this.noExpiration() && this.expiresAt() < this.today) {
            this.errorMessage.set('A data de validade não pode estar no passado.')
            return
        }

        const expiresAt = this.noExpiration()
            ? null
            : new Date(`${this.expiresAt()}T23:59:59`).toISOString()

        const dto: CreateCodeDTO = {
            role: this.role(),
            expiresAt
        }

        this.loading.set(true)
        this.errorMessage.set('')

        this.accessCodeService.create(dto).subscribe({
            next: code => {
                this.createdCode.set(code)
                this.loading.set(false)
            },
            error: () => {
                this.errorMessage.set('Não foi possível gerar o código. Tente novamente.')
                this.loading.set(false)
            }
        })
    }

    copyCode(): void {
        const code = this.createdCode()?.code

        if (!code) return

        if (this.clipboard.copy(code)) {
            this.snackBar.open('Código copiado!', 'Fechar', {
                duration: 2500
            })
        }
    }

    close(): void {
        this.dialogRef.close(this.createdCode())
    }
}