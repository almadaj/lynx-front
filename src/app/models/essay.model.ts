import { Language } from './language.model'

// Assunto do texto de base
export enum EssayCategory {
    DAILY_LIFE = 'DAILY_LIFE',
    GAMES = 'GAMES',
    SPORTS = 'SPORTS',
    INTERNATIONAL_POLITICS = 'INTERNATIONAL_POLITICS',
    CONFLICTS = 'CONFLICTS',
    TECHNOLOGY = 'TECHNOLOGY',
    ENVIRONMENT = 'ENVIRONMENT',
    EDUCATION = 'EDUCATION',
    CULTURE = 'CULTURE',
    HEALTH = 'HEALTH'
}

export const EssayCategoryDescription: Record<EssayCategory, string> = {
    [EssayCategory.DAILY_LIFE]: 'Cotidiano',
    [EssayCategory.GAMES]: 'Jogos',
    [EssayCategory.SPORTS]: 'Esporte',
    [EssayCategory.INTERNATIONAL_POLITICS]: 'Política internacional',
    [EssayCategory.CONFLICTS]: 'Conflitos',
    [EssayCategory.TECHNOLOGY]: 'Tecnologia',
    [EssayCategory.ENVIRONMENT]: 'Meio ambiente',
    [EssayCategory.EDUCATION]: 'Educação',
    [EssayCategory.CULTURE]: 'Cultura',
    [EssayCategory.HEALTH]: 'Saúde'
}

// Faixa de nível recomendada, em pares do QECR
export enum EssayRecommendedLevel {
    A1_A2 = 'A1_A2',
    B1_B2 = 'B1_B2',
    C1_C2 = 'C1_C2'
}

export const EssayRecommendedLevelDescription: Record<EssayRecommendedLevel, string> = {
    [EssayRecommendedLevel.A1_A2]: 'A1/A2',
    [EssayRecommendedLevel.B1_B2]: 'B1/B2',
    [EssayRecommendedLevel.C1_C2]: 'C1/C2'
}

// Texto de base de redação: entidade própria, separada de Question
export interface EssayBaseTextSummaryDTO {
    id: string
    title: string
    instructions: string
    category: EssayCategory
    language: Language
    recommendedLevel: EssayRecommendedLevel
    minWordCount: number
}

// Cota de redações do aluno no período, somando todos os textos de base
export interface EssayQuotaDTO {
    used: number
    limit: number
    resetsAt: string
}
