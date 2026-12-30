import { Language, LanguageLevel } from "./language.model";
import { UserResponseDTO } from "./user.model";

export type DayOfWeek =
    | 'MONDAY'
    | 'TUESDAY'
    | 'WEDNESDAY'
    | 'THURSDAY'
    | 'FRIDAY'
    | 'SATURDAY'
    | 'SUNDAY';

// Ativa: sem data de término ou com término ainda não alcançado
export type CourseClassStatus = 'ACTIVE' | 'INACTIVE';

// Horários no formato HH:mm (o backend pode devolver HH:mm:ss)
export interface CourseClassScheduleDTO {
    dayOfWeek: DayOfWeek;
    startTime: string;
    endTime: string;
}

export interface CourseClassResponseDTO {
    id: string;
    name: string;
    level: LanguageLevel;
    language: Language;
    maxStudents: number;
    teacher: UserResponseDTO;
    companyId: string;
    startDate: string;
    endDate: string;
    createdAt: string;
    updatedAt: string;
    students: StudentSummaryDTO[];
    schedules: CourseClassScheduleDTO[];
}

export interface TeacherSummaryDTO {
    id: string;
    name: string;
}

export interface CourseClassSummaryDTO {
    id: string;
    name: string;
    level: LanguageLevel;
    language: Language;
    maxStudents: number;
    teacher: TeacherSummaryDTO | null;
    companyId: string;
    startDate: string;
    endDate: string;
    createdAt: string;
    updatedAt: string;
    studentCount: number;
    schedules: CourseClassScheduleDTO[];
}

export interface NewCourseClassDTO {
    name: string;
    level: LanguageLevel;
    language: Language;
    maxStudents: number;
    teacherId: string;
    companyId: string;
    startDate: string;
    endDate: string;
    schedules?: CourseClassScheduleDTO[];
}

// PATCH parcial: campo ausente não é alterado; schedules enviado substitui todos os horários
export interface UpdateCourseClassDTO {
    name?: string;
    level?: LanguageLevel;
    language?: Language;
    maxStudents?: number;
    teacherId?: string;
    startDate?: string;
    endDate?: string;
    schedules?: CourseClassScheduleDTO[];
}

export interface StudentSummaryDTO {
    id: string;
    name: string;
    email: string;
    birth: string;
}

export interface StudentDTO {
    id: string;
    name: string;
    email: string;
    birth: string;
    profilePhoto: string;
}