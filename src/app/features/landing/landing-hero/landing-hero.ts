import { afterNextRender, Component, computed, DestroyRef, inject, signal } from '@angular/core'
import { RouterLink } from '@angular/router'
import { MatIcon } from '@angular/material/icon'

interface HeroSlide {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly background: string
}

const toBackground = (path: string): string => `url('${path}')`

const UPCOMING_CARDS = 3

@Component({
  selector: 'app-landing-hero',
  standalone: true,
  imports: [RouterLink, MatIcon],
  templateUrl: './landing-hero.html',
  styleUrl: './landing-hero.scss'
})
export class LandingHero {
  readonly slideDurationMs = 7000

  readonly slides: readonly HeroSlide[] = [
    {
      id: 'depart',
      title: 'Partir',
      description: 'O embarque começa muito antes do aeroporto.',
      background: toBackground('/landing/hero-depart.jpg')
    },
    {
      id: 'study',
      title: 'Estudar fora',
      description: 'Universidades e intercâmbios que pedem certificação.',
      background: toBackground('/landing/hero-study.jpg')
    },
    {
      id: 'culture',
      title: 'Viver outra cultura',
      description: 'Conversar, trabalhar e pertencer em outro idioma.',
      background: toBackground('/landing/hero-culture.jpg')
    },
    {
      id: 'restart',
      title: 'Recomeçar',
      description: 'Processos de imigração que começam com uma prova.',
      background: toBackground('/landing/hero-restart.jpg')
    }
  ]

  readonly activeIndex = signal(0)
  readonly autoplay = signal(false)

  readonly activeSlide = computed(() => this.slides[this.activeIndex()])

  readonly upcomingSlides = computed(() =>
    Array.from({ length: UPCOMING_CARDS }, (_, offset) =>
      this.slides[(this.activeIndex() + offset + 1) % this.slides.length]
    )
  )

  private timerId: ReturnType<typeof setInterval> | null = null

  constructor() {
    // O timer só roda no browser; no SSR a página renderiza o primeiro slide
    afterNextRender(() => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (prefersReducedMotion) return

      this.autoplay.set(true)
      this.startTimer()
    })

    inject(DestroyRef).onDestroy(() => this.stopTimer())
  }

  selectSlide(slideId: string): void {
    const index = this.slides.findIndex(slide => slide.id === slideId)

    if (index < 0) return

    this.activeIndex.set(index)

    if (this.autoplay()) {
      this.startTimer()
    }
  }

  private nextSlide(): void {
    this.activeIndex.update(index => (index + 1) % this.slides.length)
  }

  private startTimer(): void {
    this.stopTimer()
    this.timerId = setInterval(() => this.nextSlide(), this.slideDurationMs)
  }

  private stopTimer(): void {
    if (this.timerId === null) return

    clearInterval(this.timerId)
    this.timerId = null
  }
}
