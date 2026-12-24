import { AccessCodeResponseDTO } from '../../models/accessCode.model'
import { CompanyResponseDTO } from '../../models/company.model'
import { CourseClassResponseDTO, CourseClassSummaryDTO, StudentDTO } from '../../models/courseClass.model'
import { ManagementDashboardDTO, TeacherDashboardDTO } from '../../models/dashboard.model'
import { Certification, CompanyCurriculumDTO, TargetAudience } from '../../models/curriculum.model'
import { EssayBaseTextSummaryDTO, EssayCategory, EssayQuotaDTO, EssayRecommendedLevel } from '../../models/essay.model'
import { Language, LanguageLevel } from '../../models/language.model'
import { LanguageSkill, LearningGoal } from '../../models/learning-profile.model'
import { NotificationCountResponse, NotificationResponse } from '../../models/notification.model'
import { Page, QuestionAlternativeResponseDTO, QuestionResponseDTO } from '../../models/question.model'
import { SocialNetworkResponseDTO } from '../../models/socialNetwork'
import { UserResponseDTO } from '../../models/user.model'
import { AccessCodeRole } from '../../shared/enum/access-code-role.enum'
import { Difficulty } from '../../shared/enum/difficulty.enum'
import { QuestionType } from '../../shared/enum/question-type.enum'
import { Role } from '../../shared/enum/role.enum'

// Dados fictícios usados pelo mockApiInterceptor (`npm run start:mock`).
// As datas são relativas a hoje para que status como "ativa" e "expirado" continuem coerentes.

export const MOCK_COMPANY_ID = 'mock-company'
const COMPANY_NAME = 'Escola Mock LTDA'
const PUBLIC_NAME = 'Escola Mock'

function daysFromNow(days: number): string {
    const date = new Date()
    date.setDate(date.getDate() + days)
    return date.toISOString()
}

function member(id: string, name: string, email: string, role: Role, birth: string): UserResponseDTO {
    return {
        id,
        userCompanyId: `uc-${id}`,
        name,
        email,
        birth,
        profilePhoto: '',
        active: true,
        isAdmin: false,
        companies: [
            {
                userCompanyId: `uc-${id}`,
                companyId: MOCK_COMPANY_ID,
                companyName: COMPANY_NAME,
                publicName: PUBLIC_NAME,
                active: true,
                role
            }
        ]
    }
}

// Membros

const PRINCIPAL = member('t-principal', 'Mariana Duarte', 'mariana.duarte@escolamock.dev', Role.PRINCIPAL, '1979-04-12')

export const MOCK_TEACHERS: UserResponseDTO[] = [
    PRINCIPAL,
    member('t-head', 'Rafael Moreau', 'rafael.moreau@escolamock.dev', Role.HEADTEACHER, '1984-09-03'),
    member('t-camille', 'Camille Bernard', 'camille.bernard@escolamock.dev', Role.TEACHER, '1990-01-22'),
    member('t-lucas', 'Lucas Ferreira', 'lucas.ferreira@escolamock.dev', Role.TEACHER, '1988-06-15'),
    member('t-julie', 'Julie Martin', 'julie.martin@escolamock.dev', Role.TEACHER, '1993-11-08'),
    member('t-ana', 'Ana Beatriz Lima', 'ana.lima@escolamock.dev', Role.TEACHER, '1991-03-30'),
    member('t-pedro', 'Pedro Henrique Costa', 'pedro.costa@escolamock.dev', Role.TEACHER, '1986-08-19')
]

export const MOCK_STUDENTS: UserResponseDTO[] = [
    member('s-01', 'Beatriz Souza', 'beatriz.souza@email.dev', Role.STUDENT, '2002-05-14'),
    member('s-02', 'Gabriel Oliveira', 'gabriel.oliveira@email.dev', Role.STUDENT, '1999-12-01'),
    member('s-03', 'Larissa Mendes', 'larissa.mendes@email.dev', Role.STUDENT, '2004-02-27'),
    member('s-04', 'Thiago Rocha', 'thiago.rocha@email.dev', Role.STUDENT, '1997-07-09'),
    member('s-05', 'Isabela Carvalho', 'isabela.carvalho@email.dev', Role.STUDENT, '2001-10-18'),
    member('s-06', 'Matheus Almeida', 'matheus.almeida@email.dev', Role.STUDENT, '2003-04-05'),
    member('s-07', 'Juliana Ribeiro', 'juliana.ribeiro@email.dev', Role.STUDENT, '1995-09-23'),
    member('s-08', 'Felipe Barbosa', 'felipe.barbosa@email.dev', Role.STUDENT, '2000-01-11'),
    member('s-09', 'Camila Teixeira', 'camila.teixeira@email.dev', Role.STUDENT, '2005-06-30'),
    member('s-10', 'Rodrigo Nunes', 'rodrigo.nunes@email.dev', Role.STUDENT, '1998-03-16')
]

