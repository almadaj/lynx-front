import {
    Component,
    computed,
    inject,
    OnInit,
    signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CompanyService } from '../../../services/api-services/company.service';
import { UserResponseDTO } from '../../../models/user.model';
import { ToastService } from '../../../shared/toaster/toast.service';
import { AuthService } from '../../../services/api-services/auth.service';
import { Role, RoleHelper } from '../../../shared/enum/role.enum';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { DateFormatter } from '../../../shared/common-functions/shared.functions';
import { CommonModal } from '../../../shared/common-modal/common-modal';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';


@Component({
    selector: 'app-edit-member',
    standalone: true,
    imports: [
        FormsModule,
        MatIconModule,
        MatMenuModule,
        CommonModal,
    ],
    templateUrl: './edit-member.html',
    styleUrls: ['./edit-member.scss']
})
export class EditMember implements OnInit {
    protected readonly authService = inject(AuthService);
    protected readonly Role = Role;
    protected readonly RoleHelper = RoleHelper;
    private readonly companyService = inject(CompanyService);
    userCompanyId: string | null = null;
    companyId: string | null = null;
    isModalOpen = signal<boolean>(false)
    isRoleModalOpen = signal<boolean>(false);
    readonly loading = signal<boolean>(false);
    readonly user = signal<UserResponseDTO | null>(null);
    readonly membership = computed(() => this.user()?.companies?.[0] ?? null);
    readonly isActive = computed(() => this.membership()?.active ?? false);
    readonly initials = computed(() =>
        (this.user()?.name ?? '')
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0])
            .join('')
            .toUpperCase()
    );
    readonly DateFormatter = DateFormatter;
    selectedRole: Role = Role.TEACHER; //TODO: retornar a role correta do usuário

    private readonly assignableRoles: Role[] = [
        Role.TEACHER,
        Role.HEADTEACHER,
        Role.PRINCIPAL
    ];

    private readonly currentUserRole = computed(() =>
        this.authService.roleInCompany(this.route.snapshot.paramMap.get('companyId'))
    );

    // Only roles strictly below the current user's own role can be assigned
    readonly availableRoles = computed(() => {
        const currentRole = this.currentUserRole();

        if (!currentRole) {
            return [];
        }

        return this.assignableRoles.filter(role => RoleHelper.isBelow(role, currentRole));
    });

    // The current user can only manage other members whose role is below their own
    readonly canManageMember = computed(() => {
        const currentRole = this.currentUserRole();
        const member = this.membership();
        const isSelf = this.user()?.id === this.authService.user()?.id;

        return !!currentRole && !!member && !isSelf && RoleHelper.isBelow(member.role, currentRole);
    });

    constructor(
        private router: Router,
        private route: ActivatedRoute,
        private toast: ToastService
    ) { }

    ngOnInit(): void {
        this.userCompanyId = this.route.snapshot.paramMap.get('userCompanyId');
        this.companyId = this.route.snapshot.paramMap.get('companyId');
        if (this.companyId && this.userCompanyId) {
            this.loadMemberInfo()
        }
    }

    loadMemberInfo(): void {
        this.loading.set(true);
        this.companyService.getMemberById(this.companyId!, this.userCompanyId!).subscribe({
            next: (data) => {
                this.user.set(data)
                this.loading.set(false)
            },
            error: (err) => {
                this.toast.error('Erro ao buscar membro')
                this.loading.set(false);
                this.handleBackButton()
            }
        })
    }

    toggleModalStatus(): void { this.isModalOpen.set(!this.isModalOpen()) }

    changeUserStatus(userStatus: boolean): void {
        if (!this.canManageMember()) {
            this.toast.error('Você não tem permissão para alterar o status desse membro.')
            this.isModalOpen.set(false)
            return
        }

        if (this.companyId && this.userCompanyId) {
            this.companyService.changeStatus(this.companyId, {
                userCompanyId: this.userCompanyId.toString(),
                status: !userStatus,
            }).pipe(finalize(() => this.isModalOpen.set(false)))
                .subscribe({
                    next: () => {
                        this.toast.success("Status de usuário alterado")
                    },
                    error: (err: HttpErrorResponse) => {
                        this.toast.error(
                            this.getErrorMessage(err, 'Não foi possível alterar o status do usuário.')
                        )
                    }
                })
        }
    }

    changeRole(role: Role): void {
        this.isRoleModalOpen.set(false);
    }

    handleBackButton(): void {
        this.router.navigate([`/company/${this.companyId}/member`]);
    }

    toggleRoleModal(): void {
        this.isRoleModalOpen.set(!this.isRoleModalOpen());
    }

    closeRoleModal(): void {
        this.isRoleModalOpen.set(false);
    }

    confirmRoleModal(): void {
        if (!this.canManageMember() || !this.availableRoles().includes(this.selectedRole)) {
            this.toast.error('Você não tem permissão para atribuir esse cargo.')
            this.closeRoleModal()
            return
        }

        const dto = ({
            userId: this.user()?.id!,
            role: this.selectedRole!
        })
        this.companyService.promoteUser(this.companyId!, dto)
            .pipe(finalize(() => this.toggleRoleModal()))
            .subscribe({
                next: () => {
                    this.toast.success("Alterado com sucesso")
                    this.toggleRoleModal()
                    this.loadMemberInfo()
                },

                error: (err: HttpErrorResponse) => {
                    this.toast.error(
                        this.getErrorMessage(err, 'Não foi possível alterar o cargo do usuário.')
                    )
                }
            })
    }

    private getErrorMessage(err: HttpErrorResponse, fallback: string): string {
        const message: unknown = err.error?.error

        return typeof message === 'string' && message.trim() ? message : fallback
    }
}
