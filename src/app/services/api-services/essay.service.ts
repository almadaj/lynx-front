import { HttpClient, HttpParams } from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../environments/environment'
import {
    CertificationProfileSummaryDTO,
    EssayBaseTextFilters,
    EssayBaseTextRequestDTO,
    EssayBaseTextResponseDTO,
    EssayBaseTextSummaryDTO,
    EssayCorrectionDetailDTO,
    EssayCorrectionFilters,
    EssayCorrectionSummaryDTO,
    EssayQuotaDTO,
    EssayTeacherReviewRequestDTO
} from '../../models/essay.model'

@Injectable({
    providedIn: 'root'
})
export class EssayService {
    private readonly http = inject(HttpClient)
    private readonly apiUrl = `${environment.apiUrl}/api/essay`

    getQuota(): Observable<EssayQuotaDTO> {
        return this.http.get<EssayQuotaDTO>(`${this.apiUrl}/quota`)
    }

    // Públicos, institucionais da instituição atual e privados do próprio usuário, sem o texto principal
    findBaseTexts(filters?: EssayBaseTextFilters): Observable<EssayBaseTextSummaryDTO[]> {
        let params = new HttpParams()

        if (filters?.search.trim()) {
            params = params.set('search', filters.search.trim())
        }

        if (filters?.privacy !== null && filters?.privacy !== undefined) {
            params = params.set('privacy', filters.privacy)
        }

        if (filters?.category) {
            params = params.set('category', filters.category)
        }

        if (filters?.language) {
            params = params.set('language', filters.language)
        }

        if (filters?.recommendedLevel) {
            params = params.set('recommendedLevel', filters.recommendedLevel)
        }

        if (filters?.author) {
            params = params.set('author', filters.author)
        }

        return this.http.get<EssayBaseTextSummaryDTO[]>(`${this.apiUrl}/base-text`, { params })
    }

    // Perfis de certificação ativos, para escolher a grade da correção
    findProfiles(): Observable<CertificationProfileSummaryDTO[]> {
        return this.http.get<CertificationProfileSummaryDTO[]>(`${this.apiUrl}/profiles`)
    }

    findBaseTextById(id: string): Observable<EssayBaseTextResponseDTO> {
        return this.http.get<EssayBaseTextResponseDTO>(`${this.apiUrl}/base-text/${id}`)
    }

    createBaseText(dto: EssayBaseTextRequestDTO): Observable<EssayBaseTextResponseDTO> {
        return this.http.post<EssayBaseTextResponseDTO>(`${this.apiUrl}/base-text`, dto)
    }

    updateBaseText(id: string, dto: EssayBaseTextRequestDTO): Observable<EssayBaseTextResponseDTO> {
        return this.http.put<EssayBaseTextResponseDTO>(`${this.apiUrl}/base-text/${id}`, dto)
    }

    deleteBaseText(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/base-text/${id}`)
    }

    // O backend limita pelo papel: professor vê as turmas dele, coordenação vê a instituição
    findCorrections(filters: EssayCorrectionFilters): Observable<EssayCorrectionSummaryDTO[]> {
        let params = new HttpParams()

        if (filters.reviewStatus) {
            params = params.set('reviewStatus', filters.reviewStatus)
        }

        if (filters.search.trim()) {
            params = params.set('search', filters.search.trim())
        }

        return this.http.get<EssayCorrectionSummaryDTO[]>(`${this.apiUrl}/correction`, { params })
    }

    findCorrectionById(id: string): Observable<EssayCorrectionDetailDTO> {
        return this.http.get<EssayCorrectionDetailDTO>(`${this.apiUrl}/correction/${id}`)
    }

    // Tentativas do próprio aluno para um texto de base, da primeira à mais recente
    findAttempts(baseTextId: string): Observable<EssayCorrectionDetailDTO[]> {
        return this.http.get<EssayCorrectionDetailDTO[]>(`${this.apiUrl}/base-text/${baseTextId}/attempts`)
    }

    // Aluno pede a correção de um professor depois de ver o resultado da IA
    requestReview(id: string): Observable<EssayCorrectionDetailDTO> {
        return this.http.post<EssayCorrectionDetailDTO>(`${this.apiUrl}/correction/${id}/review-request`, {})
    }

    // O aluno desiste da correção do professor que marcou no envio, depois de uma falha da IA
    declineReview(id: string): Observable<EssayCorrectionDetailDTO> {
        return this.http.delete<EssayCorrectionDetailDTO>(`${this.apiUrl}/correction/${id}/review-request`)
    }

    reviewCorrection(id: string, dto: EssayTeacherReviewRequestDTO): Observable<EssayCorrectionDetailDTO> {
        return this.http.put<EssayCorrectionDetailDTO>(`${this.apiUrl}/correction/${id}/review`, dto)
    }
}
