import { Role } from '../shared/enum/role.enum'
import { LanguageLevel } from './language.model'
import { LearningGoal } from './learning-profile.model'

// Espelha o backend (DashboardController):
//   GET /api/company/{companyId}/dashboard -> DashboardDTO, resolvido pela role do usuário na empresa.
//   STUDENT recebe StudentDashboardDTO; HEADTEACHER, PRINCIPAL e ADMIN recebem ManagementDashboardDTO.

export interface StudentDashboardDTO {
    role: Role.STUDENT
    currentLevel: LanguageLevel | null
    goalTitle: string | null
    goalDate: string | null
}

export interface ManagementDashboardDTO {
    role: Role.HEADTEACHER | Role.PRINCIPAL | Role.ADMIN

    totalClasses: number
    activeClasses: number
    activeClassesWithoutTeacher: number

    totalStudents: number
    activeTeachers: number
    studentsWithoutClass: number

    // Todos os níveis presentes, em ordem, com zero quando não houver ocorrências.
    activeClassesByLevel: Record<LanguageLevel, number>
    studentsByCurrentLevel: Record<LanguageLevel, number>

    studentsWithLearningProfile: number
    // Apenas objetivos escolhidos por algum aluno, do mais para o menos escolhido.
    learningGoals: Partial<Record<LearningGoal, number>>
}

export type DashboardDTO = StudentDashboardDTO | ManagementDashboardDTO

export function isManagementDashboard(dashboard: DashboardDTO): dashboard is ManagementDashboardDTO {
    return dashboard.role !== Role.STUDENT
}