export const MOCK_MEMBERS: UserResponseDTO[] = [...MOCK_TEACHERS, ...MOCK_STUDENTS]

// Redes sociais

export const MOCK_CURRICULUM: CompanyCurriculumDTO = {
    languages: [
        {
            language: Language.FRENCH,
            levels: [LanguageLevel.A2, LanguageLevel.B1, LanguageLevel.C1],
            certifications: [Certification.DELF, Certification.DALF]
        }
    ],
    targetAudiences: [TargetAudience.TEENAGERS, TargetAudience.ADULTS]
}

export const MOCK_SOCIAL_NETWORKS: SocialNetworkResponseDTO[] = [
    { id: 'sn-instagram', name: 'Instagram', icon: 'instagram' },
    { id: 'sn-facebook', name: 'Facebook', icon: 'facebook' },
    { id: 'sn-linkedin', name: 'LinkedIn', icon: 'linkedin' },
    { id: 'sn-youtube', name: 'YouTube', icon: 'youtube' },
    { id: 'sn-tiktok', name: 'TikTok', icon: 'tiktok' }
]

// Instituição

export const MOCK_COMPANY: CompanyResponseDTO = {
    id: MOCK_COMPANY_ID,
    publicName: PUBLIC_NAME,
    companyName: COMPANY_NAME,
    email: 'contato@escolamock.dev',
    phone: '(11) 98765-4321',
    cnpj: '12345678000190',
    address: 'Av. Paulista, 1000 - Bela Vista, São Paulo - SP',
    hasOnlineClass: true,
    isActive: true,
    principalTeacher: PRINCIPAL,
    socialNetworks: [
        { id: 'csn-1', socialNetworkId: 'sn-instagram', name: 'Instagram', icon: 'instagram', url: 'instagram.com/escolamock' },
        { id: 'csn-2', socialNetworkId: 'sn-facebook', name: 'Facebook', icon: 'facebook', url: 'facebook.com/escolamock' },
        { id: 'csn-3', socialNetworkId: 'sn-linkedin', name: 'LinkedIn', icon: 'linkedin', url: 'linkedin.com/company/escolamock' },
        { id: 'csn-4', socialNetworkId: 'sn-youtube', name: 'YouTube', icon: 'youtube', url: 'youtube.com/@escolamock' }
    ]
}

// Turmas

function toStudentSummary(student: UserResponseDTO) {
    return { id: student.id, name: student.name, email: student.email, birth: student.birth }
}

function course(
    id: string,
    name: string,
    language: Language,
    level: LanguageLevel,
    teacherIndex: number,
    studentIndexes: number[],
    startOffset: number,
    endOffset: number
): CourseClassResponseDTO {
    return {
        id,
        name,
        language,
        level,
        maxStudents: 12,
        teacher: MOCK_TEACHERS[teacherIndex],
        companyId: MOCK_COMPANY_ID,
        startDate: daysFromNow(startOffset),
        endDate: daysFromNow(endOffset),
        createdAt: daysFromNow(startOffset - 15),
        updatedAt: daysFromNow(startOffset - 15),
        students: studentIndexes.map(index => toStudentSummary(MOCK_STUDENTS[index]))
    }
}

export const MOCK_COURSES: CourseClassResponseDTO[] = [
    course('c-01', 'Français Débutant', Language.FRENCH, LanguageLevel.A1, 2, [0, 1, 2, 3, 4, 5], -40, 140),
    course('c-02', 'Français Intermédiaire', Language.FRENCH, LanguageLevel.B1, 4, [6, 7, 8], -60, 120),
    course('c-03', 'Préparation DELF B2', Language.FRENCH, LanguageLevel.B2, 1, [1, 4, 9], -20, 90),
    course('c-04', 'English Conversation', Language.ENGLISH, LanguageLevel.B2, 3, [2, 5, 7, 9], -30, 150),
    course('c-05', 'Español Básico', Language.SPANISH, LanguageLevel.A2, 5, [0, 3, 8], -10, 170),
    course('c-06', 'Français Avancé', Language.FRENCH, LanguageLevel.C1, 6, [6], -200, -15)
]

