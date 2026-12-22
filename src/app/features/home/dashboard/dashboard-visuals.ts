import {
    LanguageSkill,
    LanguageSkillDescription,
    LearningGoal,
    LearningGoalDescription
} from '../../../models/learning-profile.model'

// Tons pastel de `$tones` (src/app/shared/styles/_tokens.scss) usados pelos dashboards.
export type DashboardTone = 'blue' | 'green' | 'yellow' | 'pink' | 'purple' | 'red'

export interface DashboardVisual {
    icon: string
    tone: DashboardTone
}

export interface RankedItem extends DashboardVisual {
    key: string
    label: string
    value: number
}

export const LEARNING_GOAL_VISUALS: Record<LearningGoal, DashboardVisual> = {
    [LearningGoal.PROFESSIONAL]: { icon: 'work', tone: 'blue' },
    [LearningGoal.CERTIFICATION]: { icon: 'workspace_premium', tone: 'purple' },
    [LearningGoal.ACADEMIC]: { icon: 'school', tone: 'green' },
    [LearningGoal.TRAVEL]: { icon: 'flight', tone: 'yellow' },
    [LearningGoal.CONVERSATION]: { icon: 'forum', tone: 'pink' },
    [LearningGoal.IMMIGRATION]: { icon: 'public', tone: 'red' },
    [LearningGoal.PERSONAL]: { icon: 'favorite', tone: 'purple' }
}

// Mesmos ícones e cores dos cards de competência do student-dashboard.
export const LANGUAGE_SKILL_VISUALS: Record<LanguageSkill, DashboardVisual> = {
    [LanguageSkill.READING]: { icon: 'menu_book', tone: 'pink' },
    [LanguageSkill.LISTENING]: { icon: 'headphones', tone: 'yellow' },
    [LanguageSkill.WRITING]: { icon: 'edit_note', tone: 'green' },
    [LanguageSkill.SPEAKING]: { icon: 'record_voice_over', tone: 'blue' }
}

// Converte um mapa enum -> quantidade em itens visuais, do maior para o menor, sem os zerados.
export function toRankedItems<K extends string>(
    counts: Partial<Record<K, number>> | null | undefined,
    labels: Record<K, string>,
    visuals: Record<K, DashboardVisual>
): RankedItem[] {
    return (Object.entries(counts ?? {}) as [K, number][])
        .filter(([key, value]) => value > 0 && key in visuals)
        .sort(([, a], [, b]) => b - a)
        .map(([key, value]) => ({ key, label: labels[key] ?? key, value, ...visuals[key] }))
}

export const toLearningGoalItems = (counts: Partial<Record<LearningGoal, number>> | null | undefined) =>
    toRankedItems(counts, LearningGoalDescription, LEARNING_GOAL_VISUALS)

export const toLanguageSkillItems = (counts: Partial<Record<LanguageSkill, number>> | null | undefined) =>
    toRankedItems(counts, LanguageSkillDescription, LANGUAGE_SKILL_VISUALS)
