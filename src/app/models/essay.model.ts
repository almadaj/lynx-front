import { Language, LanguageLevel } from './language.model'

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

// Texto de base na lista: só título e metadados; o texto completo vem pelo id.
// O backend devolve só os públicos, os institucionais da instituição atual e os privados do próprio usuário
export interface EssayBaseTextSummaryDTO {
    id: string
    title: string
    category: EssayCategory
    language: Language
    recommendedLevel: EssayRecommendedLevel
    minWordCount: number
    privacy: number
    authorId: string
    authorName: string
    companyId: string
    createdAt: string
}

// Rascunho salvo neste navegador, por usuário e texto de base
export interface EssayDraft {
    text: string
    caret: number                // posição do cursor, para voltar de onde parou
    scrollTop: number
    updatedAt: string
}

// Cota de redações do aluno no período, somando todos os textos de base
export interface EssayQuotaDTO {
    used: number
    limit: number
    resetsAt: string
}

// Texto de base completo, buscado por id: modal, tela de escrita e edição
export interface EssayBaseTextResponseDTO extends EssayBaseTextSummaryDTO {
    content: string              // texto principal que o aluno lê
    instructions: string         // enunciado: o que escrever, para quem e com qual objetivo
}

// Cadastro e edição de texto de base pelo professor
export interface EssayBaseTextRequestDTO {
    title: string
    content: string
    instructions: string
    category: EssayCategory
    language: Language
    recommendedLevel: EssayRecommendedLevel
    minWordCount: number
    privacy: number
    companyId: string            // instituição atual do professor, usada na visibilidade institucional
}

// Correção humana: o aluno pode pedir que um professor corrija, além da IA
export enum EssayReviewStatus {
    NOT_REQUESTED = 'NOT_REQUESTED',
    REQUESTED = 'REQUESTED',
    REVIEWED = 'REVIEWED'
}

export const EssayReviewStatusDescription: Record<EssayReviewStatus, string> = {
    [EssayReviewStatus.NOT_REQUESTED]: 'Só IA',
    [EssayReviewStatus.REQUESTED]: 'Correção solicitada',
    [EssayReviewStatus.REVIEWED]: 'Corrigida pelo professor'
}

// Correção da IA, feita em segundo plano depois do envio
export enum EssayAiStatus {
    PENDING = 'PENDING',
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED'
}

export enum EssayErrorCategory {
    SPELLING = 'SPELLING',
    SYNTAX = 'SYNTAX',
    AGREEMENT = 'AGREEMENT'
}

export const EssayErrorCategoryDescription: Record<EssayErrorCategory, string> = {
    [EssayErrorCategory.SPELLING]: 'Ortografia',
    [EssayErrorCategory.SYNTAX]: 'Sintaxe',
    [EssayErrorCategory.AGREEMENT]: 'Concordância'
}

export type EssayErrorSeverity = 'LOW' | 'MEDIUM' | 'HIGH'

// Erro apontado pela IA. As posições são calculadas pelo backend no texto enviado;
// -1 quando o trecho não foi encontrado (o erro aparece só na lista, sem destaque)
export interface EssayError {
    taskCode?: string
    category: EssayErrorCategory
    severity?: EssayErrorSeverity
    excerpt: string
    startIndex?: number
    endIndex?: number
    suggestion: string
    explanation: string
}

export interface EssayCriterionScore {
    code: string
    label: string
    score: number
    maxScore: number
    comment: string
}

// Marcação do professor num trecho da redação: palavra, frase ou linha selecionada no texto.
// As posições vêm da seleção, então são exatas; categoria e sugestão são opcionais
export interface EssayTeacherComment {
    excerpt: string
    startIndex: number
    endIndex: number
    category: EssayErrorCategory | null
    suggestion: string
    comment: string
}

export interface EssayTeacherReview {
    reviewerName: string
    score: number
    criteria: EssayCriterionScore[]
    comments: EssayTeacherComment[]
    generalComment: string
    reviewedAt: string
}

// Redação enviada, na lista de correções do professor e da coordenação.
// aiScore e correctedAt ficam nulos enquanto a IA não termina ou se ela falhar;
// score também, até a IA ou o professor darem uma nota
export interface EssayCorrectionSummaryDTO {
    id: string
    baseTextId: string
    baseTextTitle: string
    studentId: string
    studentName: string
    className: string | null
    language: Language
    attemptNumber: number
    wordCount: number
    aiScore: number | null
    score: number | null
    maxScore: number
    correctedAt: string | null
    aiStatus: EssayAiStatus
    createdAt: string
    reviewStatus: EssayReviewStatus
    reviewRequestedAt: string | null
}

export interface EssayCorrectionDetailDTO extends EssayCorrectionSummaryDTO {
    instructions: string
    minWordCount: number
    text: string
    criteria: EssayCriterionScore[] | null
    errors: EssayError[] | null
    generalFeedback: string | null
    teacherReview: EssayTeacherReview | null
    // O aluno marcou "Pedir correção de um professor"; vira REQUESTED quando a IA termina
    requestTeacherReview: boolean
    // Grade do perfil, só para quem revisa: base da nota quando a IA não deu os critérios
    rubric?: EssayRubricCriterion[]
    // Campos extras do backend, usados na tela de resultado do aluno
    feedbackLanguage?: Language
    eliminatory?: boolean
    profileCode?: string
    targetLevel?: LanguageLevel | null
    achievedLevel?: LanguageLevel | null
    revisionSuggestions?: string[]
}

export interface EssayRubricCriterion {
    code: string
    label: string
    maxScore: number
}

export interface EssayCorrectionFilters {
    reviewStatus: EssayReviewStatus | ''
    search: string
}

// Revisão do professor: a nota final é a soma dos critérios revisados
export interface EssayTeacherReviewRequestDTO {
    criteria: Pick<EssayCriterionScore, 'code' | 'score' | 'comment'>[]
    comments: EssayTeacherComment[]
    generalComment: string
}

// Autoria relativa ao usuário logado, igual ao banco de questões
export type EssayBaseTextAuthorFilter = 'MINE' | 'OTHERS'

// Filtros da lista de textos de base; null = sem filtro (todas as opções que o usuário pode ver)
export interface EssayBaseTextFilters {
    search: string
    privacy: number | null
    category: EssayCategory | null
    language: Language | null
    recommendedLevel: EssayRecommendedLevel | null
    author: EssayBaseTextAuthorFilter | null
}

export const EMPTY_ESSAY_BASE_TEXT_FILTERS: EssayBaseTextFilters = {
    search: '',
    privacy: null,
    category: null,
    language: null,
    recommendedLevel: null,
    author: null
}

// Perfil de certificação que define a grade da correção (só leitura no front)
export interface CertificationProfileSummaryDTO {
    code: string                 // 'DELF_B1', 'DELF_B2'...
    label: string
    language: Language
    targetLevel: LanguageLevel | null
    maxScore: number
}

// Envio da redação para a IA. Na primeira versão há uma tarefa por perfil, então vai um texto só
export interface EssayCorrectionRequestDTO {
    baseTextId: string
    profileCode: string
    text: string
    feedbackLanguage: Language
    requestTeacherReview: boolean
}
