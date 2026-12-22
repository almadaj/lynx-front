import { Role } from '../shared/enum/role.enum'
import { LanguageLevel } from './language.model'
import { LanguageSkill, LearningGoal } from './learning-profile.model'

// Espelha o backend (DashboardController):
//   GET /api/company/{companyId}/dashboard -> DashboardDTO, resolvido pela role do usuário na empresa.
//   STUDENT recebe StudentDashboardDTO, TEACHER recebe TeacherDashboardDTO e
//   HEADTEACHER, PRINCIPAL e ADMIN recebem ManagementDashboardDTO.

export interface StudentDashboardDTO {
    role: Role.STUDENT
    currentLevel: LanguageLevel | null
    goalTitle: string | null
    goalDate: string | null
}

export interface TeacherDashboardDTO {
    role: Role.TEACHER

    totalClasses: number
    activeClasses: number

    // Alunos distintos nas turmas ativas do professor.
    totalStudents: number

    // Questões do professor nesta instituição, em qualquer privacidade.
    ownQuestions: number
    // Questões institucionais (privacy = 1) de outros autores desta instituição.
    institutionQuestions: number
    totalQuestions: number

    // Todos os níveis presentes, em ordem, com zero quando não houver ocorrências.
    studentsByCurrentLevel: Record<LanguageLevel, number>

    // Objetivos de aprendizagem dos alunos; todos presentes, em ordem, com zero quando não houver ocorrências.
    learningGoals: Record<LearningGoal, number>

    // Habilidades que os alunos querem priorizar; todas presentes, em ordem, com zero quando não houver ocorrências.
    prioritySkills: Record<LanguageSkill, number>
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

export type DashboardDTO = StudentDashboardDTO | TeacherDashboardDTO | ManagementDashboardDTO

export function isManagementDashboard(dashboard: DashboardDTO): dashboard is ManagementDashboardDTO {
    return dashboard.role !== Role.STUDENT && dashboard.role !== Role.TEACHER
}
