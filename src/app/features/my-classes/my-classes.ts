import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { CourseClassStatus, CourseClassSummaryDTO } from '../../models/courseClass.model';
import { CourseClassService } from '../../services/api-services/courseClass.service';
import { UserCompanyResponse } from '../../models/user.model';
import { UserService } from '../../services/api-services/user.service';
import { Role, RoleHelper } from '../../shared/enum/role.enum';
import { NewClassModal } from './new-class-modal/new-class-modal';
import { Router } from '@angular/router';
import { EditClassModal } from '../view-class/edit-class-modal/edit-class-modal';
import { ScheduleFormatter } from '../../shared/common-functions/shared.functions';
import { AuthService } from '../../services/api-services/auth.service';
import { CommonModal } from '../../shared/common-modal/common-modal';
import { ToastService } from '../../shared/toaster/toast.service';

@Component({
  selector: 'app-my-classes',
  imports: [MatIcon, NewClassModal, EditClassModal, CommonModal],
  templateUrl: './my-classes.html',
  styleUrl: './my-classes.scss',
})
export class MyClasses implements OnInit {
  isModalNovaTurmaOpen = signal(false)
  isPrincipal = signal<boolean>(false)
  userCompanies = signal<UserCompanyResponse[]>([])
  readonly modalAction = signal<'class' | null>(null);
  readonly selectedCompany = signal<UserCompanyResponse | null>(null);
  isLoading = signal(false)
  error = signal<string | null>(null)
  private router = inject(Router)
  private authService = inject(AuthService)
  private toast = inject(ToastService)
  readonly ScheduleFormatter = ScheduleFormatter
  editingClassId = signal<string | null>(null)
  readonly classToDelete = signal<CourseClassSummaryDTO | null>(null)
  readonly deletingClass = signal(false)

  readonly statusFilters: { value: CourseClassStatus, label: string }[] = [
    { value: 'ACTIVE', label: 'Ativas' },
    { value: 'INACTIVE', label: 'Encerradas' },
  ]
  statusFilter = signal<CourseClassStatus>('ACTIVE')
  loadingCourses = signal(false)

  // null = ainda não buscadas: as encerradas só são pedidas quando o filtro é escolhido
  private readonly coursesByStatus = signal<Record<CourseClassStatus, CourseClassSummaryDTO[] | null>>({
    ACTIVE: null,
    INACTIVE: null,
  })

  readonly courses = computed(() => this.coursesByStatus()[this.statusFilter()] ?? [])
  readonly showingActive = computed(() => this.statusFilter() === 'ACTIVE')

  // Aluno só vê turmas ativas; o filtro aparece para professor ou acima
  readonly canFilterStatus = computed(() =>
    this.userCompanies().some(company => RoleHelper.hasPermission(company.role, Role.TEACHER))
  )

  constructor(
    private courseService: CourseClassService,
    private userService: UserService,
  ) {
    effect(() => {
      const company = this.selectedCompany();
      if (!company) return;

      this.isPrincipal.set(
        RoleHelper.hasPermission(company.role, Role.PRINCIPAL)
      );
    });
  }

  ngOnInit(): void {
    this.fetchMyCourses('ACTIVE');
    this.fetchCompanyInfo()
  }

  selectStatus(status: CourseClassStatus): void {
    this.statusFilter.set(status)

    if (this.coursesByStatus()[status] === null) {
      this.fetchMyCourses(status)
    }
  }

  handleModalNovaTurma(): void {
    this.modalAction.set('class');
  }

  openClassModal(): void {
    this.isModalNovaTurmaOpen.set(true);
  }

  viewClass(id: string) {
    this.router.navigate(['/classes', id])
  }

  closeModal(): void {
    this.isModalNovaTurmaOpen.set(false)
  }

  // Mesma regra do backend: turma encerrada só pode ser alterada pela direção
  canEdit(course: CourseClassSummaryDTO): boolean {
    const required = this.showingActive() ? Role.HEADTEACHER : Role.PRINCIPAL
    return this.authService.hasPermissionInCompany(course.companyId, required)
  }

  // Mesma regra do backend: só turma sem alunos, por coordenação ou acima
  canDelete(course: CourseClassSummaryDTO): boolean {
    return course.studentCount === 0
      && this.authService.hasPermissionInCompany(course.companyId, Role.HEADTEACHER)
  }

  closeDeleteModal(): void {
    if (this.deletingClass()) return
    this.classToDelete.set(null)
  }

  confirmDeleteClass(): void {
    const course = this.classToDelete()
    if (!course) return

    const status = this.statusFilter()
    this.deletingClass.set(true)

    this.courseService.delete(course.id).subscribe({
      next: () => {
        this.coursesByStatus.update(current => ({
          ...current,
          [status]: current[status]?.filter(item => item.id !== course.id) ?? null,
        }))
        this.deletingClass.set(false)
        this.classToDelete.set(null)
        this.toast.success('Turma excluída com sucesso.')
      },
      error: (err) => {
        console.error('Erro ao excluir turma', err)
        this.deletingClass.set(false)
        this.toast.error(err?.error?.message ?? 'Não foi possível excluir a turma.')
      }
    })
  }

  editClass(id: string): void {
    this.editingClassId.set(id)
  }

  // A edição pode mover a turma entre ativas e encerradas (data de término):
  // recarrega a lista atual e descarta a outra, que é buscada de novo se for aberta
  onClassSaved(): void {
    this.editingClassId.set(null)
    this.reloadCourses()
  }

  reloadCourses(): void {
    const current = this.statusFilter()
    this.coursesByStatus.set({ ACTIVE: null, INACTIVE: null })
    this.fetchMyCourses(current)
  }

  fetchCompanyInfo(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.userService.findMyInfo().subscribe({
      next: (user) => {
        this.userCompanies.set(user.companies);

        if (user.companies.length > 0) {
          this.selectedCompany.set(user.companies[0]);
        } else {
          this.isLoading.set(false);
        }

      },
      error: (err) => {
        this.error.set('Erro ao buscar informações do usuário');
        this.isLoading.set(false);
        console.error(err);
      }
    });
  }

  changeCompany(companyId: string) {
    const company = this.userCompanies()
      .find(c => c.companyId === companyId);

    if (company) {
      this.selectedCompany.set(company);
    }
  }

  fetchMyCourses(status: CourseClassStatus): void {
    this.loadingCourses.set(true);

    this.courseService.getMyCourseClasses(status).subscribe({
      next: (data) => {
        this.coursesByStatus.update(current => ({ ...current, [status]: data }));
        this.loadingCourses.set(false);
      },
      error: (err) => {
        console.error(err);
        this.loadingCourses.set(false);
      }
    });
  }
}
