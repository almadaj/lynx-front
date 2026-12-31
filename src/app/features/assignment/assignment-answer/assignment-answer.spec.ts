import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router'
import { environment } from '../../../environments/environment'
import {
    AssignmentAttemptDTO,
    AssignmentAttemptStatus,
    AssignmentAvailability,
    AssignmentCorrectionMode,
    QuestionAssignmentSummaryDTO
} from '../../../models/assignment.model'
import { QuestionType } from '../../../shared/enum/question-type.enum'
import { AssignmentAnswer } from './assignment-answer'

const apiUrl = `${environment.apiUrl}/api/assignment`

function summary(overrides: Partial<QuestionAssignmentSummaryDTO> = {}): QuestionAssignmentSummaryDTO {
    return {
        id: 'a-1',
        courseClassId: 'c-1',
        title: 'Past simple',
        description: null,
        availableFrom: '2026-12-01T08:00:00',
        availableUntil: '2027-01-10T23:59:00',
        availability: AssignmentAvailability.OPEN,
        correctionMode: AssignmentCorrectionMode.AT_END,
        maxScore: 10,
        itemCount: 2,
        attemptId: 'att-1',
        attemptStatus: AssignmentAttemptStatus.IN_PROGRESS,
        correctCount: 0,
        score: null,
        ...overrides
    }
}

function attempt(mode: AssignmentCorrectionMode, overrides: Partial<AssignmentAttemptDTO> = {}): AssignmentAttemptDTO {
    return {
        id: 'att-1',
        assignmentId: 'a-1',
        assignmentTitle: 'Past simple',
        correctionMode: mode,
        availableUntil: '2027-01-10T23:59:00',
        studentId: 's-1',
        studentName: 'Aluno',
        status: AssignmentAttemptStatus.IN_PROGRESS,
        startedAt: '2026-12-30T10:00:00',
        submittedAt: null,
        correctCount: 0,
        totalCount: 2,
        score: null,
        maxScore: 10,
        generalComment: null,
        reviewedAt: null,
        items: [
            {
                id: 'i-1',
                sourceQuestionId: null,
                itemOrder: 1,
                questionType: QuestionType.MULTIPLE_CHOICE,
                header: null,
                body: 'Yesterday I ___ to school.',
                footer: null,
                expectedAnswer: null,
                alternatives: [
                    { id: 'alt-1', altOrder: 1, alternativeText: 'goed', isCorrect: null },
                    { id: 'alt-2', altOrder: 2, alternativeText: 'went', isCorrect: null }
                ],
                answer: null
            },
            {
                id: 'i-2',
                sourceQuestionId: null,
                itemOrder: 2,
                questionType: QuestionType.ESSAY_QUESTION,
                header: null,
                body: 'Explain the past simple.',
                footer: null,
                expectedAnswer: null,
                alternatives: [],
                answer: null
            }
        ],
        ...overrides
    }
}

describe('AssignmentAnswer', () => {
    let fixture: ComponentFixture<AssignmentAnswer>
    let component: AssignmentAnswer
    let http: HttpTestingController

    function setup(list: QuestionAssignmentSummaryDTO[], mine?: AssignmentAttemptDTO): void {
        TestBed.configureTestingModule({
            imports: [AssignmentAnswer],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { paramMap: convertToParamMap({ classId: 'c-1', assignmentId: 'a-1' }) } }
                }
            ]
        })
        http = TestBed.inject(HttpTestingController)
        fixture = TestBed.createComponent(AssignmentAnswer)
        component = fixture.componentInstance
        http.expectOne(`${apiUrl}/course/c-1`).flush(list)
        if (mine) http.expectOne(`${apiUrl}/a-1/attempt/me`).flush(mine)
        fixture.detectChanges()
    }

    afterEach(() => http.verify())

    it('shows the start screen and starts the attempt when there is none', () => {
        setup([summary({ attemptId: null, attemptStatus: null })])

        expect(component.attempt()).toBeNull()

        component.start()
        const request = http.expectOne(`${apiUrl}/a-1/attempt`)
        expect(request.request.method).toBe('POST')
        request.flush(attempt(AssignmentCorrectionMode.AT_END))

        expect(component.inProgress()).toBe(true)
    })

    it('saves the alternative right away when correction happens at the end', () => {
        const current = attempt(AssignmentCorrectionMode.AT_END)
        setup([summary()], current)

        component.onChoose(current.items[0], 'alt-2')

        const request = http.expectOne(`${apiUrl}/attempt/att-1/answer/i-1`)
        expect(request.request.method).toBe('PUT')
        expect(request.request.body).toEqual({ selectedAlternativeId: 'alt-2' })
        request.flush(current)
    })

    it('waits for confirmation and then locks the answer in immediate correction', () => {
        const current = attempt(AssignmentCorrectionMode.IMMEDIATE)
        setup([summary({ correctionMode: AssignmentCorrectionMode.IMMEDIATE })], current)

        component.onChoose(current.items[0], 'alt-1')
        http.expectNone(`${apiUrl}/attempt/att-1/answer/i-1`)
        expect(component.chosenAlternative(current.items[0])).toBe('alt-1')

        component.confirmChoice(current.items[0])
        const answered = attempt(AssignmentCorrectionMode.IMMEDIATE)
        answered.items[0] = {
            ...answered.items[0],
            alternatives: [
                { id: 'alt-1', altOrder: 1, alternativeText: 'goed', isCorrect: false },
                { id: 'alt-2', altOrder: 2, alternativeText: 'went', isCorrect: true }
            ],
            answer: {
                id: 'ans-1', selectedAlternativeId: 'alt-1', textAnswer: null, isCorrect: false,
                teacherComment: null, answeredAt: '2026-12-30T10:05:00', reviewedAt: null
            }
        }
        http.expectOne(`${apiUrl}/attempt/att-1/answer/i-1`).flush(answered)

        const item = component.attempt()!.items[0]
        expect(component.isLocked(item)).toBe(true)
        expect(component.resultLabel(item)?.label).toBe('Errada')
    })

    it('only saves an open answer that has text', () => {
        const current = attempt(AssignmentCorrectionMode.AT_END)
        setup([summary()], current)
        const item = current.items[1]

        component.setTextDraft(item, '   ')
        expect(component.canSaveText(item)).toBe(false)

        component.setTextDraft(item, ' Used for finished actions. ')
        component.saveText(item)

        const request = http.expectOne(`${apiUrl}/attempt/att-1/answer/i-2`)
        expect(request.request.body).toEqual({ textAnswer: 'Used for finished actions.' })
        request.flush(current)
    })

    it('reloads the attempt when the deadline has passed', () => {
        const current = attempt(AssignmentCorrectionMode.AT_END)
        setup([summary()], current)

        component.onChoose(current.items[0], 'alt-2')
        http.expectOne(`${apiUrl}/attempt/att-1/answer/i-1`).flush(
            { message: 'O prazo da lista terminou' },
            { status: 400, statusText: 'Bad Request' }
        )

        http.expectOne(`${apiUrl}/a-1/attempt/me`).flush(
            attempt(AssignmentCorrectionMode.AT_END, { status: AssignmentAttemptStatus.GRADED })
        )
        expect(component.inProgress()).toBe(false)
    })

    it('reports an assignment that is not in the class list', () => {
        setup([])
        expect(component.error()).toBe('Lista não encontrada ou ainda não disponível.')
    })
})
