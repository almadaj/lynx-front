import { Language, LanguageLevel } from './language.model'
import { Certification } from './curriculum.model'

// Espelha o backend (LearningProfileController):
//   GET /api/learning-profile/me -> LearningProfileDTO (campos nulos quando ainda não preenchido)
//   PUT /api/learning-profile/me <- LearningProfileDTO, -> LearningProfileDTO

export enum LearningGoal {
    PROFESSIONAL = 'PROFESSIONAL',
    CERTIFICATION = 'CERTIFICATION',
    ACADEMIC = 'ACADEMIC',
    TRAVEL = 'TRAVEL',
    CONVERSATION = 'CONVERSATION',
    IMMIGRATION = 'IMMIGRATION',
    PERSONAL = 'PERSONAL'
}

export enum LanguageSkill {
    READING = 'READING',
    WRITING = 'WRITING',
    LISTENING = 'LISTENING',
    SPEAKING = 'SPEAKING'
}

export interface LearningProfileDTO {
    language: Language | null
    currentLevel: LanguageLevel | null
    targetLevel: LanguageLevel | null
    goals: LearningGoal[]
    prioritySkills: LanguageSkill[]
    certificationInterests: Certification[]
    goalTitle: string | null
    goalDate: string | null
}

export const GOAL_TITLE_MAX_LENGTH = 150

export const LearningGoalDescription: Record<LearningGoal, string> = {
    [LearningGoal.PROFESSIONAL]: 'Profissional',
    [LearningGoal.CERTIFICATION]: 'Certificação',
    [LearningGoal.ACADEMIC]: 'Acadêmico',
    [LearningGoal.TRAVEL]: 'Viagem',
    [LearningGoal.CONVERSATION]: 'Conversação',
    [LearningGoal.IMMIGRATION]: 'Imigração',
    [LearningGoal.PERSONAL]: 'Pessoal'
}

export const LanguageSkillDescription: Record<LanguageSkill, string> = {
    [LanguageSkill.READING]: 'Leitura',
    [LanguageSkill.WRITING]: 'Escrita',
    [LanguageSkill.LISTENING]: 'Compreensão auditiva',
    [LanguageSkill.SPEAKING]: 'Fala'
}
