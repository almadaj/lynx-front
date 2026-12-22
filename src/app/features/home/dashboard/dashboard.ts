import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../services/api-services/auth.service';
import { Role } from '../../../shared/enum/role.enum';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule } from '@angular/forms';
import { StudentDashboard } from './student-dashboard/student-dashboard';
import { ManagementDashboard } from './management-dashboard/management-dashboard';
import { TeacherDashboard } from './teacher-dashboard/teacher-dashboard';
import { Router } from '@angular/router';
import { CompanyService } from '../../../services/api-services/company.service';
import { ToastService } from '../../../shared/toaster/toast.service';

type OnboardingAction = 'join' | 'create' | null

@Component({
  selector: 'app-dashboard',
  imports: [ReactiveFormsModule,
    MatIconModule, StudentDashboard, TeacherDashboard, ManagementDashboard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})

export class Dashboard {
  readonly Role = Role
  protected authService = inject(AuthService)
  private companyService = inject(CompanyService)
  private toastService = inject(ToastService)
  private router = inject(Router)
  readonly linking = signal(false)
  readonly codePositions = Array.from({ length: 8 }, (_, index) => index)
  readonly codeInputFocused = signal(false)

  readonly hasCompanies = computed(
    () => this.authService.companies().length > 0
  )

  activeAction = signal<OnboardingAction>(null)

  institutionCode = signal('')
  errorMessage = signal<string | null>(null)


  toggleAction(action: Exclude<OnboardingAction, null>): void {
    this.activeAction.update(current =>
      current === action ? null : action
    )
    this.errorMessage.set(null)
  }

  onInstitutionCodeChange(value: string): void {
    const code = value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 8)

    this.institutionCode.set(code)
    this.errorMessage.set('')
  }

  linkCompany(): void {
    const code = this.institutionCode().trim().toUpperCase()

    if (!code) {
      this.errorMessage.set('Informe o código da instituição.')
      return
    }

    if (this.linking()) return

    this.linking.set(true)
    this.errorMessage.set('')

    this.companyService.addNewMemberByCode(code).subscribe({
      next: (userCompany) => {
        this.authService.addCompanyToUser(userCompany)
        this.linking.set(false)
        this.router.navigate(['/dashboard'])
        this.toastService.success(`Você entrou em ${userCompany.publicName}`)
      },
      error: (error) => {
        this.linking.set(false)

        if (error.status === 404) {
          this.errorMessage.set('Código de acesso inválido ou não encontrado.')
          return
        }

        if (error.status === 410) {
          this.errorMessage.set('Este código de acesso expirou.')
          return
        }

        if (error.status === 409) {
          this.errorMessage.set('Você já pertence a esta instituição.')
          return
        }

        this.errorMessage.set('Não foi possível entrar na instituição. Tente novamente.')
      }
    })
  }

  createCompany(): void {
    this.router.navigate(['/company/register']);
  }
}