export const MOCK_COURSE_SUMMARIES: CourseClassSummaryDTO[] = MOCK_COURSES.map(({ students, teacher, ...rest }) => ({
    ...rest,
    teacher: teacher ? { id: teacher.id, name: teacher.name } : null,
    studentCount: students.length
}))

export function mockCourseStudents(courseId: string): StudentDTO[] {
    const found = MOCK_COURSES.find(item => item.id === courseId)
    if (!found) return []

    return found.students.map(student => ({ ...student, profilePhoto: '' }))
}

// Códigos de acesso

export const MOCK_ACCESS_CODES: AccessCodeResponseDTO[] = [
    { id: 'ac-1', code: 'FR4K9QZT', role: AccessCodeRole.STUDENT, active: true, createdAt: daysFromNow(-3), expiresAt: daysFromNow(27) },
    { id: 'ac-2', code: 'PROF7M2X', role: AccessCodeRole.TEACHER, active: true, createdAt: daysFromNow(-10), expiresAt: null },
    { id: 'ac-3', code: 'DELF2B8N', role: AccessCodeRole.STUDENT, active: true, createdAt: daysFromNow(-45), expiresAt: daysFromNow(-5) },
    { id: 'ac-4', code: 'ALU93HWE', role: AccessCodeRole.STUDENT, active: false, createdAt: daysFromNow(-60), expiresAt: null }
]

let generatedCodeCount = 0

export function mockNewAccessCode(role: AccessCodeRole, expiresAt: string | null): AccessCodeResponseDTO {
    generatedCodeCount++

    return {
        id: `ac-new-${generatedCodeCount}`,
        code: Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, 'X'),
        role,
        active: true,
        createdAt: new Date().toISOString(),
        expiresAt
    }
}

// Notificações

export const MOCK_NOTIFICATIONS: NotificationResponse[] = [
    {
        id: 'n-1',
        title: 'Nova turma criada',
        message: 'A turma Préparation DELF B2 foi criada e já está disponível.',
        type: 'CLASS_CREATED',
        createdAt: daysFromNow(-1),
        readAt: null
    },
    {
        id: 'n-2',
        title: 'Novo membro na instituição',
        message: 'Rodrigo Nunes entrou na instituição usando um código de acesso.',
        type: 'MEMBER_JOINED',
        createdAt: daysFromNow(-2),
        readAt: null
    },
    {
        id: 'n-3',
        title: 'Código de acesso expirado',
        message: 'O código DELF2B8N expirou e não aceita mais novos membros.',
        type: 'ACCESS_CODE_EXPIRED',
        createdAt: daysFromNow(-5),
        readAt: daysFromNow(-4)
    },
    {
        id: 'n-4',
        title: 'Nova turma criada',
        message: 'A turma Español Básico foi criada e já está disponível.',
        type: 'CLASS_CREATED',
        createdAt: daysFromNow(-10),
        readAt: daysFromNow(-9)
    }
]

// Questões

function alternatives(texts: string[], correctIndex: number): QuestionAlternativeResponseDTO[] {
    return texts.map((alternativeText, index) => ({
        id: `alt-${index}-${alternativeText.length}`,
        alternativeText,
        altOrder: index + 1,
        correct: index === correctIndex
    }))
}

