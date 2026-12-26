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

    // Corrige e grava uma tentativa nova; gasta uma redação da cota
    correct(dto: EssayCorrectionRequestDTO): Observable<EssayCorrectionDetailDTO> {
        return this.http.post<EssayCorrectionDetailDTO>(`${this.apiUrl}/correct`, dto)
    }
}
