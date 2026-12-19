import { Component, computed, EventEmitter, inject, Input, OnChanges, Output, signal, SimpleChanges } from '@angular/core'
import { MatIcon } from '@angular/material/icon'
import { CommonModal } from '../../../shared/common-modal/common-modal'
import { CompanyService } from '../../../services/api-services/company.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { Language, LanguageLevel } from '../../../models/language.model'
import {
  Certification,
  CertificationDescription,
  CertificationLevelRanges,
  CertificationsByLanguage,
  certificationCoversAnyLevel,
  CompanyCurriculumDTO,
  CurriculumLanguageDTO,
  LanguageDescription,
  TargetAudience,
  TargetAudienceDescription
} from '../../../models/curriculum.model'

@Component({
  selector: 'app-curriculum-edit-modal',
  imports: [CommonModal, MatIcon],
  templateUrl: './curriculum-edit-modal.html',
  styleUrl: './curriculum-edit-modal.scss',
})
export class CurriculumEditModal implements OnChanges {
  private readonly companyService = inject(CompanyService)
  private readonly toastService = inject(ToastService)

  @Input() isOpen = false
  @Input() companyId: string | null = null
  @Input() curriculum: CompanyCurriculumDTO | null = null
  @Output() close = new EventEmitter<void>()
  @Output() saved = new EventEmitter<CompanyCurriculumDTO>()

  protected readonly allLanguages = Object.values(Language)
  protected readonly allLevels = Object.values(LanguageLevel)
  protected readonly allTargetAudiences = Object.values(TargetAudience)
  protected readonly LanguageDescription = LanguageDescription
  protected readonly CertificationDescription = CertificationDescription
  protected readonly CertificationsByLanguage = CertificationsByLanguage
  protected readonly TargetAudienceDescription = TargetAudienceDescription

  readonly languages = signal<CurriculumLanguageDTO[]>([])
  readonly targetAudiences = signal<TargetAudience[]>([])
  readonly expandedLanguage = signal<Language | null>(null)
  readonly isSubmitting = signal(false)
  readonly submitted = signal(false)

  readonly validationError = computed<string | null>(() => {
    const languages = this.languages()

    if (languages.length === 0) {
      return 'Selecione ao menos um idioma.'
    }

    const withoutLevel = languages.find(item => item.levels.length === 0)
    if (withoutLevel) {
      return `Selecione ao menos um nível para ${LanguageDescription[withoutLevel.language]}.`
    }

    if (this.targetAudiences().length === 0) {
      return 'Selecione ao menos um público-alvo.'
    }

    return null
  })

