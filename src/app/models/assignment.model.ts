import { QuestionType } from "../shared/enum/question-type.enum";

export enum AssignmentCorrectionMode {
    IMMEDIATE = 'IMMEDIATE',
    AT_END = 'AT_END'
}

// Calculada pelo backend a partir das datas
export enum AssignmentAvailability {
    SCHEDULED = 'SCHEDULED',
    OPEN = 'OPEN',
    CLOSED = 'CLOSED'
}

// SUBMITTED: enviada, com questão aberta aguardando o professor. GRADED: todas as respostas corrigidas.
export enum AssignmentAttemptStatus {
    IN_PROGRESS = 'IN_PROGRESS',
    SUBMITTED = 'SUBMITTED',
    GRADED = 'GRADED'
}

export const AssignmentCorrectionModeDescription: Record<AssignmentCorrectionMode, string> = {
    [AssignmentCorrectionMode.IMMEDIATE]: 'Correção imediata',
    [AssignmentCorrectionMode.AT_END]: 'Correção ao enviar',
};

export const AssignmentAvailabilityDescription: Record<AssignmentAvailability, string> = {
    [AssignmentAvailability.SCHEDULED]: 'Agendada',
    [AssignmentAvailability.OPEN]: 'Aberta',
    [AssignmentAvailability.CLOSED]: 'Encerrada',
};

export const AssignmentAttemptStatusDescription: Record<AssignmentAttemptStatus, string> = {
    [AssignmentAttemptStatus.IN_PROGRESS]: 'Em andamento',
    [AssignmentAttemptStatus.SUBMITTED]: 'Aguardando correção',
    [AssignmentAttemptStatus.GRADED]: 'Corrigida',
};

// Campos de tentativa só vêm para o aluno (nulos se ainda não iniciou)
export interface QuestionAssignmentSummaryDTO {
    id: string
    courseClassId: string
    title: string
    description: string | null
    availableFrom: string
    // Nulo: sem prazo, a lista encerra junto com a turma
    availableUntil: string | null
    availability: AssignmentAvailability
    correctionMode: AssignmentCorrectionMode
    maxScore: number | null
    itemCount: number
    attemptId: string | null
    attemptStatus: AssignmentAttemptStatus | null
    correctCount: number | null
    score: number | null
}

export interface QuestionAssignmentDetailDTO {
    id: string
    courseClassId: string
    courseClassName: string
    authorId: string
    authorName: string
    title: string
    description: string | null
    availableFrom: string
    // Nulo: sem prazo, a lista encerra junto com a turma
    availableUntil: string | null
    availability: AssignmentAvailability
    correctionMode: AssignmentCorrectionMode
    maxScore: number | null
    createdAt: string
    items: AssignmentItemDTO[]
}

// isCorrect nulo: gabarito oculto
export interface AssignmentAlternativeDTO {
    id: string
    altOrder: number
    alternativeText: string
    isCorrect: boolean | null
}

// isCorrect nulo: resposta ainda não corrigida
export interface AssignmentAnswerDTO {
    id: string
    selectedAlternativeId: string | null
    textAnswer: string | null
    isCorrect: boolean | null
    teacherComment: string | null
    answeredAt: string | null
    reviewedAt: string | null
}

// expectedAnswer e isCorrect ficam nulos enquanto o gabarito não pode ser mostrado;
// sourceQuestionId só vem para o professor
export interface AssignmentItemDTO {
    id: string
    sourceQuestionId: string | null
    itemOrder: number
    questionType: QuestionType
    header: string | null
    body: string | null
    footer: string | null
    expectedAnswer: string | null
    alternatives: AssignmentAlternativeDTO[]
    answer: AssignmentAnswerDTO | null
}

export interface AssignmentAttemptDTO {
    id: string
    assignmentId: string
    assignmentTitle: string
    correctionMode: AssignmentCorrectionMode
    // Nulo: sem prazo, a lista encerra junto com a turma
    availableUntil: string | null
    studentId: string
    studentName: string
    status: AssignmentAttemptStatus
    startedAt: string
    submittedAt: string | null
    correctCount: number
    totalCount: number
    score: number | null
    maxScore: number | null
    generalComment: string | null
    reviewedAt: string | null
    items: AssignmentItemDTO[]
}

// Uma linha por aluno da turma; attemptId e status nulos: o aluno ainda não iniciou
export interface AssignmentAttemptSummaryDTO {
    attemptId: string | null
    studentId: string
    studentName: string
    status: AssignmentAttemptStatus | null
    submittedAt: string | null
    correctCount: number | null
    totalCount: number | null
    score: number | null
    pendingReviewCount: number
}

// courseClassId é ignorado na edição; questionIds define a ordem das questões
export interface QuestionAssignmentRequestDTO {
    courseClassId: string
    title: string
    description: string | null
    availableFrom: string
    // Nulo: sem prazo, a lista encerra junto com a turma
    availableUntil: string | null
    correctionMode: AssignmentCorrectionMode
    maxScore: number | null
    questionIds: string[]
}

export interface AssignmentAnswerRequestDTO {
    selectedAlternativeId?: string
    textAnswer?: string
}

export interface AssignmentReviewRequestDTO {
    answers: { itemId: string, isCorrect: boolean | null, comment: string | null }[]
    generalComment: string | null
}
