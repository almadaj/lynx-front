import { Component, EventEmitter, inject, Input, OnChanges, Output, signal, SimpleChanges } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { CommonModal } from '../../../shared/common-modal/common-modal'
import { UserResponseDTO, UserUpdateRequestDTO } from '../../../models/user.model'
import { UserService } from '../../../services/api-services/user.service'
import { ToastService } from '../../../shared/toaster/toast.service'

type ProfileFormControlName = 'name' | 'email' | 'birth' | 'currentPassword'

const ERROR_MESSAGES: Record<ProfileFormControlName, Record<string, string>> = {
  name: {
    required: 'O nome é obrigatório',
    minlength: 'O nome deve ter pelo menos 3 caracteres'
  },
  email: {
    required: 'O e-mail é obrigatório',
    email: 'E-mail inválido'
  },
  birth: {
    required: 'Informe sua data de nascimento'
  },
  currentPassword: {
    required: 'Informe sua senha atual para alterar o e-mail'
  }
}

@Component({
  selector: 'app-profile-edit-modal',
  imports: [CommonModal, ReactiveFormsModule],
  templateUrl: './profile-edit-modal.html',
  styleUrl: './profile-edit-modal.scss',
})
export class ProfileEditModal implements OnChanges {
  private readonly userService = inject(UserService)
  private readonly toastService = inject(ToastService)

  @Input() isOpen = false
  @Input() user: UserResponseDTO | null = null
  @Output() close = new EventEmitter<void>()
  @Output() saved = new EventEmitter<UserResponseDTO>()

  readonly isSubmitting = signal<boolean>(false)

  readonly maxBirthDate = new Date().toISOString().split('T')[0]

  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)]
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    birth: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    currentPassword: new FormControl('', {
      nonNullable: true
    }),
  })

  constructor() {
    // The current password is only required when the e-mail changes
    this.form.controls.email.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.updatePasswordRequirement())
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen) {
      this.resetForm()
    }
  }

  emailChanged(): boolean {
    // Mirrors the backend, which compares the trimmed e-mail case-sensitively
    const currentEmail = this.user?.email?.trim() ?? ''
    const newEmail = this.form.controls.email.value.trim()

    return newEmail !== currentEmail
  }

  errorFor(controlName: ProfileFormControlName): string | null {
    const control = this.form.controls[controlName]

    if (!control.touched || control.valid) {
      return null
    }

    const errorKey = Object.keys(control.errors ?? {})[0]
    return ERROR_MESSAGES[controlName][errorKey] ?? null
  }

  closeModal(): void {
    this.close.emit()
  }

  save(): void {
    if (!this.user || this.isSubmitting()) {
      return
    }

    this.form.markAllAsTouched()

    if (this.form.invalid) {
      return
    }

    const value = this.form.getRawValue()

    const dto: UserUpdateRequestDTO = {
      name: value.name.trim(),
      email: value.email.trim(),
      birth: value.birth,
      ...(this.emailChanged() && { currentPassword: value.currentPassword })
    }

    this.isSubmitting.set(true)

    this.userService.updateOwnInfo(dto).subscribe({
      next: updatedUser => {
        this.isSubmitting.set(false)
        this.toastService.success('Dados pessoais atualizados.')
        this.saved.emit(updatedUser)
      },
      error: err => {
        this.isSubmitting.set(false)
        this.toastService.error(err?.error?.message ?? 'Não foi possível atualizar seus dados.')
      }
    })
  }

  private updatePasswordRequirement(): void {
    const passwordControl = this.form.controls.currentPassword

    if (this.emailChanged()) {
      passwordControl.setValidators(Validators.required)
    } else {
      passwordControl.clearValidators()
      passwordControl.setValue('', { emitEvent: false })
    }

    passwordControl.updateValueAndValidity({ emitEvent: false })
  }

  private resetForm(): void {
    const user = this.user

    this.form.reset({
      name: user?.name ?? '',
      email: user?.email ?? '',
      birth: user?.birth?.slice(0, 10) ?? '',
      currentPassword: ''
    })
    this.updatePasswordRequirement()
  }
}