  readonly hasChanges = computed(() => {
    const current: CompanyCurriculumDTO = {
      languages: this.languages(),
      targetAudiences: this.targetAudiences()
    }
    const original: CompanyCurriculumDTO = this.curriculum ?? { languages: [], targetAudiences: [] }

    return this.curriculumKey(current) !== this.curriculumKey(original)
  })

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen) {
      this.resetState()
    }
  }

  isLanguageSelected(language: Language): boolean {
    return this.languages().some(item => item.language === language)
  }

  toggleLanguage(language: Language): void {
    if (this.isLanguageSelected(language)) {
      this.languages.update(languages => languages.filter(item => item.language !== language))
      if (this.expandedLanguage() === language) {
        this.expandedLanguage.set(null)
      }
      return
    }

    // O idioma recém-adicionado abre sozinho, para não ficar escondido entre os demais.
    this.languages.update(languages => [...languages, { language, levels: [], certifications: [] }])
    this.expandedLanguage.set(language)
  }

  toggleExpanded(language: Language): void {
    this.expandedLanguage.update(current => current === language ? null : language)
  }

  languageSummary(item: CurriculumLanguageDTO): string {
    if (item.levels.length === 0) {
      return 'Nenhum nível selecionado'
    }

    const certifications = item.certifications.map(certification => CertificationDescription[certification])
    return [item.levels.join(', '), certifications.join(', ')].filter(Boolean).join(' · ')
  }

  toggleLevel(language: Language, level: LanguageLevel): void {
    this.updateLanguage(language, item => {
      const levels = this.toggleValue(item.levels, level, this.allLevels)

      // Remove certificações que deixaram de cobrir algum nível ofertado (mesma regra do backend).
      return {
        ...item,
        levels,
        certifications: item.certifications.filter(certification => certificationCoversAnyLevel(certification, levels))
      }
    })
  }

  certificationRange(certification: Certification): string {
    const { min, max } = CertificationLevelRanges[certification]
    return min === max ? min : `${min}–${max}`
  }

  isCertificationAvailable(item: CurriculumLanguageDTO, certification: Certification): boolean {
    return certificationCoversAnyLevel(certification, item.levels)
  }

  toggleCertification(language: Language, certification: Certification): void {
    this.updateLanguage(language, item => ({
      ...item,
      certifications: this.toggleValue(item.certifications, certification, CertificationsByLanguage[language])
    }))
  }

  toggleTargetAudience(targetAudience: TargetAudience): void {
    this.targetAudiences.update(audiences => this.toggleValue(audiences, targetAudience, this.allTargetAudiences))
  }

  closeModal(): void {
    this.close.emit()
  }

  save(): void {
    const companyId = this.companyId

    if (!companyId || this.isSubmitting() || !this.hasChanges()) {
      return
    }

    this.submitted.set(true)

    if (this.validationError()) {
      const withoutLevel = this.languages().find(item => item.levels.length === 0)
      if (withoutLevel) {
        this.expandedLanguage.set(withoutLevel.language)
      }
      return
    }

    const dto: CompanyCurriculumDTO = {
      languages: this.languages(),
      targetAudiences: this.targetAudiences()
    }

    this.isSubmitting.set(true)

    this.companyService.updateCurriculum(companyId, dto).subscribe({
      next: curriculum => {
        this.isSubmitting.set(false)
        this.toastService.success('Matriz curricular atualizada.')
        this.saved.emit(curriculum)
      },
      error: err => {
        this.isSubmitting.set(false)
        this.toastService.error(err?.error?.message ?? 'Não foi possível atualizar a matriz curricular.')
      }
    })
  }

  private updateLanguage(language: Language, change: (item: CurriculumLanguageDTO) => CurriculumLanguageDTO): void {
    this.languages.update(languages => languages.map(item => item.language === language ? change(item) : item))
  }

  // Alterna o valor mantendo a ordem de referência, para o payload sair sempre ordenado.
  private toggleValue<T>(values: T[], value: T, order: T[]): T[] {
    const next = values.includes(value)
      ? values.filter(item => item !== value)
      : [...values, value]

    return order.filter(item => next.includes(item))
  }

  private curriculumKey(curriculum: CompanyCurriculumDTO): string {
    const certificationOrder = Object.values(Certification)
    const languages = this.allLanguages
      .map(language => curriculum.languages.find(item => item.language === language))
      .filter((item): item is CurriculumLanguageDTO => item !== undefined)
      .map(item => ({
        language: item.language,
        levels: this.allLevels.filter(level => item.levels.includes(level)),
        certifications: certificationOrder.filter(certification => item.certifications.includes(certification))
      }))
    const targetAudiences = this.allTargetAudiences.filter(audience => curriculum.targetAudiences.includes(audience))

    return JSON.stringify({ languages, targetAudiences })
  }

  private resetState(): void {
    this.submitted.set(false)
    this.expandedLanguage.set(null)
    this.languages.set(this.curriculum?.languages.map(item => ({
      ...item,
      levels: [...item.levels],
      certifications: [...item.certifications]
    })) ?? [])
    this.targetAudiences.set([...(this.curriculum?.targetAudiences ?? [])])
  }
}
