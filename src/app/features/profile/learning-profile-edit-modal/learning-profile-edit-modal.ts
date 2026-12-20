import { Component, computed, EventEmitter, inject, Input, OnChanges, Output, signal, SimpleChanges } from '@angular/core'
import { CommonModal } from '../../../shared/common-modal/common-modal'
import { ToastService } from '../../../shared/toaster/toast.service'
import { LearningProfileService } from '../../../services/api-services/learning-profile.service'
import { Language, LanguageLevel } from '../../../models/language.model'
import {
  Certification,
  CertificationDescription,
  CertificationLevelRanges,
  CertificationsByLanguage,
  certificationCoversAnyLevel,
  LanguageDescription
} from '../../../models/curriculum.model'
import {
  GOAL_TITLE_MAX_LENGTH,
  LanguageSkill,
  LanguageSkillDescription,
  LearningGoal,
  LearningGoalDescription,
  LearningProfileDTO
} from '../../../models/learning-profile.model'

const LEVEL_ORDER: LanguageLevel[] = Object.values(LanguageLevel)

// Data local no formato yyyy-MM-dd (toISOString usaria UTC e poderia virar o dia).
function todayAsIsoDate(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

@Component({
  selector: 'app-learning-profile-edit-modal',
  imports: [CommonModal],
  templateUrl: './learning-profile-edit-modal.html',
  styleUrl: './learning-profile-edit-modal.scss',
})
export class LearningProfileEditModal implements OnChanges {
  private readonly learningProfileService = inject(LearningProfileService)
  private readonly toastService = inject(ToastService)

  @Input() isOpen = false
  @Input() learningProfile: LearningProfileDTO | null = null
  @Output() close = new EventEmitter<void>()
  @Output() saved = new EventEmitter<LearningProfileDTO>()

  protected readonly allLanguages = Object.values(Language)
  protected readonly allLevels = LEVEL_ORDER
  protected readonly allGoals = Object.values(LearningGoal)
  protected readonly allSkills = Object.values(LanguageSkill)
  protected readonly LanguageDescription = LanguageDescription
  protected readonly CertificationDescription = CertificationDescription
  protected readonly LearningGoalDescription = LearningGoalDescription
  protected readonly LanguageSkillDescription = LanguageSkillDescription
  protected readonly goalTitleMaxLength = GOAL_TITLE_MAX_LENGTH

  readonly language = signal<Language | null>(null)
  readonly currentLevel = signal<LanguageLevel | null>(null)
  readonly targetLevel = signal<LanguageLevel | null>(null)
  readonly goals = signal<LearningGoal[]>([])
  readonly prioritySkills = signal<LanguageSkill[]>([])
  readonly certificationInterests = signal<Certification[]>([])
  readonly goalTitle = signal<string>('')
  readonly goalDate = signal<string>('')
  readonly today = signal<string>(todayAsIsoDate())
  // Cópia do perfil recebido ao abrir: o @Input não é signal, então os computed() leem daqui.
  private readonly originalProfile = signal<LearningProfileDTO>(this.emptyProfile())
  readonly isSubmitting = signal(false)
  readonly submitted = signal(false)

  readonly wantsCertification = computed(() => this.goals().includes(LearningGoal.CERTIFICATION))

  readonly languageCertifications = computed<Certification[]>(() => {
    const language = this.language()
    return language ? CertificationsByLanguage[language] : []
  })

  readonly validationError = computed<string | null>(() => this.requiredFieldsError() ?? this.goalValidationError())

  readonly requiredFieldsError = computed<string | null>(() => {
    if (!this.language()) {
      return 'Selecione o idioma.'
    }

    if (!this.currentLevel()) {
      return 'Informe o seu nível atual.'
    }

    if (!this.targetLevel()) {
      return 'Informe o nível que deseja alcançar.'
    }

    if (this.goals().length === 0) {
      return 'Selecione ao menos um objetivo.'
    }

    if (this.prioritySkills().length === 0) {
      return 'Selecione ao menos uma habilidade prioritária.'
    }

    return null
  })

  // Mesmas regras do backend: título e data juntos, e a data só é checada quando muda,
  // para que uma meta já vencida não impeça editar o resto do perfil.
  readonly goalValidationError = computed<string | null>(() => {
    const title = this.goalTitle().trim()
    const date = this.goalDate()

    if (!title !== !date) {
      return 'Informe o título e a data da meta juntos.'
    }

    if (title.length > GOAL_TITLE_MAX_LENGTH) {
      return `O título da meta deve ter no máximo ${GOAL_TITLE_MAX_LENGTH} caracteres.`
    }

    if (date && this.goalDateChanged() && date < this.today()) {
      return 'A data da meta não pode estar no passado.'
    }

    return null
  })

  // Uma meta vencida que não foi alterada continua válida; só datas novas precisam ser futuras.
  readonly minGoalDate = computed(() => {
    const original = this.originalProfile().goalDate
    return original && original < this.today() && !this.goalDateChanged() ? original : this.today()
  })

  readonly hasChanges = computed(() => {
    const original = this.originalProfile()
    return this.profileKey(this.buildDto()) !== this.profileKey(original)
  })

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen) {
      this.resetState()
    }
  }

  selectLanguage(language: Language): void {
    if (this.language() === language) {
      return
    }

    // Cada certificação pertence a um único idioma (mesma regra do backend).
    this.language.set(language)
    this.certificationInterests.set([])
  }

  selectCurrentLevel(level: LanguageLevel): void {
    this.currentLevel.set(level)

    // O nível desejado não pode ser inferior ao atual.
    const target = this.targetLevel()
    if (target && this.levelIndex(target) < this.levelIndex(level)) {
      this.selectTargetLevel(level)
    }
  }

  selectTargetLevel(level: LanguageLevel): void {
    this.targetLevel.set(level)
    this.certificationInterests.update(certifications =>
      certifications.filter(certification => certificationCoversAnyLevel(certification, [level]))
    )
  }

  isTargetLevelAvailable(level: LanguageLevel): boolean {
    const current = this.currentLevel()
    return !current || this.levelIndex(level) >= this.levelIndex(current)
  }

  toggleGoal(goal: LearningGoal): void {
    this.goals.update(goals => this.toggleValue(goals, goal, this.allGoals))

    // Certificações de interesse só fazem sentido com o objetivo de certificação.
    if (!this.wantsCertification()) {
      this.certificationInterests.set([])
    }
  }

  onGoalTitleInput(event: Event): void {
    this.goalTitle.set((event.target as HTMLInputElement).value)
  }

  onGoalDateInput(event: Event): void {
    this.goalDate.set((event.target as HTMLInputElement).value)
  }

  clearGoal(): void {
    this.goalTitle.set('')
    this.goalDate.set('')
  }

  toggleSkill(skill: LanguageSkill): void {
    this.prioritySkills.update(skills => this.toggleValue(skills, skill, this.allSkills))
  }

  isCertificationAvailable(certification: Certification): boolean {
    const target = this.targetLevel()
    return !!target && certificationCoversAnyLevel(certification, [target])
  }

  certificationRange(certification: Certification): string {
    const { min, max } = CertificationLevelRanges[certification]
    return min === max ? min : `${min}–${max}`
  }

  toggleCertification(certification: Certification): void {
    this.certificationInterests.update(certifications =>
      this.toggleValue(certifications, certification, this.languageCertifications())
    )
  }

  closeModal(): void {
    this.close.emit()
  }

  save(): void {
    if (this.isSubmitting() || !this.hasChanges()) {
      return
    }

    this.submitted.set(true)

    if (this.validationError()) {
      return
    }

    this.isSubmitting.set(true)

    this.learningProfileService.updateMine(this.buildDto()).subscribe({
      next: learningProfile => {
        this.isSubmitting.set(false)
        this.toastService.success('Interesses de aprendizagem atualizados.')
        this.saved.emit(learningProfile)
      },
      error: err => {
        this.isSubmitting.set(false)
        this.toastService.error(err?.error?.message ?? 'Não foi possível atualizar seus interesses de aprendizagem.')
      }
    })
  }

  private buildDto(): LearningProfileDTO {
    return {
      language: this.language(),
      currentLevel: this.currentLevel(),
      targetLevel: this.targetLevel(),
      goals: this.goals(),
      prioritySkills: this.prioritySkills(),
      certificationInterests: this.certificationInterests(),
      goalTitle: this.goalTitle().trim() || null,
      goalDate: this.goalDate() || null
    }
  }

  private goalDateChanged(): boolean {
    return (this.goalDate() || null) !== (this.originalProfile().goalDate ?? null)
  }

  private levelIndex(level: LanguageLevel): number {
    return LEVEL_ORDER.indexOf(level)
  }

  // Alterna o valor mantendo a ordem de referência, para o payload sair sempre ordenado.
  private toggleValue<T>(values: T[], value: T, order: T[]): T[] {
    const next = values.includes(value)
      ? values.filter(item => item !== value)
      : [...values, value]

    return order.filter(item => next.includes(item))
  }

  private profileKey(profile: LearningProfileDTO): string {
    const certificationOrder = Object.values(Certification)

    return JSON.stringify({
      language: profile.language,
      currentLevel: profile.currentLevel,
      targetLevel: profile.targetLevel,
      goals: this.allGoals.filter(goal => profile.goals.includes(goal)),
      prioritySkills: this.allSkills.filter(skill => profile.prioritySkills.includes(skill)),
      certificationInterests: certificationOrder.filter(item => profile.certificationInterests.includes(item)),
      goalTitle: profile.goalTitle?.trim() || null,
      goalDate: profile.goalDate || null
    })
  }

  private emptyProfile(): LearningProfileDTO {
    return {
      language: null,
      currentLevel: null,
      targetLevel: null,
      goals: [],
      prioritySkills: [],
      certificationInterests: [],
      goalTitle: null,
      goalDate: null
    }
  }

  private resetState(): void {
    const profile = this.learningProfile ?? this.emptyProfile()

    this.originalProfile.set(profile)

    this.submitted.set(false)
    this.language.set(profile.language)
    this.currentLevel.set(profile.currentLevel)
    this.targetLevel.set(profile.targetLevel)
    this.goals.set([...profile.goals])
    this.prioritySkills.set([...profile.prioritySkills])
    this.certificationInterests.set([...profile.certificationInterests])
    this.goalTitle.set(profile.goalTitle ?? '')
    this.goalDate.set(profile.goalDate ?? '')
    this.today.set(todayAsIsoDate())
  }
}