export const MOCK_QUESTIONS: QuestionResponseDTO[] = [
    {
        id: 'q-1',
        authorId: 't-camille',
        companyId: MOCK_COMPANY_ID,
        privacy: 0,
        difficulty: Difficulty.EASY,
        questionType: QuestionType.MULTIPLE_CHOICE,
        header: 'Complete a frase',
        body: 'Je ___ étudiant à l\'université depuis deux ans.',
        footer: null,
        expectedAnswer: null,
        language: Language.FRENCH,
        alternatives: alternatives(['suis', 'es', 'est', 'sommes'], 0)
    },
    {
        id: 'q-2',
        authorId: 't-julie',
        companyId: MOCK_COMPANY_ID,
        privacy: 1,
        difficulty: Difficulty.MEDIUM,
        questionType: QuestionType.MULTIPLE_CHOICE,
        header: 'Compreensão de texto',
        body: 'Quel temps verbal est utilisé dans la phrase « Nous irons à Paris l\'été prochain » ?',
        footer: null,
        expectedAnswer: null,
        language: Language.FRENCH,
        alternatives: alternatives(['Passé composé', 'Futur simple', 'Imparfait', 'Conditionnel'], 1)
    },
    {
        id: 'q-3',
        authorId: 't-head',
        companyId: MOCK_COMPANY_ID,
        privacy: 0,
        difficulty: Difficulty.HARD,
        questionType: QuestionType.ESSAY_QUESTION,
        header: 'Production écrite (DELF B2)',
        body: 'Rédigez un article de 250 mots sur l\'impact des réseaux sociaux dans l\'apprentissage des langues.',
        footer: 'Respeite o limite de palavras.',
        expectedAnswer: 'Texto argumentativo com introdução, dois argumentos e conclusão.',
        language: Language.FRENCH,
        alternatives: []
    },
    {
        id: 'q-4',
        authorId: 't-lucas',
        companyId: MOCK_COMPANY_ID,
        privacy: 0,
        difficulty: Difficulty.VERY_EASY,
        questionType: QuestionType.MULTIPLE_CHOICE,
        header: 'Vocabulary',
        body: 'Choose the correct translation for "biblioteca".',
        footer: null,
        expectedAnswer: null,
        language: Language.ENGLISH,
        alternatives: alternatives(['Bookstore', 'Library', 'Bookcase', 'Laboratory'], 1)
    },
    {
        id: 'q-5',
        authorId: 't-ana',
        companyId: MOCK_COMPANY_ID,
        privacy: 1,
        difficulty: Difficulty.VERY_HARD,
        questionType: QuestionType.ESSAY_QUESTION,
        header: 'Expresión escrita',
        body: 'Escribe una carta formal solicitando información sobre un curso de verano en Salamanca.',
        footer: null,
        expectedAnswer: 'Carta formal com saudação, pedido claro e despedida adequada.',
        language: Language.SPANISH,
        alternatives: []
    }
]

export function mockQuestionPage(params: URLSearchParams): Page<QuestionResponseDTO> {
    const search = params.get('search')?.toLowerCase() ?? ''
    const filters: [keyof QuestionResponseDTO, string | null][] = [
        ['difficulty', params.get('difficulty')],
        ['questionType', params.get('questionType')],
        ['language', params.get('language')],
        ['privacy', params.get('privacy')]
    ]

    const content = MOCK_QUESTIONS.filter(question => {
        const text = `${question.header ?? ''} ${question.body ?? ''}`.toLowerCase()
        if (search && !text.includes(search)) return false

        return filters.every(([field, value]) => !value || String(question[field]) === value)
    })

    return {
        content,
        totalElements: content.length,
        totalPages: 1,
        size: content.length,
        number: 0,
        first: true,
        last: true,
        empty: content.length === 0
    }
}

export const MOCK_MANAGEMENT_DASHBOARD: ManagementDashboardDTO = {
    role: Role.ADMIN,
    totalClasses: 14,
    activeClasses: 11,
    activeClassesWithoutTeacher: 2,
    totalStudents: 186,
    activeTeachers: 9,
    studentsWithoutClass: 7,
    activeClassesByLevel: {
        [LanguageLevel.A1]: 3,
        [LanguageLevel.A2]: 2,
        [LanguageLevel.B1]: 3,
        [LanguageLevel.B2]: 2,
        [LanguageLevel.C1]: 1,
        [LanguageLevel.C2]: 0
    },
    studentsByCurrentLevel: {
        [LanguageLevel.A1]: 41,
        [LanguageLevel.A2]: 38,
        [LanguageLevel.B1]: 52,
        [LanguageLevel.B2]: 31,
        [LanguageLevel.C1]: 12,
        [LanguageLevel.C2]: 3
    },
    studentsWithLearningProfile: 124,
    learningGoals: {
        [LearningGoal.PROFESSIONAL]: 64,
        [LearningGoal.CERTIFICATION]: 47,
        [LearningGoal.TRAVEL]: 29,
        [LearningGoal.ACADEMIC]: 18,
        [LearningGoal.CONVERSATION]: 12
    }
}

