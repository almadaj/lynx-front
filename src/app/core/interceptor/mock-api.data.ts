import { AccessCodeResponseDTO } from '../../models/accessCode.model'
import { CompanyResponseDTO } from '../../models/company.model'
import {
    CourseClassResponseDTO,
    CourseClassScheduleDTO,
    CourseClassSummaryDTO,
    StudentDTO,
    UpdateCourseClassDTO
} from '../../models/courseClass.model'
import { ManagementDashboardDTO, TeacherDashboardDTO } from '../../models/dashboard.model'
import { Certification, CompanyCurriculumDTO, TargetAudience } from '../../models/curriculum.model'
import {
    CertificationProfileSummaryDTO,
    EssayAiStatus,
    EssayBaseTextResponseDTO,
    EssayBaseTextSummaryDTO,
    EssayCategory,
    EssayCorrectionRequestDTO,
    EssayCorrectionDetailDTO,
    EssayCorrectionSummaryDTO,
    EssayCriterionScore,
    EssayError,
    EssayErrorCategory,
    EssayQuotaDTO,
    EssayRecommendedLevel,
    EssayReviewStatus,
    EssayTeacherReviewRequestDTO
} from '../../models/essay.model'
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
export const MOCK_USER_ID = 'mock-user'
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
    endOffset: number,
    schedules: CourseClassScheduleDTO[] = []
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
        students: studentIndexes.map(index => toStudentSummary(MOCK_STUDENTS[index])),
        schedules
    }
}

function slot(dayOfWeek: CourseClassScheduleDTO['dayOfWeek'], startTime: string, endTime: string): CourseClassScheduleDTO {
    return { dayOfWeek, startTime, endTime }
}

export const MOCK_COURSES: CourseClassResponseDTO[] = [
    course('c-01', 'Français Débutant', Language.FRENCH, LanguageLevel.A1, 2, [0, 1, 2, 3, 4, 5], -40, 140,
        [slot('MONDAY', '19:00:00', '20:30:00')]),
    course('c-02', 'Français Intermédiaire', Language.FRENCH, LanguageLevel.B1, 4, [6, 7, 8], -60, 120,
        [slot('TUESDAY', '18:00:00', '19:30:00'), slot('THURSDAY', '19:00:00', '20:30:00')]),
    course('c-03', 'Préparation DELF B2', Language.FRENCH, LanguageLevel.B2, 1, [1, 4, 9], -20, 90),
    course('c-04', 'English Conversation', Language.ENGLISH, LanguageLevel.B2, 3, [2, 5, 7, 9], -30, 150),
    course('c-05', 'Español Básico', Language.SPANISH, LanguageLevel.A2, 5, [0, 3, 8], -10, 170),
    course('c-06', 'Français Avancé', Language.FRENCH, LanguageLevel.C1, 6, [6], -200, -15)
]

// Função para que a listagem reflita edições feitas no modo mock.
// Mesma regra do backend: aluno só recebe turmas ativas.
export function mockCourseSummaries(status: string, role: Role): CourseClassSummaryDTO[] {
    const now = new Date()
    const isActive = (endDate: string) => !endDate || new Date(endDate) >= now
    const wantsActive = status !== 'INACTIVE'

    if (!wantsActive && role === Role.STUDENT) return []

    return MOCK_COURSES.filter(item => isActive(item.endDate) === wantsActive).map(({ students, teacher, ...rest }) => ({
        ...rest,
        teacher: teacher ? { id: teacher.id, name: teacher.name } : null,
        studentCount: students.length
    }))
}

export function mockUpdateCourse(courseId: string, dto: UpdateCourseClassDTO): CourseClassResponseDTO | null {
    const found = MOCK_COURSES.find(item => item.id === courseId)
    if (!found) return null

    const { teacherId, ...fields } = dto
    Object.assign(found, fields)

    if (teacherId) {
        found.teacher = MOCK_TEACHERS.find(item => item.id === teacherId) ?? found.teacher
    }

    return found
}

