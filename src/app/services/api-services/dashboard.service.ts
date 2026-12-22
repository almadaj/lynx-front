import { HttpClient } from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../environments/environment'
import { DashboardDTO } from '../../models/dashboard.model'

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private readonly http = inject(HttpClient)
    private readonly apiUrl = `${environment.apiUrl}/api/company`

    findMine(companyId: string): Observable<DashboardDTO> {
        return this.http.get<DashboardDTO>(`${this.apiUrl}/${companyId}/dashboard`)
    }
}
