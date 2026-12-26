import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { AuthService } from '../../../services/api-services/auth.service'
import { Role, RoleHelper } from '../../../shared/enum/role.enum'
import { EssayShell } from './essay-shell'

function createShell(role: Role): ComponentFixture<EssayShell> {
    TestBed.configureTestingModule({
        imports: [EssayShell],
        providers: [
            provideRouter([]),
            { provide: AuthService, useValue: { hasPermission: (required: Role) => RoleHelper.hasPermission(role, required) } }
        ]
    })

    const fixture = TestBed.createComponent(EssayShell)
    fixture.detectChanges()
    return fixture
}

function tabLabels(fixture: ComponentFixture<EssayShell>): string[] {
    return Array.from(fixture.nativeElement.querySelectorAll('.essay-tab'))
        .map(tab => (tab as HTMLElement).textContent?.replace('edit', '').replace('library_books', '').replace('rate_review', '').trim() ?? '')
}

describe('EssayShell', () => {
    it('hides the tabs for students, who only write', () => {
        const fixture = createShell(Role.STUDENT)

        expect(fixture.nativeElement.querySelector('.essay-tabs')).toBeNull()
    })

    it('shows base texts and reviews for teachers', () => {
        const fixture = createShell(Role.TEACHER)

        expect(tabLabels(fixture)).toEqual(['Escrever', 'Textos de base', 'Correções'])
    })

    it('shows the same tabs for headteachers', () => {
        const fixture = createShell(Role.HEADTEACHER)

        expect(fixture.componentInstance.visibleTabs().length).toBe(3)
    })
})