export function mockAddCourseStudents(courseId: string, userIds: string[]): void {
    const found = MOCK_COURSES.find(item => item.id === courseId)
    if (!found) return

    MOCK_STUDENTS
        .filter(student => userIds.includes(student.id))
        .forEach(student => found.students.push(toStudentSummary(student)))
}

export function mockRemoveCourseStudent(courseId: string, studentId: string): void {
    const found = MOCK_COURSES.find(item => item.id === courseId)
    if (!found) return

    found.students = found.students.filter(student => student.id !== studentId)
}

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

const MOCK_ESSAY_BASE_TEXTS: EssayBaseTextResponseDTO[] = [
    {
        id: 'ebt-1',
        title: 'Le télétravail, une chance pour tous ?',
        content: "Depuis la crise sanitaire, le télétravail s'est installé dans de nombreuses entreprises françaises. Selon une enquête récente, près d'un salarié sur trois travaille au moins un jour par semaine à domicile. Les défenseurs du télétravail soulignent le temps gagné dans les transports, une meilleure concentration et un équilibre plus sain entre vie professionnelle et vie personnelle. Mais ses détracteurs rappellent que tous les métiers ne peuvent pas être exercés à distance, que l'isolement pèse sur le moral de certains salariés et que la frontière entre le travail et la maison devient de plus en plus floue. Les entreprises, de leur côté, hésitent entre économies de bureaux et perte de cohésion des équipes.",
        instructions: 'Vous écrivez un article pour le journal de votre ville : donnez votre opinion sur le télétravail en vous appuyant sur le document.',
        category: EssayCategory.DAILY_LIFE,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.B1_B2,
        minWordCount: 160,
        privacy: 1,
        authorId: MOCK_USER_ID,
        authorName: 'Usuário Mock',
        companyId: MOCK_COMPANY_ID,
        createdAt: daysFromNow(-30)
    },
    {
        id: 'ebt-2',
        title: 'Mon jeu vidéo préféré',
        content: "Les jeux vidéo font partie de la vie de millions de jeunes. Certains préfèrent les jeux de construction, d'autres les jeux de sport ou d'aventure. On peut jouer seul, en famille ou en ligne avec des amis. Pour beaucoup, un jeu vidéo est un moyen de se détendre après l'école, mais aussi d'apprendre à collaborer et à résoudre des problèmes.",
        instructions: 'Écrivez un message à un ami sur un jeu vidéo que vous aimez et expliquez pourquoi.',
        category: EssayCategory.GAMES,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.A1_A2,
        minWordCount: 60,
        privacy: 2,
        authorId: MOCK_USER_ID,
        authorName: 'Usuário Mock',
        companyId: MOCK_COMPANY_ID,
        createdAt: daysFromNow(-25)
    },
    {
        id: 'ebt-3',
        title: 'Le football unit-il ou divise-t-il ?',
        content: "Chaque week-end, des millions de personnes regardent un match de football. Dans les stades comme dans les cafés, des inconnus chantent ensemble et partagent les mêmes émotions. Pendant la Coupe du monde, des pays entiers s'arrêtent pour soutenir leur équipe. Pourtant, le football est aussi le théâtre de rivalités violentes, d'insultes racistes et de bagarres entre supporters. Certains clubs investissent dans des programmes sociaux, tandis que d'autres sont critiqués pour l'argent démesuré des transferts.",
        instructions: 'Écrivez un article pour un forum sur le rôle du football dans la société, avec des exemples.',
        category: EssayCategory.SPORTS,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.B1_B2,
        minWordCount: 160,
        privacy: 1,
        authorId: 't-camille',
        authorName: 'Camille Bernard',
        companyId: MOCK_COMPANY_ID,
        createdAt: daysFromNow(-18)
    },
    {
        id: 'ebt-4',
        title: "L'Union européenne face aux crises mondiales",
        content: "Face à la guerre, aux crises énergétiques et au changement climatique, l'Union européenne cherche à parler d'une seule voix sur la scène internationale. Ses partisans estiment qu'aucun pays européen ne peut, seul, peser face aux grandes puissances, et que l'Union a déjà montré sa capacité à agir, par exemple avec des sanctions coordonnées ou des achats communs de vaccins. Ses critiques soulignent au contraire la lenteur des décisions, qui exigent souvent l'unanimité des États membres, et les divisions profondes entre pays sur la défense, l'immigration ou les relations avec la Chine. La question d'une véritable politique étrangère commune reste ouverte.",
        instructions: "Rédigez un essai argumenté sur le rôle de l'Union européenne dans la diplomatie internationale.",
        category: EssayCategory.INTERNATIONAL_POLITICS,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.C1_C2,
        minWordCount: 250,
        privacy: 0,
        authorId: 't-lucas',
        authorName: 'Lucas Ferreira',
        companyId: MOCK_COMPANY_ID,
        createdAt: daysFromNow(-12)
    },
    {
        id: 'ebt-5',
        title: 'Les sanctions peuvent-elles empêcher les conflits armés ?',
        content: "Les sanctions économiques sont devenues l'un des principaux outils de la diplomatie : gel des avoirs, interdiction d'exporter certaines technologies, embargo sur le pétrole. Leurs défenseurs y voient une alternative à l'intervention militaire, capable d'affaiblir un régime sans faire couler le sang. Mais de nombreux économistes rappellent que les sanctions touchent d'abord les populations civiles, qu'elles sont souvent contournées grâce à des pays tiers et qu'elles mettent des années à produire des effets, quand elles en produisent.",
        instructions: "Rédigez un essai d'opinion pour discuter si les sanctions économiques sont efficaces pour empêcher les guerres.",
        category: EssayCategory.CONFLICTS,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.C1_C2,
        minWordCount: 250,
        privacy: 1,
        authorId: MOCK_USER_ID,
        authorName: 'Usuário Mock',
        companyId: MOCK_COMPANY_ID,
        createdAt: daysFromNow(-7)
    },
    {
        id: 'ebt-6',
        title: "L'intelligence artificielle à l'école",
        content: "Des outils d'intelligence artificielle capables de rédiger un texte, de résoudre un exercice de mathématiques ou de traduire un document en quelques secondes sont désormais accessibles à tous les élèves. Certains enseignants les intègrent à leurs cours pour personnaliser l'apprentissage et aider les élèves en difficulté. D'autres craignent la triche généralisée et la perte de l'esprit critique. Plusieurs pays réfléchissent à des règles communes, entre interdiction pure et simple et apprentissage encadré de ces outils.",
        instructions: "Vous participez à un débat en ligne : prenez position sur l'usage de l'IA par les élèves et argumentez.",
        category: EssayCategory.TECHNOLOGY,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.B1_B2,
        minWordCount: 250,
        privacy: 1,
        authorId: 't-julie',
        authorName: 'Julie Martin',
        companyId: MOCK_COMPANY_ID,
        createdAt: daysFromNow(-2)
    },
    // Fora do alcance do usuário mock: somem pela regra de visibilidade, exceto o público de outra instituição
    {
        id: 'ebt-7',
        title: 'Faut-il interdire les voitures en centre-ville ?',
        content: "De plus en plus de villes européennes limitent l'accès des voitures à leur centre : zones piétonnes, péages urbains, vitesse réduite à 30 km/h. Les habitants profitent d'un air plus pur et de rues plus calmes, mais les commerçants et les personnes qui vivent loin des transports en commun s'inquiètent.",
        instructions: 'Écrivez un article pour le blog de votre école : êtes-vous pour ou contre ?',
        category: EssayCategory.ENVIRONMENT,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.B1_B2,
        minWordCount: 160,
        privacy: 0,
        authorId: 't-other-1',
        authorName: 'Professora de outra escola',
        companyId: 'other-company',
        createdAt: daysFromNow(-40)
    },
    {
        id: 'ebt-8',
        title: 'Texte interne d\'une autre école',
        content: "Texte réservé à une autre école.",
        instructions: 'Institucional de outra instituição: não deve aparecer.',
        category: EssayCategory.EDUCATION,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.A1_A2,
        minWordCount: 60,
        privacy: 1,
        authorId: 't-other-1',
        authorName: 'Professora de outra escola',
        companyId: 'other-company',
        createdAt: daysFromNow(-35)
    },
    {
        id: 'ebt-9',
        title: 'Brouillon de Julie',
        content: "Brouillon en cours d'écriture.",
        instructions: 'Privado de outro professor: não deve aparecer.',
        category: EssayCategory.CULTURE,
        language: Language.FRENCH,
        recommendedLevel: EssayRecommendedLevel.B1_B2,
        minWordCount: 160,
        privacy: 2,
        authorId: 't-julie',
        authorName: 'Julie Martin',
        companyId: MOCK_COMPANY_ID,
        createdAt: daysFromNow(-1)
    }
]

