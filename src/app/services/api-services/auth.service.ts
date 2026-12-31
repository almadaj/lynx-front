import { computed, Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, finalize, Observable, of, shareReplay, switchMap, tap, throwError } from 'rxjs';
import { LoginRequestDTO, RegisterRequestDTO } from '../../models/auth.model';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router';
import { AuthUser } from '../../models/user.model';
import { Role, RoleHelper } from '../../shared/enum/role.enum';
import { isPlatformBrowser } from '@angular/common';
import { UserCompanyResponse } from '../../models/company.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly _user = signal<AuthUser | null>(null);
    readonly user = this._user.asReadonly();
    private readonly platformId = inject(PLATFORM_ID);
    private authVersion = 0

    private apiUrl = `${environment.apiUrl}/auth`;

    constructor(
        private http: HttpClient,
        private router: Router
    ) { }

    readonly companies = computed(() =>
        this.user()?.companies ?? []
    );

    private readonly _currentCompanyId = signal<string | null>(null);

    readonly currentCompany = computed(() => {
        const companies = this.companies();
        const companyId = this._currentCompanyId();

        if (!companyId) {
            return companies[0] ?? null;
        }

        return companies.find(
            company => company.companyId === companyId
        ) ?? null;
    });

    readonly currentRole = computed(() =>
        this.currentCompany()?.role ?? null
    );



    setCurrentCompany(companyId: string): void {
        this._currentCompanyId.set(companyId);
    }

    hasRole(...roles: Role[]): boolean {
        const role = this.currentRole();
        return role !== null && roles.includes(role);
    }

    hasPermission(requiredRole: Role): boolean {
        const role = this.currentRole();

        if (!role) {
            return false;
        }

        return RoleHelper.hasPermission(role, requiredRole);
    }

    roleInCompany(companyId: string | null): Role | null {
        if (!companyId) {
            return null
        }

        return this.companies().find(company => company.companyId === companyId)?.role ?? null
    }

    hasPermissionInCompany(companyId: string | null, requiredRole: Role): boolean {
        const role = this.roleInCompany(companyId)

        if (!role) {
            return false
        }

        return RoleHelper.hasPermission(role, requiredRole)
    }

    login(login: LoginRequestDTO): Observable<AuthUser> {
        return this.http
            .post<void>(
                `${this.apiUrl}/login`,
                login,
                { withCredentials: true }
            )
            .pipe(
                switchMap(() => this.me())
            )
    }

    logout(): void {
        this.http.post(
            `${this.apiUrl}/refresh/logout`,
            {},
            { withCredentials: true }
        ).subscribe({
            next: () => {
                this.clearAuthState()
                this.router.navigate(['/login'])
            },
            error: () => {
                this.clearAuthState()
                this.router.navigate(['/login'])
            }
        })
    }

    register(data: RegisterRequestDTO): Observable<AuthUser> {
        return this.http.post<void>(
            `${this.apiUrl}/register`,
            data,
            { withCredentials: true }
        ).pipe(
            switchMap(() => this.me())
        )
    }

    me(): Observable<AuthUser> {
        const requestVersion = this.authVersion

        return this.http.get<AuthUser>(
            `${this.apiUrl}/me`,
            { withCredentials: true }
        ).pipe(
            tap(user => {
                if (requestVersion === this.authVersion) {
                    this._user.set(user)
                }
            })
        )
    }

    clearAuthState(): void {
        this.authVersion++
        this._user.set(null)
        this._currentCompanyId.set(null)
        this.initialization$ = of(null)
    }

    private refreshInProgress$: Observable<void> | null = null;

    refresh(): Observable<void> {
        if (!this.refreshInProgress$) {
            this.refreshInProgress$ = this.http
                .post<void>(
                    `${this.apiUrl}/refresh`,
                    {},
                    {
                        withCredentials: true
                    }
                )
                .pipe(
                    finalize(() => {
                        this.refreshInProgress$ = null;
                    }),
                    shareReplay(1)
                );
        }

        return this.refreshInProgress$;
    }

    isAuthenticated(): boolean {
        return this._user() !== null;
    }

    addCompanyToUser(company: UserCompanyResponse): void {
        this._user.update(user => {
            if (!user) return user

            return {
                ...user,
                companies: [
                    ...user.companies.filter(
                        item => item.companyId !== company.companyId
                    ),
                    company
                ]
            }
        })
        this._currentCompanyId.set(company.companyId)
    }

    private initialization$: Observable<AuthUser | null> | null = null

    initialize(): Observable<AuthUser | null> {
        if (!isPlatformBrowser(this.platformId)) {
            return of(null)
        }

        if (!this.initialization$) {
            this.initialization$ = this.me().pipe(
                // Após um reload com o access token já expirado, o refresh token ainda pode estar válido.
                catchError((error: unknown) => {
                    if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
                        return throwError(() => error)
                    }

                    return this.refresh().pipe(
                        switchMap(() => this.me())
                    )
                }),
                catchError(() => of(null)),
                shareReplay(1)
            )
        }

        return this.initialization$
    }
}