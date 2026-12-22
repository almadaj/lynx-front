import { Role } from '../shared/enum/role.enum'
import { Certification } from './curriculum.model'
import { LanguageLevel } from './language.model'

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
    // Apenas certificações com interesse, da mais para a menos procurada.
    certificationInterests: Partial<Record<Certification, number>>
}

export type DashboardDTO = StudentDashboardDTO | ManagementDashboardDTO
