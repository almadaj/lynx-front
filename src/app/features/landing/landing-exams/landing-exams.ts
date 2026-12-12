import { Component } from '@angular/core'

interface ProficiencyExam {
  readonly code: string
  readonly name: string
  readonly levels: string
  readonly description: string
  readonly comingSoon: boolean
}

@Component({
  selector: 'app-landing-exams',
  standalone: true,
  templateUrl: './landing-exams.html',
  styleUrl: './landing-exams.scss'
})
export class LandingExams {
  readonly exams: readonly ProficiencyExam[] = [
    {
      code: 'TCF',
      name: 'Test de connaissance du français',
      levels: 'A1 – C2',
      description: 'Avalia seu nível em francês e é exigido em processos de imigração para o Canadá e o Québec.',
      comingSoon: false
    },
    {
      code: 'DELF',
      name: 'Diplôme d’études en langue française',
      levels: 'A1 – B2',
      description: 'Diploma oficial do Ministério da Educação da França, válido por toda a vida.',
      comingSoon: false
    },
    {
      code: 'DALF',
      name: 'Diplôme approfondi de langue française',
      levels: 'C1 – C2',
      description: 'Para níveis avançados, reconhecido por universidades francesas na admissão.',
      comingSoon: false
    },
    {
      code: 'Inglês',
      name: 'IELTS · TOEFL',
      levels: 'Em breve',
      description: 'A preparação para os exames de inglês está a caminho da ploomi.',
      comingSoon: true
    }
  ]
}
