import { Component } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'

@Component({
    selector: 'app-student-dashboard',
    standalone: true,
    imports: [MatIconModule],
    templateUrl: './student-dashboard.html',
    styleUrl: './student-dashboard.scss'
})
export class StudentDashboard {
    readonly overview = {
        questionsAnswered: 248,
        questionsGoal: 300,
        cefrLevel: 'B2',
        cefrProgress: 72
    }

    readonly competencies = [
        {
            name: 'Reading',
            description: 'Compreensão escrita',
            icon: 'menu_book',
            score: 78,
            level: 'Bom desempenho'
        },
        {
            name: 'Listening',
            description: 'Compreensão oral',
            icon: 'headphones',
            score: 64,
            level: 'Em desenvolvimento'
        },
        {
            name: 'Writing',
            description: 'Expressão escrita',
            icon: 'edit_note',
            score: 52,
            level: 'Precisa praticar'
        },
        {
            name: 'Speaking',
            description: 'Expressão oral',
            icon: 'record_voice_over',
            score: 71,
            level: 'Bom desempenho'
        }
    ]

    readonly learningItems = [
        {
            title: 'Les connecteurs logiques',
            description: 'Aprenda a conectar ideias e construir argumentos.',
            category: 'GRAMMAR',
            duration: '15 min',
            icon: 'auto_stories'
        },
        {
            title: 'Compréhension orale',
            description: 'Pratique sua compreensão com exercícios de áudio.',
            category: 'LISTENING',
            duration: '20 min',
            icon: 'graphic_eq'
        },
        {
            title: 'Production écrite',
            description: 'Desenvolva sua escrita para o nível B2.',
            category: 'WRITING',
            duration: '25 min',
            icon: 'edit_document'
        }
    ]

    readonly exam = {
        name: 'DELF B2',
        date: '20/03/2027',
        daysRemaining: 110
    }

    onCompetencyClick(competency: string): void {
        console.log(`Competência selecionada: ${competency}`)
    }

    onLearningClick(title: string): void {
        console.log(`Atividade selecionada: ${title}`)
    }

    onStartMockExam(): void {
        console.log('Iniciar simulado')
    }

    onExamDateClick(): void {
        console.log('Abrir detalhes da prova')
    }
}