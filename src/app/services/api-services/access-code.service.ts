import { Injectable } from "@angular/core";
import { environment } from "../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { AccessCodeResponseDTO, CreateCodeDTO } from "../../models/accessCode.model";

@Injectable({
    providedIn: 'root'
})
export class AccessCodeService {
    private apiUrl = `${environment.apiUrl}/api/access`;

    constructor(
        private http: HttpClient,
    ) { }

    findById(accessCodeId: string): Observable<AccessCodeResponseDTO> {
        return this.http.get<AccessCodeResponseDTO>(`${this.apiUrl}/${accessCodeId}`);
    }

    listAll(): Observable<AccessCodeResponseDTO[]> {
        return this.http.get<AccessCodeResponseDTO[]>(`${this.apiUrl}`);
    }

    revokeCode(accessCodeId: string): Observable<AccessCodeResponseDTO> {
        return this.http.put<AccessCodeResponseDTO>(`${this.apiUrl}/${accessCodeId}`, {})
    }

    create(dto: CreateCodeDTO): Observable<AccessCodeResponseDTO> {
        return this.http.post<AccessCodeResponseDTO>(`${this.apiUrl}`, dto)
    }
}