function toBaseTextSummary(baseText: EssayBaseTextResponseDTO): EssayBaseTextSummaryDTO {
    const { content, instructions, ...summary } = baseText
    return summary
}

// Mesma regra do backend: públicos, institucionais da instituição e privados do autor
function canSeeBaseText(baseText: EssayBaseTextResponseDTO, userId: string, companyId: string): boolean {
    if (baseText.privacy === 0) return true
    if (baseText.privacy === 1) return baseText.companyId === companyId
    return baseText.authorId === userId
}

export function mockVisibleBaseTexts(userId: string, companyId: string, params?: URLSearchParams): EssayBaseTextSummaryDTO[] {
    const search = params?.get('search')?.toLowerCase() ?? ''
    const privacy = params?.get('privacy')
    const category = params?.get('category')
    const language = params?.get('language')
    const recommendedLevel = params?.get('recommendedLevel')
    const author = params?.get('author')

    return MOCK_ESSAY_BASE_TEXTS
        .filter(baseText => canSeeBaseText(baseText, userId, companyId))
        .filter(baseText => !privacy || baseText.privacy === Number(privacy))
        .filter(baseText => !search || baseText.title.toLowerCase().includes(search))
        .filter(baseText => !category || baseText.category === category)
        .filter(baseText => !language || baseText.language === language)
        .filter(baseText => !recommendedLevel || baseText.recommendedLevel === recommendedLevel)
        .filter(baseText => !author || (baseText.authorId === userId) === (author === 'MINE'))
        .map(toBaseTextSummary)
}