export const MOCK_TEACHER_DASHBOARD: TeacherDashboardDTO = {
    role: Role.TEACHER,
    totalClasses: 5,
    activeClasses: 4,
    totalStudents: 63,
    ownQuestions: 84,
    institutionQuestions: 212,
    totalQuestions: 296,
    studentsByCurrentLevel: {
        [LanguageLevel.A1]: 8,
        [LanguageLevel.A2]: 14,
        [LanguageLevel.B1]: 22,
        [LanguageLevel.B2]: 13,
        [LanguageLevel.C1]: 5,
        [LanguageLevel.C2]: 1
    },
    learningGoals: {
        [LearningGoal.PROFESSIONAL]: 15,
        [LearningGoal.CERTIFICATION]: 21,
        [LearningGoal.ACADEMIC]: 4,
        [LearningGoal.TRAVEL]: 7,
        [LearningGoal.CONVERSATION]: 9,
        [LearningGoal.IMMIGRATION]: 0,
        [LearningGoal.PERSONAL]: 2
    },
    prioritySkills: {
        [LanguageSkill.READING]: 12,
        [LanguageSkill.WRITING]: 18,
        [LanguageSkill.LISTENING]: 23,
        [LanguageSkill.SPEAKING]: 31
    }
}

export function mockNotificationPage(params: URLSearchParams): Page<NotificationResponse> {
    const unreadOnly = params.get('unread') === 'true'
    const content = MOCK_NOTIFICATIONS.filter(notification => !unreadOnly || notification.readAt === null)

    return {
        content,
        totalElements: content.length,
        totalPages: 1,
        size: content.length,
        number: 0,
        first: true,
        last: true,
        empty: content.length === 0
    }
}

export function mockNotificationCounts(): NotificationCountResponse {
    return {
        total: MOCK_NOTIFICATIONS.length,
        unread: MOCK_NOTIFICATIONS.filter(notification => notification.readAt === null).length
    }
}

// Redação

export const MOCK_ESSAY_QUOTA: EssayQuotaDTO = {
    used: 3,
    limit: 10,
    resetsAt: daysFromNow(12)
}

export const MOCK_ESSAY_BASE_TEXTS: EssayBaseTextSummaryDTO[] = [
    {
        id: 'ebt-1',
        title: 'Le télétravail, une chance pour tous ?',
        instructions: 'Vous écrivez un article pour le journal de votre ville : donnez votre opinion sur le télétravail en vous appuyant sur le document.',
        category: EssayCategory.DAILY_LIFE,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.B1_B2,
        minWordCount: 160
    },
    {
        id: 'ebt-2',
        title: 'Mon jeu vidéo préféré',
        instructions: 'Écrivez un message à un ami sur un jeu vidéo que vous aimez et expliquez pourquoi.',
        category: EssayCategory.GAMES,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.A1_A2,
        minWordCount: 60
    },
    {
        id: 'ebt-3',
        title: 'Le football unit-il ou divise-t-il ?',
        instructions: 'Écrivez un article pour un forum sur le rôle du football dans la société, avec des exemples.',
        category: EssayCategory.SPORTS,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.B1_B2,
        minWordCount: 160
    },
    {
        id: 'ebt-4',
        title: "L'Union européenne face aux crises mondiales",
        instructions: "Rédigez un essai argumenté sur le rôle de l'Union européenne dans la diplomatie internationale.",
        category: EssayCategory.INTERNATIONAL_POLITICS,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.C1_C2,
        minWordCount: 250
    },
    {
        id: 'ebt-5',
        title: 'Les sanctions peuvent-elles empêcher les conflits armés ?',
        instructions: "Rédigez un essai d'opinion pour discuter si les sanctions économiques sont efficaces pour empêcher les guerres.",
        category: EssayCategory.CONFLICTS,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.C1_C2,
        minWordCount: 250
    },
    {
        id: 'ebt-6',
        title: "L'intelligence artificielle à l'école",
        instructions: "Vous participez à un débat en ligne : prenez position sur l'usage de l'IA par les élèves et argumentez.",
        category: EssayCategory.TECHNOLOGY,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.B1_B2,
        minWordCount: 250
    }
]
