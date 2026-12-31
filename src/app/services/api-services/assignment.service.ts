import { HttpClient } from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../environments/environment'
import {
    AssignmentAnswerRequestDTO,
    AssignmentAttemptDTO,
    AssignmentAttemptSummaryDTO,
    AssignmentReviewRequestDTO,
    QuestionAssignmentDetailDTO,
    QuestionAssignmentRequestDTO,
    QuestionAssignmentSummaryDTO
} from '../../models/assignment.model'

@Injectable({
    providedIn: 'root'
})
export class AssignmentService {
    private readonly http = inject(HttpClient)
    private readonly apiUrl = `${environment.apiUrl}/api/assignment`

    create(dto: QuestionAssignmentRequestDTO): Observable<QuestionAssignmentDetailDTO> {
        return this.http.post<QuestionAssignmentDetailDTO>(this.apiUrl, dto)
    }

    update(id: string, dto: QuestionAssignmentRequestDTO): Observable<QuestionAssignmentDetailDTO> {
        return this.http.put<QuestionAssignmentDetailDTO>(`${this.apiUrl}/${id}`, dto)
    }

    delete(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`)
    }

    // O professor recebe todas; o aluno, só as já abertas com a sua tentativa
    findByCourseClass(courseClassId: string): Observable<QuestionAssignmentSummaryDTO[]> {
        return this.http.get<QuestionAssignmentSummaryDTO[]>(`${this.apiUrl}/course/${courseClassId}`)
    }

    // Visão do professor, com gabarito
    findById(id: string): Observable<QuestionAssignmentDetailDTO> {
        return this.http.get<QuestionAssignmentDetailDTO>(`${this.apiUrl}/${id}`)
    }

    findAttempts(id: string): Observable<AssignmentAttemptSummaryDTO[]> {
        return this.http.get<AssignmentAttemptSummaryDTO[]>(`${this.apiUrl}/${id}/attempts`)
    }

    // Idempotente: se o aluno já iniciou, devolve a tentativa existente
    start(id: string): Observable<AssignmentAttemptDTO> {
        return this.http.post<AssignmentAttemptDTO>(`${this.apiUrl}/${id}/attempt`, {})
    }

    findMyAttempt(id: string): Observable<AssignmentAttemptDTO> {
        return this.http.get<AssignmentAttemptDTO>(`${this.apiUrl}/${id}/attempt/me`)
    }

    findAttempt(attemptId: string): Observable<AssignmentAttemptDTO> {
        return this.http.get<AssignmentAttemptDTO>(`${this.apiUrl}/attempt/${attemptId}`)
    }

    saveAnswer(attemptId: string, itemId: string, dto: AssignmentAnswerRequestDTO): Observable<AssignmentAttemptDTO> {
        return this.http.put<AssignmentAttemptDTO>(`${this.apiUrl}/attempt/${attemptId}/answer/${itemId}`, dto)
    }

    submit(attemptId: string): Observable<AssignmentAttemptDTO> {
        return this.http.post<AssignmentAttemptDTO>(`${this.apiUrl}/attempt/${attemptId}/submit`, {})
    }

    review(attemptId: string, dto: AssignmentReviewRequestDTO): Observable<AssignmentAttemptDTO> {
        return this.http.put<AssignmentAttemptDTO>(`${this.apiUrl}/attempt/${attemptId}/review`, dto)
    }
}