export function mockBaseText(id: string, userId: string, companyId: string): EssayBaseTextResponseDTO | null {
    return MOCK_ESSAY_BASE_TEXTS.find(baseText => baseText.id === id && canSeeBaseText(baseText, userId, companyId)) ?? null
}

// Grade DELF/DALF: 5 critérios de 0 a 5 (rótulos em português na interface)
const DELF_CRITERIA: Pick<EssayCriterionScore, 'code' | 'label'>[] = [
    { code: 'TASK_COMPLETION', label: 'Realização da tarefa' },
    { code: 'COHERENCE_COHESION', label: 'Coerência e coesão' },
    { code: 'SOCIOLINGUISTIC', label: 'Adequação sociolinguística' },
    { code: 'LEXICON', label: 'Léxico' },
    { code: 'MORPHOSYNTAX', label: 'Morfossintaxe' }
]

function delfCriteria(scores: number[], comments: string[]): EssayCriterionScore[] {
    return DELF_CRITERIA.map((criterion, index) => ({
        ...criterion,
        score: scores[index],
        maxScore: 5,
        comment: comments[index] ?? ''
    }))
}

function sumScores(criteria: EssayCriterionScore[]): number {
    return criteria.reduce((total, criterion) => total + criterion.score, 0)
}

function essayCorrection(
    id: string,
    studentIndex: number,
    className: string,
    baseTextIndex: number,
    attemptNumber: number,
    correctedOffset: number,
    reviewStatus: EssayReviewStatus,
    text: string,
    scores: number[],
    comments: string[],
    errors: EssayError[],
    generalFeedback: string
): EssayCorrectionDetailDTO {
    const student = MOCK_STUDENTS[studentIndex]
    const baseText = MOCK_ESSAY_BASE_TEXTS[baseTextIndex]
    const criteria = delfCriteria(scores, comments)
    const aiScore = sumScores(criteria)

    return {
        id,
        baseTextId: baseText.id,
        baseTextTitle: baseText.title,
        studentId: student.id,
        studentName: student.name,
        className,
        language: baseText.language,
        attemptNumber,
        wordCount: text.trim().split(/\s+/).length,
        aiScore,
        score: aiScore,
        maxScore: 25,
        correctedAt: daysFromNow(correctedOffset),
        aiStatus: EssayAiStatus.COMPLETED,
        createdAt: daysFromNow(correctedOffset),
        requestTeacherReview: reviewStatus !== EssayReviewStatus.NOT_REQUESTED,
        reviewStatus,
        reviewRequestedAt: reviewStatus === EssayReviewStatus.NOT_REQUESTED ? null : daysFromNow(correctedOffset),
        instructions: baseText.instructions,
        minWordCount: baseText.minWordCount,
        text,
        criteria,
        errors,
        generalFeedback,
        teacherReview: null
    }
}

