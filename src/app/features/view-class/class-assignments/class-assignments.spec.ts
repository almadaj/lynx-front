import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { provideRouter } from '@angular/router'
import { environment } from '../../../environments/environment'
import {
    AssignmentAttemptStatus,
    AssignmentAvailability,
    AssignmentCorrectionMode,
    QuestionAssignmentSummaryDTO
} from '../../../models/assignment.model'
import { ClassAssignments } from './class-assignments'

function summary(
    id: string,
    availability: AssignmentAvailability,
    attemptStatus: AssignmentAttemptStatus | null = null
): QuestionAssignmentSummaryDTO {
    return {
        id, courseClassId: 'c-1', title: id, description: null,
        availableFrom: '2026-12-01T08:00:00', availableUntil: null, availability,
        correctionMode: AssignmentCorrectionMode.AT_END, maxScore: null, itemCount: 3,
        attemptId: attemptStatus ? `att-${id}` : null, attemptStatus, correctCount: null, score: null
    }
}

describe('ClassAssignments', () => {
    let fixture: ComponentFixture<ClassAssignments>
    let component: ClassAssignments
    let http: HttpTestingController

    function setup(canManage: boolean, assignments: QuestionAssignmentSummaryDTO[]): void {
        TestBed.configureTestingModule({
            imports: [ClassAssignments],
            providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
        })
        http = TestBed.inject(HttpTestingController)
        fixture = TestBed.createComponent(ClassAssignments)
        component = fixture.componentInstance
        fixture.componentRef.setInput('classId', 'c-1')
        fixture.componentRef.setInput('canManage', canManage)
        fixture.detectChanges()
        http.expectOne(`${environment.apiUrl}/api/assignment/course/c-1`).flush(assignments)
        fixture.detectChanges()
    }

    function idsIn(group: 'open' | 'answered' | 'closed'): string[] {
        component.view.set(group)
        return component.visibleAssignments().map(item => item.id)
    }

    afterEach(() => http.verify())

    it('splits the student lists into open, answered and closed', () => {
        setup(false, [
            summary('new', AssignmentAvailability.OPEN),
            summary('in-progress', AssignmentAvailability.OPEN, AssignmentAttemptStatus.IN_PROGRESS),
            summary('sent', AssignmentAvailability.OPEN, AssignmentAttemptStatus.SUBMITTED),
            summary('graded-closed', AssignmentAvailability.CLOSED, AssignmentAttemptStatus.GRADED),
            summary('expired-attempt', AssignmentAvailability.CLOSED, AssignmentAttemptStatus.IN_PROGRESS),
            summary('missed', AssignmentAvailability.CLOSED)
        ])

        expect(component.groups().map(group => group.label)).toEqual(['Abertas', 'Respondidas', 'Fechadas'])
        expect(idsIn('open')).toEqual(['new', 'in-progress'])
        expect(idsIn('answered')).toEqual(['sent', 'graded-closed', 'expired-attempt'])
        expect(idsIn('closed')).toEqual(['missed'])
    })

    it('shows only open and closed groups to the teacher', () => {
        setup(true, [
            summary('open', AssignmentAvailability.OPEN),
            summary('scheduled', AssignmentAvailability.SCHEDULED),
            summary('closed', AssignmentAvailability.CLOSED)
        ])

        expect(component.groups().map(group => group.key)).toEqual(['open', 'closed'])
        expect(idsIn('open')).toEqual(['open', 'scheduled'])
        expect(idsIn('closed')).toEqual(['closed'])
    })

    it('removes a deleted list from the open group', () => {
        setup(true, [
            summary('open', AssignmentAvailability.OPEN),
            summary('scheduled', AssignmentAvailability.SCHEDULED)
        ])

        component.toDelete.set(component.visibleAssignments()[1])
        component.confirmDelete()
        http.expectOne(`${environment.apiUrl}/api/assignment/scheduled`).flush(null)

        expect(component.groups()[0].count).toBe(1)
    })
})
