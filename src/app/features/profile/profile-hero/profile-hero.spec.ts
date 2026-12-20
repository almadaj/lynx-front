import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { provideRouter } from '@angular/router'

import { ProfileHero } from './profile-hero'
import { UserResponseDTO } from '../../../models/user.model'

describe('ProfileHero', () => {
  let component: ProfileHero
  let fixture: ComponentFixture<ProfileHero>

  const user: UserResponseDTO = {
    id: '1',
    userCompanyId: '1',
    name: '  Ana Clara Souza ',
    email: 'ana@ploomi.dev',
    birth: '2000-01-01',
    companies: [],
    profilePhoto: '',
    active: true,
    isAdmin: false
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileHero],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
      .compileComponents()

    fixture = TestBed.createComponent(ProfileHero)
    component = fixture.componentInstance
    fixture.componentRef.setInput('user', user)
    await fixture.whenStable()
  })

  it('derives the greeting data from the user', () => {
    expect(component.firstName()).toBe('Ana')
    expect(component.initials()).toBe('AC')
    expect(component.companiesLabel()).toBe('0 instituições')
  })
})