const reviewedCorrection = essayCorrection(
    'ec-4', 6, 'Français Intermédiaire', 2, 1, -6, EssayReviewStatus.REVIEWED,
    "Le football est le sport le plus populaire du monde. Pour moi, il unit les gens parce que tout le monde peut jouer, " +
    "les riches et les pauvres. Pendant la Coupe du monde, toute la ville regarde les matchs ensemble. Mais parfois, " +
    "les supporters sont violent et il y a des bagarres dans les stades. Je pense que le football unit plus qu'il divise.",
    [3, 3, 4, 3, 2],
    ['Opinião clara, mas faltam exemplos.', 'Boa ordem; falta conclusão.', 'Registro adequado ao fórum.', 'Vocabulário simples.', 'Erros de concordância.'],
    [{ category: EssayErrorCategory.AGREEMENT, excerpt: 'sont violent', suggestion: 'sont violents', explanation: 'O adjetivo concorda com "supporters", no plural.' }],
    'Texto claro, mas curto para o mínimo de 160 palavras. Desenvolva os exemplos.'
)

// Estado em memória: a revisão do professor atualiza a lista durante a sessão do mock
let essayCorrectionsState: EssayCorrectionDetailDTO[] = [
    essayCorrection(
        'ec-1', 0, 'Français Débutant', 1, 1, -1, EssayReviewStatus.REQUESTED,
        "Salut Paul ! Mon jeu vidéo préféré est Minecraft. Je joue avec mes amis le weekend. On construit des maisons " +
        "et des chateaux. J'aime ce jeu parce que il est créatif et on peut jouer ensemble. Tu veux jouer avec nous ?",
        [4, 3, 4, 3, 3],
        ['Cumpre a tarefa.', 'Ideias encadeadas.', 'Bom tom para um amigo.', 'Vocabulário adequado.', 'Falta elisão.'],
        [
            { category: EssayErrorCategory.SPELLING, excerpt: 'chateaux', suggestion: 'châteaux', explanation: 'Falta o acento circunflexo.' },
            { category: EssayErrorCategory.SYNTAX, excerpt: 'parce que il', suggestion: "parce qu'il", explanation: 'Elisão obrigatória antes de vogal.' }
        ],
        'Boa mensagem, direta e simpática. Atenção à elisão e aos acentos.'
    ),
    essayCorrection(
        'ec-2', 1, 'Préparation DELF B2', 0, 1, -2, EssayReviewStatus.REQUESTED,
        "Le télétravail est devenu une réalité pour beaucoup de travailleurs depuis la pandémie. D'un côté, il permet " +
        "de gagner du temps et de mieux concilier vie professionnelle et vie familiale. De l'autre, il peut isoler les " +
        "salariés et rendre la communication plus difficile. Selon le document, la moitié des employés voudraient " +
        "travailler de chez eux deux jours par semaine. À mon avis, une solution hybride est la meilleur option.",
        [3, 4, 3, 4, 3],
        ['Posição clara, argumentos curtos.', 'Conectores bem usados.', 'Registro de jornal adequado.', 'Bom vocabulário.', 'Erro de concordância.'],
        [{ category: EssayErrorCategory.AGREEMENT, excerpt: 'la meilleur option', suggestion: 'la meilleure option', explanation: '"Option" é feminino.' }],
        'Argumentação equilibrada. Para o B2, desenvolva cada argumento com exemplos.'
    ),
    essayCorrection(
        'ec-3', 2, 'Français Débutant', 1, 1, -3, EssayReviewStatus.NOT_REQUESTED,
        "Bonjour Marie, mon jeu préféré est Mario Kart. C'est un jeu de course très amusant. Je joue avec ma soeur le soir.",
        [3, 3, 4, 3, 4],
        ['Tarefa cumprida.', 'Texto curto.', 'Registro adequado.', 'Vocabulário básico.', 'Frases corretas.'],
        [],
        'Mensagem correta. Explique melhor por que você gosta do jogo.'
    ),
    {
        ...reviewedCorrection,
        score: 16,
        teacherReview: {
            reviewerName: 'Usuário Mock',
            score: 16,
            criteria: (reviewedCorrection.criteria ?? []).map(criterion =>
                criterion.code === 'TASK_COMPLETION' ? { ...criterion, score: 4, comment: 'Exemplo da Copa conta.' } : criterion
            ),
            comments: [
                {
                    excerpt: 'sont violent',
                    startIndex: reviewedCorrection.text.indexOf('sont violent'),
                    endIndex: reviewedCorrection.text.indexOf('sont violent') + 'sont violent'.length,
                    category: EssayErrorCategory.AGREEMENT,
                    suggestion: 'sont violents',
                    comment: 'O adjetivo concorda com "supporters".'
                }
            ],
            generalComment: 'Bom trabalho. Revise a concordância dos adjetivos.',
            reviewedAt: daysFromNow(-4)
        }
    },
    essayCorrection(
        'ec-5', 9, 'Préparation DELF B2', 5, 2, -1, EssayReviewStatus.REQUESTED,
        "L'intelligence artificielle est déjà présente dans les écoles. Certains professeurs pensent qu'elle aide les " +
        "élèves à apprendre plus vite, d'autres craignent que les élèves ne réfléchissent plus par eux-mêmes. Je suis " +
        "convaincu que l'IA peut être un outil utile, à condition que les enseignants apprend aux élèves à l'utiliser.",
        [4, 4, 4, 4, 2],
        ['Posição bem defendida.', 'Boa progressão.', 'Registro de debate.', 'Vocabulário rico.', 'Subjuntivo incorreto.'],
        [{ category: EssayErrorCategory.SYNTAX, excerpt: 'apprend', suggestion: 'apprennent', explanation: '"À condition que" pede subjuntivo, no plural.' }],
        'Ótima evolução em relação à primeira tentativa. Revise o subjuntivo.'
    ),
    essayCorrection(
        'ec-6', 7, 'Français Intermédiaire', 2, 1, -9, EssayReviewStatus.NOT_REQUESTED,
        "Le football divise parfois les gens. Les supporters de deux équipes peuvent se disputer. Mais il unit aussi " +
        "les familles qui regardent les matchs ensemble le dimanche.",
        [3, 3, 3, 3, 4],
        ['Opinião pouco desenvolvida.', 'Texto curto.', 'Registro adequado.', 'Vocabulário simples.', 'Frases corretas.'],
        [],
        'Abaixo do mínimo de palavras. Acrescente exemplos e uma conclusão.'
    )
]

