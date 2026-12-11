import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { LandingHero } from './landing-hero'

describe('LandingHero', () => {
  let fixture: ComponentFixture<LandingHero>
  let component: LandingHero

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingHero],
      providers: [provideRouter([])]
    }).compileComponents()

    fixture = TestBed.createComponent(LandingHero)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('começa no primeiro slide', () => {
    expect(component.activeSlide().id).toBe('depart')
  })

  it('mostra os próximos três slides como cards, sem o ativo', () => {
    const upcomingIds = component.upcomingSlides().map(slide => slide.id)

    expect(upcomingIds).toEqual(['study', 'culture', 'restart'])
  })

  it('ao selecionar um card, ele vira o slide ativo e a fila gira', () => {
    component.selectSlide('restart')

    expect(component.activeSlide().id).toBe('restart')
    expect(component.upcomingSlides().map(slide => slide.id)).toEqual(['depart', 'study', 'culture'])
  })

  it('ignora um id de slide inexistente', () => {
    component.selectSlide('unknown')

    expect(component.activeIndex()).toBe(0)
  })
})
