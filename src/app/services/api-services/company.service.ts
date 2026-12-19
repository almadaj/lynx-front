import { Injectable } from "@angular/core";
import { environment } from "../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { CompanyResponseDTO, CreateCompanyDTO, NewTeacherDTO, UpdateCompanyDTO, UserCompanyResponse } from "../../models/company.model";
import { Observable, catchError, map, of } from "rxjs";
import { CompanyCurriculumDTO } from "../../models/curriculum.model";
import { Language } from "../../models/language.model";
import { ChangeUserStatusDTO, PromoteUserDTO, UserResponseDTO } from "../../models/user.model";

@Injectable({
    providedIn: 'root'
})
export class CompanyService {
    private apiUrl = `${environment.apiUrl}/api/company`;

    constructor(
        private http: HttpClient,
    ) { }

    findById(companyId: string): Observable<CompanyResponseDTO> {
        return this.http.get<CompanyResponseDTO>(`${this.apiUrl}/${companyId}`);
    }

    create(dto: CreateCompanyDTO): Observable<CompanyResponseDTO> {
        return this.http.post<CompanyResponseDTO>(this.apiUrl, dto);
    }

    update(companyId: string, dto: UpdateCompanyDTO): Observable<CompanyResponseDTO> {
        return this.http.put<CompanyResponseDTO>(`${this.apiUrl}/${companyId}`, dto)
    }

    getAllTeachersByCompany(companyId: string): Observable<UserResponseDTO[]> {
        return this.http.get<UserResponseDTO[]>(`${this.apiUrl}/${companyId}/teachers`)
    }

    getAllStudentsByCompany(companyId: string): Observable<UserResponseDTO[]> {
        return this.http.get<UserResponseDTO[]>(`${this.apiUrl}/${companyId}/students`)
    }

    addNewTeacherToCompany(companyId: string, dto: NewTeacherDTO): Observable<UserCompanyResponse> {
        return this.http.post<UserCompanyResponse>(`${this.apiUrl}/${companyId}/teachers`, dto)
    }

    addNewStudentToCompany(companyId: string, email: string): Observable<UserCompanyResponse> {
        return this.http.post<UserCompanyResponse>(`${this.apiUrl}/${companyId}/students`, email)
    }

    addNewMemberByCode(accessCode: string): Observable<UserCompanyResponse> {
        return this.http.post<UserCompanyResponse>(`${this.apiUrl}/add-member`, accessCode)
    }

    getMemberById(companyId: string, userCompanyId: string): Observable<UserResponseDTO> {
        return this.http.get<UserResponseDTO>(`${this.apiUrl}/${companyId}/member/${userCompanyId}`)
    }

    changeStatus(companyId: string, dto: ChangeUserStatusDTO): Observable<UserCompanyResponse> {
        return this.http.put<UserCompanyResponse>(`${this.apiUrl}/${companyId}/status`, dto)
    }

    promoteUser(companyId: string, dto: PromoteUserDTO): Observable<UserCompanyResponse> {
        return this.http.put<UserCompanyResponse>(`${this.apiUrl}/${companyId}/promote`, dto)
    }

    getCurriculum(companyId: string): Observable<CompanyCurriculumDTO> {
        return this.http.get<CompanyCurriculumDTO>(`${this.apiUrl}/${companyId}/curriculum`)
    }

    updateCurriculum(companyId: string, dto: CompanyCurriculumDTO): Observable<CompanyCurriculumDTO> {
        return this.http.put<CompanyCurriculumDTO>(`${this.apiUrl}/${companyId}/curriculum`, dto)
    }

    // Matriz vazia ou que falhou ao carregar não conta como "fora da matriz",
    // para não interromper quem ainda não configurou a matriz.
    isLanguageOutsideCurriculum(companyId: string, language: Language): Observable<boolean> {
        return this.getCurriculum(companyId).pipe(
            map(curriculum => curriculum.languages.length > 0
                && !curriculum.languages.some(item => item.language === language)),
            catchError(err => {
                console.error('Erro ao carregar matriz curricular:', err)
                return of(false)
            })
        )
    }
}
