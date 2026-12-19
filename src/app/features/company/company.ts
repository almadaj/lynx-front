import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { MatIcon } from "@angular/material/icon";
import { CompanyService } from '../../services/api-services/company.service';
import { CompanyResponseDTO, CompanySocialNetworkResponseDTO } from '../../models/company.model';
import { UserCompanyResponse, UserResponseDTO } from '../../models/user.model';
import { UserService } from '../../services/api-services/user.service';
import { SocialNetworkModal } from './social-network-modal/social-network-modal';
import { CompanyEditModal } from './company-edit-modal/company-edit-modal';
import { CurriculumEditModal } from './curriculum-edit-modal/curriculum-edit-modal';
import { CertificationDescription, CompanyCurriculumDTO, LanguageDescription, TargetAudienceDescription } from '../../models/curriculum.model';
import { LanguageLevel } from '../../models/language.model';
import { CnpjFormatter } from '../../shared/common-functions/shared.functions';
import { Role, RoleHelper } from '../../shared/enum/role.enum';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-company',
  imports: [MatIcon,
    SocialNetworkModal,
    CompanyEditModal,
    CurriculumEditModal,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,],
  templateUrl: './company.html',
  styleUrls: ['./company.scss'],
})
export class Company implements OnInit {
  protected readonly Role = Role;
  protected readonly CnpjFormatter = CnpjFormatter;
  company = signal<CompanyResponseDTO | null>(null);
  principal = signal<UserResponseDTO | null>(null);
  staff = signal<UserResponseDTO[]>([]);
  isPrincipal = signal<boolean>(false);
  loading = signal(false);
  error = signal<string | null>(null);
  isModalOpen = signal(false);
  isEditModalOpen = signal(false);
  isCurriculumModalOpen = signal(false);
  curriculum = signal<CompanyCurriculumDTO | null>(null);
  curriculumError = signal(false);

  readonly hasCurriculum = computed(() => (this.curriculum()?.languages.length ?? 0) > 0);
  readonly curriculumLanguages = computed(() =>
    this.joinLabels(this.curriculum()?.languages.map(item => LanguageDescription[item.language]))
  );
  readonly curriculumLevels = computed(() => {
    const offered = new Set(this.curriculum()?.languages.flatMap(item => item.levels));
    return this.joinLabels(Object.values(LanguageLevel).filter(level => offered.has(level)));
  });
  readonly curriculumCertifications = computed(() =>
    this.joinLabels(this.curriculum()?.languages.flatMap(item =>
      item.certifications.map(certification => CertificationDescription[certification])
    ))
  );
  readonly curriculumTargetAudiences = computed(() =>
    this.joinLabels(this.curriculum()?.targetAudiences.map(audience => TargetAudienceDescription[audience]))
  );
  socialToEdit = signal<CompanySocialNetworkResponseDTO | null>(null);
  userCompanies = signal<UserCompanyResponse[]>([])
  readonly selectedCompany = signal<UserCompanyResponse | null>(null);

  constructor(
    private companyService: CompanyService,
    private userService: UserService,
    private router: Router,
  ) {
    effect(() => {

      const company = this.selectedCompany();

      if (!company) return;

      this.loadCompany(company);

    });
  }

  ngOnInit(): void {
    this.fetchCompanyInfo()
  }

  formatUrl(url: string): string {
    if (!url) return '';

    return url.startsWith('http://') || url.startsWith('https://')
      ? url
      : `https://${url}`;
  }

  getUsername(url: string): string {
    try {
      const formatted = url.startsWith('http') ? url : `https://${url}`;
      const parsed = new URL(formatted);

      const path = parsed.pathname.split('/').filter(Boolean);

      return '@' + path.pop() || '';
    } catch {
      return '';
    }
  }

