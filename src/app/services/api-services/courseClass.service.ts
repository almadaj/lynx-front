import { Injectable } from "@angular/core";
import { environment } from "../../environments/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { CourseClassResponseDTO, CourseClassStatus, CourseClassSummaryDTO, NewCourseClassDTO, StudentDTO, UpdateCourseClassDTO } from "../../models/courseClass.model";

@Injectable({
    providedIn: 'root'
})
export class CourseClassService {
    private apiUrl = `${environment.apiUrl}/api/course`;

    constructor(
        private http: HttpClient,
    ) { }

    // Aluno sempre recebe só turmas ativas, mesmo pedindo as encerradas
    getMyCourseClasses(status: CourseClassStatus = 'ACTIVE'): Observable<CourseClassSummaryDTO[]> {
        const params = new HttpParams().set('status', status)
        return this.http.get<CourseClassSummaryDTO[]>(`${this.apiUrl}/my`, { params })
    }

    getCourseById(id: string): Observable<CourseClassResponseDTO> {
        return this.http.get<CourseClassResponseDTO>(`${this.apiUrl}/${id}`)
    }

    getStudentsByCourseId(id: string): Observable<StudentDTO[]> {
        return this.http.get<StudentDTO[]>(`${this.apiUrl}/${id}/students`)
    }

    create(dto: NewCourseClassDTO): Observable<CourseClassResponseDTO> {
        return this.http.post<CourseClassResponseDTO>(`${this.apiUrl}`, dto)
    }

    update(id: string, dto: UpdateCourseClassDTO): Observable<CourseClassResponseDTO> {
        return this.http.patch<CourseClassResponseDTO>(`${this.apiUrl}/${id}`, dto)
    }

    // Backend recusa turma com alunos; as listas da turma são removidas junto
    delete(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`)
    }

    addStudents(id: string, userIds: string[]): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/students`, { userIds })
    }

    removeStudent(id: string, studentId: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}/student/${studentId}`)
    }
}