import { HttpClient } from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../environments/environment'
import { EssayBaseTextSummaryDTO, EssayQuotaDTO } from '../../models/essay.model'

@Injectable({
    providedIn: 'root'
})
export class EssayService {
    private readonly http = inject(HttpClient)
    private readonly apiUrl = `${environment.apiUrl}/api/essay`

    getQuota(): Observable<EssayQuotaDTO> {
        return this.http.get<EssayQuotaDTO>(`${this.apiUrl}/quota`)
    }

    findBaseTexts(): Observable<EssayBaseTextSummaryDTO[]> {
        return this.http.get<EssayBaseTextSummaryDTO[]>(`${this.apiUrl}/base-text`)
    }
}
