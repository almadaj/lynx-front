import { Component, EventEmitter, inject, Input, OnChanges, Output, signal, SimpleChanges } from '@angular/core'
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms'
import { MatCheckboxModule } from '@angular/material/checkbox'
import { CommonModal } from '../../../shared/common-modal/common-modal'
import { CompanyResponseDTO, UpdateCompanyDTO } from '../../../models/company.model'
import { CompanyService } from '../../../services/api-services/company.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { CnpjFormatter } from '../../../shared/common-functions/shared.functions'

const PHONE_PATTERN = /^[\d\s()+-]*$/
const CNPJ_PATTERN = /^[\d./-]*$/

function cnpjLengthValidator(control: AbstractControl<string>): ValidationErrors | null {
  const digits = CnpjFormatter.unformat(control.value ?? '')

  if (!digits) {
    return null
  }

  return digits.length === 14 ? null : { cnpjLength: true }
}

type CompanyFormControlName = 'publicName' | 'companyName' | 'email' | 'phone' | 'cnpj'

const ERROR_MESSAGES: Record<CompanyFormControlName, Record<string, string>> = {
  publicName: {
    required: 'O nome público é obrigatório',
    maxlength: 'O nome público deve ter no máximo 150 caracteres'
  },
  companyName: {
    required: 'A razão social é obrigatória',
    maxlength: 'A razão social deve ter no máximo 255 caracteres'
  },
  email: {
    required: 'O email é obrigatório',
    email: 'Email inválido'
  },
  phone: {
    pattern: 'Use apenas números, espaços, parênteses, + e -',
    maxlength: 'O telefone deve ter no máximo 20 caracteres'
  },
  cnpj: {
    required: 'O CNPJ é obrigatório',
    pattern: 'Use apenas números, pontos, barra e hífen',
    cnpjLength: 'O CNPJ deve conter 14 dígitos'
  }
}

@Component({
  selector: 'app-company-edit-modal',
  imports: [CommonModal, ReactiveFormsModule, MatCheckboxModule],
  templateUrl: './company-edit-modal.html',
  styleUrl: './company-edit-modal.scss',
})
export class CompanyEditModal implements OnChanges {
  private readonly companyService = inject(CompanyService)
  private readonly toastService = inject(ToastService)

  @Input() isOpen = false
  @Input() company: CompanyResponseDTO | null = null
  @Output() close = new EventEmitter<void>()
  @Output() saved = new EventEmitter<CompanyResponseDTO>()

  readonly isSubmitting = signal(false)

  readonly form = new FormGroup({
    publicName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(150)]
    }),
    companyName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(255)]
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(20), Validators.pattern(PHONE_PATTERN)]
    }),
    cnpj: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(CNPJ_PATTERN), cnpjLengthValidator]
    }),
    address: new FormControl('', {
      nonNullable: true
    }),
    hasOnlineClass: new FormControl(false, {
      nonNullable: true
    }),
  })

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen) {
      this.resetForm()
    }
  }

  errorFor(controlName: CompanyFormControlName): string | null {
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
    const company = this.company

    if (!company || this.isSubmitting()) {
      return
    }

    this.form.markAllAsTouched()

    if (this.form.invalid) {
      return
    }

    const value = this.form.getRawValue()

    const dto: UpdateCompanyDTO = {
      publicName: value.publicName.trim(),
      companyName: value.companyName.trim(),
      email: value.email.trim(),
      phone: value.phone.trim(),
      cnpj: CnpjFormatter.unformat(value.cnpj),
      address: value.address.trim(),
      hasOnlineClass: value.hasOnlineClass,
    }

    this.isSubmitting.set(true)

    this.companyService.update(company.id, dto).subscribe({
      next: updatedCompany => {
        this.isSubmitting.set(false)
        this.toastService.success('Dados da instituição atualizados.')
        this.saved.emit(updatedCompany)
      },
      error: err => {
        this.isSubmitting.set(false)
        this.toastService.error(err?.error?.message ?? 'Não foi possível atualizar a instituição.')
      }
    })
  }

  private resetForm(): void {
    const company = this.company

    this.form.reset({
      publicName: company?.publicName ?? '',
      companyName: company?.companyName ?? '',
      email: company?.email ?? '',
      phone: company?.phone ?? '',
      cnpj: this.formatCnpj(company?.cnpj),
      address: company?.address ?? '',
      hasOnlineClass: company?.hasOnlineClass ?? false
    })
  }

  private formatCnpj(cnpj: string | undefined): string {
    if (!cnpj) {
      return ''
    }

    try {
      return CnpjFormatter.format(cnpj)
    } catch {
      return cnpj
    }
  }
}
