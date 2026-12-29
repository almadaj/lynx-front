import { HttpClient } from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../environments/environment'
import { EssayCorrectionDetailDTO, EssayCorrectionRequestDTO } from '../../models/essay.model'

// Chamadas que passam pela IA no backend, ao lado de question-classification.service.ts
@Injectable({
    providedIn: 'root'
})
export class EssayCorrectionService {
    private readonly http = inject(HttpClient)
    private readonly apiUrl = `${environment.apiUrl}/api/essay`

    // Grava uma tentativa nova como PENDING; a IA corrige em segundo plano e o aluno é avisado
    // por notificação. Gasta uma redação da cota (devolvida se a IA falhar)
    correct(dto: EssayCorrectionRequestDTO): Observable<EssayCorrectionDetailDTO> {
        return this.http.post<EssayCorrectionDetailDTO>(`${this.apiUrl}/correct`, dto)
    }

    // Pede a IA de novo para uma tentativa que falhou; gasta uma redação da cota
    retryAi(correctionId: string): Observable<EssayCorrectionDetailDTO> {
        return this.http.post<EssayCorrectionDetailDTO>(`${this.apiUrl}/correction/${correctionId}/ai-retry`, {})
    }
}
