import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router'
import { environment } from '../../../environments/environment'
import { AssignmentAttemptDTO, AssignmentAttemptStatus, AssignmentCorrectionMode } from '../../../models/assignment.model'
import { QuestionType } from '../../../shared/enum/question-type.enum'
import { AssignmentReview } from './assignment-review'

const apiUrl = `${environment.apiUrl}/api/assignment/attempt/att-1`

const submitted: AssignmentAttemptDTO = {
    id: 'att-1',
    assignmentId: 'a-1',
    assignmentTitle: 'Past simple',
    correctionMode: AssignmentCorrectionMode.AT_END,
    availableUntil: '2027-01-10T23:59:00',
    studentId: 's-1',
    studentName: 'Aluno',
    status: AssignmentAttemptStatus.SUBMITTED,
    startedAt: '2026-12-30T10:00:00',
    submittedAt: '2026-12-30T10:30:00',
    correctCount: 1,
    totalCount: 3,
    score: 3.33,
    maxScore: 10,
    generalComment: null,
    reviewedAt: null,
    items: [
        {
            id: 'i-1', sourceQuestionId: 'q-1', itemOrder: 1, questionType: QuestionType.MULTIPLE_CHOICE,
            header: null, body: 'Yesterday I ___ to school.', footer: null, expectedAnswer: null,
            alternatives: [
                { id: 'alt-1', altOrder: 1, alternativeText: 'goed', isCorrect: false },
                { id: 'alt-2', altOrder: 2, alternativeText: 'went', isCorrect: true }
            ],
            answer: {
                id: 'ans-1', selectedAlternativeId: 'alt-2', textAnswer: null, isCorrect: true,
                teacherComment: null, answeredAt: '2026-12-30T10:05:00', reviewedAt: null
            }
        },
        {
            id: 'i-2', sourceQuestionId: 'q-2', itemOrder: 2, questionType: QuestionType.ESSAY_QUESTION,
            header: null, body: 'Explain the past simple.', footer: null, expectedAnswer: 'Finished actions',
            alternatives: [],
            answer: {
                id: 'ans-2', selectedAlternativeId: null, textAnswer: 'Finished actions in the past', isCorrect: null,
                teacherComment: null, answeredAt: '2026-12-30T10:10:00', reviewedAt: null
            }
        },
        {
            id: 'i-3', sourceQuestionId: 'q-3', itemOrder: 3, questionType: QuestionType.ESSAY_QUESTION,
            header: null, body: 'Give an example.', footer: null, expectedAnswer: 'I went home',
            alternatives: [],
            answer: null
        }
    ]
}

describe('AssignmentReview', () => {
    let fixture: ComponentFixture<AssignmentReview>
    let component: AssignmentReview
    let http: HttpTestingController

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [AssignmentReview],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                {
                    provide: ActivatedRoute,
                    useValue: {
                        snapshot: { paramMap: convertToParamMap({ classId: 'c-1', assignmentId: 'a-1', attemptId: 'att-1' }) }
                    }
                }
            ]
        })
        http = TestBed.inject(HttpTestingController)
        fixture = TestBed.createComponent(AssignmentReview)
        component = fixture.componentInstance
        http.expectOne(apiUrl).flush(submitted)
        fixture.detectChanges()
    })

    afterEach(() => http.verify())

    it('counts the open answer that is still ungraded', () => {
        expect(component.ungradedCount()).toBe(1)
        expect(component.previewCorrect()).toBe(1)
    })

    it('sends grades only for open answers and skips unanswered questions', () => {
        const [choice, open] = submitted.items

        component.setCorrect(open, true)
        component.setComment(choice, '  Muito bem  ')
        component.generalComment.set('Ótimo trabalho')
        expect(component.previewCorrect()).toBe(2)

        component.save()

        const request = http.expectOne(`${apiUrl}/review`)
        expect(request.request.method).toBe('PUT')
        expect(request.request.body).toEqual({
            answers: [
                { itemId: 'i-1', isCorrect: null, comment: 'Muito bem' },
                { itemId: 'i-2', isCorrect: true, comment: null }
            ],
            generalComment: 'Ótimo trabalho'
        })
        request.flush({ ...submitted, status: AssignmentAttemptStatus.GRADED, reviewedAt: '2026-12-30T11:00:00' })
    })

    it('does not send a review while the attempt is in progress', () => {
        component.attempt.set({ ...submitted, status: AssignmentAttemptStatus.IN_PROGRESS })
        component.save()
        http.expectNone(`${apiUrl}/review`)
    })
})
