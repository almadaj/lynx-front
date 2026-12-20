import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'

import { LearningProfileCard } from './learning-profile-card'
import { LearningProfileDTO } from '../../../models/learning-profile.model'
import { Language, LanguageLevel } from '../../../models/language.model'

describe('LearningProfileCard', () => {
  let component: LearningProfileCard
  let fixture: ComponentFixture<LearningProfileCard>
  let httpTesting: HttpTestingController

  const emptyProfile: LearningProfileDTO = {
    language: null,
    currentLevel: null,
    targetLevel: null,
    goals: [],
    prioritySkills: [],
    certificationInterests: [],
    goalTitle: null,
    goalDate: null
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningProfileCard],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
      .compileComponents()

    fixture = TestBed.createComponent(LearningProfileCard)
    component = fixture.componentInstance
    httpTesting = TestBed.inject(HttpTestingController)
    fixture.detectChanges()
  })

  afterEach(() => httpTesting.verify())

  it('treats a profile without language as not filled', () => {
    httpTesting.expectOne(request => request.url.endsWith('/api/learning-profile/me')).flush(emptyProfile)

    expect(component.loading()).toBe(false)
    expect(component.isFilled()).toBe(false)
  })

  it('treats a profile with language as filled', () => {
    httpTesting.expectOne(request => request.url.endsWith('/api/learning-profile/me')).flush({
      ...emptyProfile,
      language: Language.ENGLISH,
      currentLevel: LanguageLevel.A2,
      targetLevel: LanguageLevel.B2
    })

    expect(component.isFilled()).toBe(true)
  })

  it('flags an error when loading fails', () => {
    httpTesting.expectOne(request => request.url.endsWith('/api/learning-profile/me'))
      .flush(null, { status: 500, statusText: 'Server Error' })

    expect(component.error()).toBe(true)
    expect(component.loading()).toBe(false)
  })
})