function toCorrectionSummary(detail: EssayCorrectionDetailDTO): EssayCorrectionSummaryDTO {
    const {
        instructions, minWordCount, text, criteria, errors, generalFeedback, teacherReview, requestTeacherReview, rubric,
        ...summary
    } = detail
    return summary
}

// Pedidos de correção primeiro, depois as mais recentes
export function mockEssayCorrections(params: URLSearchParams): EssayCorrectionSummaryDTO[] {
    const reviewStatus = params.get('reviewStatus')
    const search = params.get('search')?.toLowerCase() ?? ''

    return essayCorrectionsState
        .filter(item => !reviewStatus || item.reviewStatus === reviewStatus)
        .filter(item => !search || `${item.studentName} ${item.baseTextTitle}`.toLowerCase().includes(search))
        .sort((a, b) =>
            Number(b.reviewStatus === EssayReviewStatus.REQUESTED) - Number(a.reviewStatus === EssayReviewStatus.REQUESTED)
            || b.createdAt.localeCompare(a.createdAt))
        .map(toCorrectionSummary)
}

export function mockEssayCorrection(id: string): EssayCorrectionDetailDTO | null {
    return essayCorrectionsState.find(item => item.id === id) ?? null
}

// Tentativas do próprio aluno para um texto de base, da primeira à mais recente
export function mockEssayAttempts(baseTextId: string, studentId: string): EssayCorrectionDetailDTO[] {
    return essayCorrectionsState
        .filter(item => item.baseTextId === baseTextId && item.studentId === studentId)
        .sort((a, b) => a.attemptNumber - b.attemptNumber)
}

