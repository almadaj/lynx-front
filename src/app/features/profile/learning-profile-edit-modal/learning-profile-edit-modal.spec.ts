import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'

import { LearningProfileEditModal } from './learning-profile-edit-modal'
import { Language, LanguageLevel } from '../../../models/language.model'
import { Certification } from '../../../models/curriculum.model'
import { LearningGoal } from '../../../models/learning-profile.model'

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
})
