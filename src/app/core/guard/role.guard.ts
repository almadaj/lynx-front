import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../../shared/enum/role.enum';
import { AuthService } from '../../services/api-services/auth.service';

// When the route has a :companyId param, the role is checked in that company,
// not in the currently selected one.
export const roleGuard = (roles: Role[]): CanActivateFn => {
    return (route) => {
        const authService = inject(AuthService);
        const router = inject(Router);
        const companyId = route.paramMap.get('companyId');

        const hasPermission = roles.some(role =>
            companyId
                ? authService.hasPermissionInCompany(companyId, role)
                : authService.hasPermission(role)
        );

        if (hasPermission) {
            return true;
        }

        return router.createUrlTree(['/unauthorized']);
    };
};