// Pedido de correção depois do resultado: idempotente; já corrigida não muda
export function mockEssayReviewRequest(id: string): EssayCorrectionDetailDTO | null {
    const correction = mockEssayCorrection(id)
    if (!correction || correction.reviewStatus !== EssayReviewStatus.NOT_REQUESTED) return correction

    const updated = { ...correction, reviewStatus: EssayReviewStatus.REQUESTED, reviewRequestedAt: new Date().toISOString() }
    essayCorrectionsState = essayCorrectionsState.map(item => item.id === id ? updated : item)
    return updated
}

export function mockEssayReview(id: string, dto: EssayTeacherReviewRequestDTO): EssayCorrectionDetailDTO | null {
    const correction = mockEssayCorrection(id)
    if (!correction) return null

    const criteria = (correction.criteria ?? []).map(criterion => {
        const reviewed = dto.criteria.find(item => item.code === criterion.code)
        return reviewed ? { ...criterion, score: reviewed.score, comment: reviewed.comment } : criterion
    })
    const score = sumScores(criteria)

    const updated: EssayCorrectionDetailDTO = {
        ...correction,
        score,
        reviewStatus: EssayReviewStatus.REVIEWED,
        teacherReview: {
            reviewerName: 'Usuário Mock',
            score,
            criteria,
            comments: dto.comments,
            generalComment: dto.generalComment,
            reviewedAt: new Date().toISOString()
        }
    }

    essayCorrectionsState = essayCorrectionsState.map(item => item.id === id ? updated : item)
    return updated
}

// Envio da redação

export const MOCK_CERTIFICATION_PROFILES: CertificationProfileSummaryDTO[] = [
    { code: 'DELF_B1', label: 'DELF B1', language: Language.FRENCH, targetLevel: LanguageLevel.B1, maxScore: 25 },
    { code: 'DELF_B2', label: 'DELF B2', language: Language.FRENCH, targetLevel: LanguageLevel.B2, maxScore: 25 },
    { code: 'DALF_C1', label: 'DALF C1', language: Language.FRENCH, targetLevel: LanguageLevel.C1, maxScore: 25 },
    { code: 'DALF_C2', label: 'DALF C2', language: Language.FRENCH, targetLevel: LanguageLevel.C2, maxScore: 25 }
]

// Erros comuns de alunos de francês, que a "IA" do mock aponta na correção
const MOCK_SPELLING_RULES: { wrong: string, suggestions: string[], explanation: string }[] = [
    { wrong: 'tres', suggestions: ['très'], explanation: 'Falta o acento grave.' },
    { wrong: 'meme', suggestions: ['même'], explanation: 'Falta o acento circunflexo.' },
    { wrong: 'ecole', suggestions: ['école'], explanation: 'Falta o acento agudo.' },
    { wrong: 'probleme', suggestions: ['problème'], explanation: 'Falta o acento grave.' },
    { wrong: 'chateaux', suggestions: ['châteaux'], explanation: 'Falta o acento circunflexo.' },
    { wrong: 'beacoup', suggestions: ['beaucoup'], explanation: 'Letras trocadas.' },
    { wrong: 'aujourdhui', suggestions: ["aujourd'hui"], explanation: 'Leva apóstrofo.' },
    { wrong: 'parce que il', suggestions: ["parce qu'il"], explanation: 'Elisão obrigatória antes de vogal.' },
    { wrong: 'je pense que il', suggestions: ["je pense qu'il"], explanation: 'Elisão obrigatória antes de vogal.' },
    { wrong: 'societe', suggestions: ['société'], explanation: 'Faltam os acentos agudos.' }
]

