import { HttpClient } from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../environments/environment'
import { LearningProfileDTO } from '../../models/learning-profile.model'

@Injectable({
    providedIn: 'root'
})
export class LearningProfileService {
    private readonly http = inject(HttpClient)
    private readonly apiUrl = `${environment.apiUrl}/api/learning-profile`

    findMine(): Observable<LearningProfileDTO> {
        return this.http.get<LearningProfileDTO>(`${this.apiUrl}/me`)
    }

    updateMine(dto: LearningProfileDTO): Observable<LearningProfileDTO> {
        return this.http.put<LearningProfileDTO>(`${this.apiUrl}/me`, dto)
    }
}
