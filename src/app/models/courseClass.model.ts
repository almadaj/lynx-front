import { Language, LanguageLevel } from "./language.model";
import { UserResponseDTO } from "./user.model";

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