  fetchCompanyInfo(): void {
    this.loading.set(true);
    this.error.set(null);

    this.userService.findMyInfo().subscribe({
      next: (user) => {

        this.userCompanies.set(user.companies);

        if (user.companies.length > 0) {
          this.selectedCompany.set(user.companies[0]);
        } else {
          this.loading.set(false);
        }

      },
      error: (err) => {
        this.error.set('Erro ao buscar informações do usuário');
        this.loading.set(false);
        console.error(err);
      }
    });
  }

  fetchPrincipalUser(userId: string) {
    this.userService.findById(userId).subscribe({
      next: (data) => {
        this.principal.set(data);
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  private loadCompany(company: UserCompanyResponse): void {
    this.loading.set(true);
    this.isPrincipal.set(
      RoleHelper.hasPermission(company.role, Role.PRINCIPAL)
    );

    forkJoin({
      company: this.companyService.findById(company.companyId),
      teachers: this.companyService.getAllTeachersByCompany(company.companyId)
    }).subscribe({
      next: ({ company, teachers }) => {
        this.company.set(company);
        this.staff.set(teachers);
        this.loading.set(false);
        this.loadCurriculum(company.id);
      },
      error: (err) => {
        this.error.set('Erro ao carregar empresa');
        this.loading.set(false);
        console.error(err);
      }
    });
  }

  // Carregado à parte para que uma falha na matriz não derrube a página da instituição.
  private loadCurriculum(companyId: string): void {
    this.curriculum.set(null);
    this.curriculumError.set(false);

    this.companyService.getCurriculum(companyId).subscribe({
      next: curriculum => this.curriculum.set(curriculum),
      error: err => {
        this.curriculumError.set(true);
        console.error(err);
      }
    });
  }

  private joinLabels(labels: string[] | undefined): string {
    return labels && labels.length > 0 ? labels.join(', ') : '-';
  }

  changeCompany(companyId: string) {
    const company = this.userCompanies()
      .find(c => c.companyId === companyId);

    if (company) {
      this.selectedCompany.set(company);
    }
  }

  openEditModal(): void {
    this.isEditModalOpen.set(true);
  }

  closeEditModal(): void {
    this.isEditModalOpen.set(false);
  }

  onCompanySaved(updatedCompany: CompanyResponseDTO): void {
    // A resposta do PUT não traz as relações (principal e redes sociais), então mantemos as já carregadas.
    this.company.update(current => current
      ? {
        ...current,
        ...updatedCompany,
        principalTeacher: updatedCompany.principalTeacher ?? current.principalTeacher,
        socialNetworks: updatedCompany.socialNetworks ?? current.socialNetworks
      }
      : updatedCompany);
    this.userCompanies.update(companies => companies.map(company =>
      company.companyId === updatedCompany.id
        ? { ...company, companyName: updatedCompany.companyName, publicName: updatedCompany.publicName }
        : company
    ));
    this.isEditModalOpen.set(false);
  }

  openCurriculumModal(): void {
    this.isCurriculumModalOpen.set(true);
  }

  closeCurriculumModal(): void {
    this.isCurriculumModalOpen.set(false);
  }

  onCurriculumSaved(curriculum: CompanyCurriculumDTO): void {
    this.curriculum.set(curriculum);
    this.isCurriculumModalOpen.set(false);
  }

  openSocialModal(social: CompanySocialNetworkResponseDTO | null = null): void {
    this.socialToEdit.set(social);
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.socialToEdit.set(null);
  }

  onSocialSaved(savedSocial: CompanySocialNetworkResponseDTO): void {
    this.company.update(current => {
      if (!current) return current;

      const socialNetworks = current.socialNetworks ?? [];
      const exists = socialNetworks.some(social => social.id === savedSocial.id);

      return {
        ...current,
        socialNetworks: exists
          ? socialNetworks.map(social => social.id === savedSocial.id ? savedSocial : social)
          : [...socialNetworks, savedSocial]
      };
    });

    this.closeModal();
  }

  seeAllMembers(companyId: string) {
    this.router.navigate([`company/${companyId}/member`])
  }
}