function mockSpellingErrors(text: string): EssayError[] {
    const lowerText = text.toLowerCase()

    return MOCK_SPELLING_RULES
        .flatMap(rule => {
            const issues: { startIndex: number, error: EssayError }[] = []
            const pattern = new RegExp(`(?<![\\p{L}'])${rule.wrong}(?![\\p{L}])`, 'gu')

            for (const match of lowerText.matchAll(pattern)) {
                const startIndex = match.index ?? 0
                issues.push({
                    startIndex,
                    error: {
                        category: EssayErrorCategory.SPELLING,
                        excerpt: text.slice(startIndex, startIndex + rule.wrong.length),
                        suggestion: rule.suggestions[0],
                        explanation: rule.explanation
                    }
                })
            }

            return issues
        })
        .sort((a, b) => a.startIndex - b.startIndex)
        .map(issue => issue.error)
}

// Nota fictícia: tira pontos por palavra errada e por ficar abaixo do mínimo
export function mockEssaySubmit(dto: EssayCorrectionRequestDTO, studentId: string, studentName: string): EssayCorrectionDetailDTO | null {
    const baseText = MOCK_ESSAY_BASE_TEXTS.find(item => item.id === dto.baseTextId)
    if (!baseText) return null

    const spellingErrors = mockSpellingErrors(dto.text)
    const wordCount = dto.text.trim().split(/\s+/).filter(Boolean).length
    const belowMinimum = wordCount < baseText.minWordCount
    const scores = [
        belowMinimum ? 2.5 : 4,
        3.5,
        4,
        Math.max(1, 4 - spellingErrors.length * 0.5),
        3
    ]
    const criteria = delfCriteria(scores, [
        belowMinimum ? `Abaixo do mínimo de ${baseText.minWordCount} palavras.` : 'Cumpre a tarefa pedida.',
        'Ideias bem encadeadas.',
        'Registro adequado.',
        spellingErrors.length ? 'Atenção à ortografia.' : 'Vocabulário adequado.',
        'Revise a concordância.'
    ])
    const aiScore = sumScores(criteria)
    const now = new Date().toISOString()
    const attemptNumber = essayCorrectionsState.filter(item => item.studentId === studentId && item.baseTextId === baseText.id).length + 1

    const correction: EssayCorrectionDetailDTO = {
        id: `ec-${Date.now()}`,
        baseTextId: baseText.id,
        baseTextTitle: baseText.title,
        studentId,
        studentName,
        className: null,
        language: baseText.language,
        attemptNumber,
        wordCount,
        aiScore,
        score: aiScore,
        maxScore: 25,
        correctedAt: now,
        // O mock não tem fila nem SSE: a "IA" responde na hora
        aiStatus: EssayAiStatus.COMPLETED,
        createdAt: now,
        requestTeacherReview: dto.requestTeacherReview,
        reviewStatus: dto.requestTeacherReview ? EssayReviewStatus.REQUESTED : EssayReviewStatus.NOT_REQUESTED,
        reviewRequestedAt: dto.requestTeacherReview ? now : null,
        instructions: baseText.instructions,
        minWordCount: baseText.minWordCount,
        text: dto.text,
        criteria,
        errors: spellingErrors,
        generalFeedback: 'Correção gerada pelo mock. Revise os pontos de cada critério.',
        teacherReview: null
    }

    essayCorrectionsState = [correction, ...essayCorrectionsState]
    MOCK_ESSAY_QUOTA.used = Math.min(MOCK_ESSAY_QUOTA.used + 1, MOCK_ESSAY_QUOTA.limit)
    return correction
}
