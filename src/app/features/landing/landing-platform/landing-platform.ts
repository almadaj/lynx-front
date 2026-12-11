import { Component } from '@angular/core'
import { MatIcon } from '@angular/material/icon'

interface PlatformHighlight {
  readonly icon: string
  readonly title: string
  readonly description: string
}

@Component({
  selector: 'app-landing-platform',
  standalone: true,
  imports: [MatIcon],
  templateUrl: './landing-platform.html',
  styleUrl: './landing-platform.scss'
})
export class LandingPlatform {
  readonly highlights: readonly PlatformHighlight[] = [
    {
      icon: 'school',
      title: 'Turmas com professores',
      description: 'Estude em turmas acompanhadas por professores da sua escola ou instituição.'
    },
    {
      icon: 'quiz',
      title: 'Questões no estilo da prova',
      description: 'Pratique com questões pensadas para as competências avaliadas em cada exame.'
    },
    {
      icon: 'apartment',
      title: 'Feita também para escolas',
      description: 'Instituições organizam turmas, professores e alunos em um só lugar.'
    }
  ]
}
