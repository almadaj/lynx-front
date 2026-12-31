import { Routes } from '@angular/router';
import { authGuard } from './core/guard/auth.guard';
import { publicGuard } from './core/guard/public.guard';
import { roleGuard } from './core/guard/role.guard';
import { Role } from './shared/enum/role.enum';
import { noCompanyGuard } from './core/guard/no-company.guard';

export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        canActivate: [publicGuard],
        loadComponent: () =>
            import('./features/landing/landing-page')
                .then(m => m.LandingPage)
    },
    {
        path: 'login',
        canActivate: [publicGuard],
        loadComponent: () =>
            import('./features/home/login-page/login-page')
                .then(m => m.LoginPage)
    },
    {
        path: 'register',
        canActivate: [publicGuard],
        loadComponent: () =>
            import('./features/register/register')
                .then(m => m.Register)
    },
    // Documentos legais ficam sem guard: precisam ser acessíveis com ou sem login
    {
        path: 'privacy-policy',
        title: 'Política de Privacidade | ploomi',
        data: { document: 'privacy' },
        loadComponent: () =>
            import('./features/legal/legal-page')
                .then(m => m.LegalPage)
    },
    {
        path: 'terms-of-use',
        title: 'Termos de Uso | ploomi',
        data: { document: 'terms' },
        loadComponent: () =>
            import('./features/legal/legal-page')
                .then(m => m.LegalPage)
    },
    {
        path: 'cookie-policy',
        title: 'Política de Cookies | ploomi',
        data: { document: 'cookies' },
        loadComponent: () =>
            import('./features/legal/legal-page')
                .then(m => m.LegalPage)
    },
    {
        path: '',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./shared/sidebar/dashboard-layout')
                .then(m => m.DashboardLayout),
        children: [
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./features/home/dashboard/dashboard')
                        .then(m => m.Dashboard)
            },
            {
                path: 'company/register',
                canActivate: [noCompanyGuard],
                loadComponent: () =>
                    import('./features/register-company/register-company')
                        .then(m => m.RegisterCompanyComponent)
            },
            {
                path: 'access-code',
                canActivate: [roleGuard([Role.HEADTEACHER])],
                loadComponent: () => import('./features/access-code/access-code')
                    .then(m => m.AccessCodeComponent)
            },
            {
                path: 'academy',
                canActivate: [roleGuard([Role.STUDENT])],
                loadComponent: () =>
                    import('./features/home/dashboard/dashboard')
                        .then(m => m.Dashboard)
            },
            // Formulário e correção ficam fora das abas e antes da rota com filhos
            {
                path: 'academy/essay/base-text/new',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/essay-base-text/essay-base-text-form/essay-base-text-form')
                        .then(m => m.EssayBaseTextForm)
            },
            {
                path: 'academy/essay/base-text/:id/edit',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/essay-base-text/essay-base-text-form/essay-base-text-form')
                        .then(m => m.EssayBaseTextForm)
            },
            {
                path: 'academy/essay/write/:baseTextId',
                canActivate: [roleGuard([Role.STUDENT])],
                loadComponent: () =>
                    import('./features/essay/essay-write/essay-write')
                        .then(m => m.EssayWrite)
            },
            {
                path: 'academy/essay/correction/:id',
                canActivate: [roleGuard([Role.STUDENT])],
                loadComponent: () =>
                    import('./features/essay/essay-correction-result/essay-correction-result')
                        .then(m => m.EssayCorrectionResult)
            },
            {
                path: 'academy/essay/review/:id',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/essay-review/essay-review-detail/essay-review-detail')
                        .then(m => m.EssayReviewDetail)
            },
            {
                path: 'academy/essay',
                canActivate: [roleGuard([Role.STUDENT])],
                loadComponent: () =>
                    import('./features/essay/essay-shell/essay-shell')
                        .then(m => m.EssayShell),
                children: [
                    {
                        path: '',
                        loadComponent: () =>
                            import('./features/essay/essay-page')
                                .then(m => m.EssayPage)
                    },
                    {
                        path: 'base-text',
                        canActivate: [roleGuard([Role.TEACHER])],
                        loadComponent: () =>
                            import('./features/essay-base-text/essay-base-text')
                                .then(m => m.EssayBaseText)
                    },
                    {
                        path: 'review',
                        canActivate: [roleGuard([Role.TEACHER])],
                        loadComponent: () =>
                            import('./features/essay-review/essay-review')
                                .then(m => m.EssayReview)
                    }
                ]
            },
            {
                path: 'unauthorized',
                loadComponent: () =>
                    import('./features/unauthorized/unauthorized')
                        .then(m => m.Unauthorized)
            },
            {
                path: 'my-company',
                canActivate: [roleGuard([Role.STUDENT])],
                loadComponent: () =>
                    import('./features/company/company')
                        .then(m => m.Company)
            },
            {
                path: 'classes',
                canActivate: [roleGuard([Role.STUDENT])],
                loadComponent: () =>
                    import('./features/my-classes/my-classes')
                        .then(m => m.MyClasses)
            },
            // Listas de questões da turma: rotas mais específicas antes de classes/:classId
            {
                path: 'classes/:classId/assignment/new',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/assignment/assignment-form/assignment-form')
                        .then(m => m.AssignmentForm)
            },
            {
                path: 'classes/:classId/assignment/:assignmentId/edit',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/assignment/assignment-form/assignment-form')
                        .then(m => m.AssignmentForm)
            },
            {
                path: 'classes/:classId/assignment/:assignmentId/attempt/:attemptId',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/assignment/assignment-review/assignment-review')
                        .then(m => m.AssignmentReview)
            },
            {
                path: 'classes/:classId/assignment/:assignmentId/answer',
                loadComponent: () =>
                    import('./features/assignment/assignment-answer/assignment-answer')
                        .then(m => m.AssignmentAnswer)
            },
            {
                path: 'classes/:classId/assignment/:assignmentId',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/assignment/assignment-detail/assignment-detail')
                        .then(m => m.AssignmentDetail)
            },
            {
                path: 'classes/:classId',
                loadComponent: () =>
                    import('./features/view-class/view-class')
                        .then(m => m.ViewClass)
            },
            {
                path: 'profile',
                loadComponent: () =>
                    import('./features/profile/profile')
                        .then(m => m.Profile)
            },
            {
                path: 'notifications',
                loadComponent: () =>
                    import('./features/notification/notifications-page')
                        .then(m => m.NotificationsPage)
            },
            {
                path: 'company/:companyId/member',
                canActivate: [roleGuard([Role.STUDENT])],
                loadComponent: () =>
                    import('./features/members/members')
                        .then(m => m.Members)
            },
            {
                path: 'question',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/question/question')
                        .then(m => m.Question)
            },
            {
                path: 'question/new',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/question/question-create/question-create')
                        .then(m => m.QuestionCreate)
            },
            {
                path: 'question/:id/edit',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/question/question-edit/question-edit')
                        .then(m => m.QuestionEdit)
            },
            {
                path: 'question/:id',
                canActivate: [roleGuard([Role.TEACHER])],
                loadComponent: () =>
                    import('./features/question/question-details/question-details')
                        .then(m => m.QuestionDetails)
            },
            {
                path: 'company/:companyId/edit-member/:userCompanyId',
                loadComponent: () =>
                    import('./features/members/edit-member/edit-member')
                        .then(m => m.EditMember),
                canActivate: [roleGuard([Role.HEADTEACHER])]
            }
        ]
    }
];
