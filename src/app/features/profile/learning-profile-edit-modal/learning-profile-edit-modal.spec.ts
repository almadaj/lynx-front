import { SimpleChange } from '@angular/core'
import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'

import { LearningProfileEditModal } from './learning-profile-edit-modal'
import { Language, LanguageLevel } from '../../../models/language.model'
import { Certification } from '../../../models/curriculum.model'
import { LanguageSkill, LearningGoal, LearningProfileDTO } from '../../../models/learning-profile.model'

describe('LearningProfileEditModal', () => {
  let component: LearningProfileEditModal
  let fixture: ComponentFixture<LearningProfileEditModal>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningProfileEditModal],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
      .compileComponents()

    fixture = TestBed.createComponent(LearningProfileEditModal)
    component = fixture.componentInstance
    await fixture.whenStable()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })

  it('raises the target level when the current level goes above it', () => {
    component.selectTargetLevel(LanguageLevel.B1)
    component.selectCurrentLevel(LanguageLevel.C1)

    expect(component.targetLevel()).toBe(LanguageLevel.C1)
    expect(component.isTargetLevelAvailable(LanguageLevel.B2)).toBe(false)
  })

  it('clears certifications when the certification goal is removed', () => {
    component.selectLanguage(Language.ENGLISH)
    component.selectTargetLevel(LanguageLevel.B2)
    component.toggleGoal(LearningGoal.CERTIFICATION)
    component.toggleCertification(Certification.TOEFL)

    component.toggleGoal(LearningGoal.CERTIFICATION)

    expect(component.certificationInterests()).toEqual([])
  })

  it('drops certifications that no longer cover the target level', () => {
    component.selectLanguage(Language.FRENCH)
    component.selectTargetLevel(LanguageLevel.B2)
    component.toggleGoal(LearningGoal.CERTIFICATION)
    component.toggleCertification(Certification.DELF)

    component.selectTargetLevel(LanguageLevel.C1)

    expect(component.certificationInterests()).toEqual([])
    expect(component.isCertificationAvailable(Certification.DALF)).toBe(true)
  })

  describe('goal', () => {
    const baseProfile: LearningProfileDTO = {
      language: Language.ENGLISH,
      currentLevel: LanguageLevel.B1,
      targetLevel: LanguageLevel.B2,
      goals: [LearningGoal.TRAVEL],
      prioritySkills: [LanguageSkill.SPEAKING],
      certificationInterests: [],
      goalTitle: null,
      goalDate: null
    }

    function openWith(profile: LearningProfileDTO): void {
      component.learningProfile = profile
      component.isOpen = true
      component.ngOnChanges({ isOpen: new SimpleChange(false, true, false) })
    }

    it('requires title and date together', () => {
      openWith(baseProfile)
      component.goalTitle.set('Viagem para Londres')

      expect(component.goalValidationError()).toBe('Informe o título e a data da meta juntos.')
    })

    it('rejects a new date in the past', () => {
      openWith(baseProfile)
      component.goalTitle.set('Viagem')
      component.goalDate.set('2000-01-01')

      expect(component.goalValidationError()).toBe('A data da meta não pode estar no passado.')
    })

    it('keeps an unchanged expired goal valid', () => {
      openWith({ ...baseProfile, goalTitle: 'TOEFL', goalDate: '2000-01-01' })

      expect(component.goalValidationError()).toBeNull()
      expect(component.minGoalDate()).toBe('2000-01-01')
    })

    it('sends trimmed title and nulls when the goal is cleared', () => {
      openWith({ ...baseProfile, goalTitle: 'TOEFL', goalDate: '2099-01-01' })
      component.goalTitle.set('  Novo título  ')
      expect(component.hasChanges()).toBe(true)

      component.clearGoal()

      expect(component.goalValidationError()).toBeNull()
      expect(component.hasChanges()).toBe(true)
    })
  })
})
