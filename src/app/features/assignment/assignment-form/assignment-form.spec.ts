import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router'
import { environment } from '../../../environments/environment'
import {
    AssignmentAvailability,
    AssignmentCorrectionMode,
    QuestionAssignmentDetailDTO
} from '../../../models/assignment.model'
import { QuestionType } from '../../../shared/enum/question-type.enum'
import { AssignmentForm } from './assignment-form'

const apiUrl = `${environment.apiUrl}/api/assignment`
const bankUrl = `${environment.apiUrl}/api/question`

const emptyPage = { content: [], totalElements: 0, totalPages: 0, size: 5, number: 0, first: true, last: true, empty: true }

const openAssignment: QuestionAssignmentDetailDTO = {
    id: 'a-1',
    courseClassId: 'c-1',
    courseClassName: 'Inglês B1',
    authorId: 't-1',
    authorName: 'Professora',
    title: 'Past simple',
    description: null,
    availableFrom: '2026-12-01T08:00:00',
    availableUntil: '2099-01-10T23:59:00',
    availability: AssignmentAvailability.OPEN,
    correctionMode: AssignmentCorrectionMode.IMMEDIATE,
    maxScore: 10,
    createdAt: '2026-11-30T10:00:00',
    items: [
        {
            id: 'i-1', sourceQuestionId: 'q-9', itemOrder: 1, questionType: QuestionType.ESSAY_QUESTION,
            header: null, body: 'Explain.', footer: null, expectedAnswer: 'x', alternatives: [], answer: null
        }
    ]
}

describe('AssignmentForm', () => {
    let fixture: ComponentFixture<AssignmentForm>
    let component: AssignmentForm
    let http: HttpTestingController

    function setup(params: Record<string, string>): void {
        TestBed.configureTestingModule({
            imports: [AssignmentForm],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap(params) } } }
            ]
        })
        http = TestBed.inject(HttpTestingController)
        fixture = TestBed.createComponent(AssignmentForm)
        component = fixture.componentInstance
    }

    function flushBank(): void {
        http.expectOne(request => request.url === bankUrl).flush(emptyPage)
    }

    afterEach(() => http.verify())

    it('does not create a list without questions', () => {
        setup({ classId: 'c-1' })
        flushBank()
        fixture.detectChanges()

        component.title.set('Past simple')
        component.save()

        expect(component.errors()).toContain('Escolha ao menos uma questão.')
        http.expectNone(apiUrl)
    })

    it('opens the questions tab when only the questions are missing', () => {
        setup({ classId: 'c-1' })
        flushBank()
        fixture.detectChanges()

        component.title.set('Past simple')
        component.save()

        expect(component.selectedTab()).toBe(1)
        expect(component.infoHasErrors()).toBe(false)
        http.expectNone(apiUrl)
    })

    it('opens the information tab when a field there is invalid', () => {
        setup({ classId: 'c-1' })
        flushBank()
        fixture.detectChanges()

        component.selectedTab.set(1)
        component.save()

        expect(component.selectedTab()).toBe(0)
    })

    it('searches the bank with every filter of the search bar', () => {
        setup({ classId: 'c-1' })
        flushBank()
        fixture.detectChanges()

        component.onFiltersChange({
            search: 'past', difficulty: 'EASY', questionType: 'MULTIPLE_CHOICE', language: 'ENGLISH', privacy: '1', author: ''
        })

        const request = http.expectOne(candidate => candidate.url === bankUrl)
        const params = request.request.params
        expect(params.get('search')).toBe('past')
        expect(params.get('difficulty')).toBe('EASY')
        expect(params.get('questionType')).toBe('MULTIPLE_CHOICE')
        expect(params.get('language')).toBe('ENGLISH')
        expect(params.get('privacy')).toBe('1')
        expect(params.get('page')).toBe('0')
        request.flush(emptyPage)
    })

    it('creates the list with the chosen questions in order', () => {
        setup({ classId: 'c-1' })
        flushBank()
        fixture.detectChanges()

        component.title.set(' Past simple ')
        component.availableFrom.set('2027-01-01T08:00')
        component.availableUntil.set('2027-01-08T08:00')
        const question = (id: string) => ({
            id, authorId: 't-1', companyId: 'co-1', privacy: 0, difficulty: 'EASY', questionType: QuestionType.ESSAY_QUESTION,
            header: null, body: id, footer: null, expectedAnswer: null, language: 'ENGLISH', alternatives: []
        }) as never
        component.add(question('q-1'))
        component.add(question('q-2'))
        component.add(question('q-1'))
        component.move(1, -1)

        component.save()

        const request = http.expectOne(apiUrl)
        expect(request.request.method).toBe('POST')
        expect(request.request.body).toMatchObject({
            courseClassId: 'c-1',
            title: 'Past simple',
            availableFrom: '2027-01-01T08:00:00',
            availableUntil: '2027-01-08T08:00:00',
            questionIds: ['q-2', 'q-1']
        })
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true)
        request.flush({ ...openAssignment, id: 'a-2' })
        expect(navigate).toHaveBeenCalledWith(['/classes', 'c-1', 'assignment', 'a-2'])
    })

    it('sends a null deadline when the list has no deadline', () => {
        setup({ classId: 'c-1' })
        flushBank()
        fixture.detectChanges()

        expect(component.availableUntil()).toBe('')

        component.title.set('Sem prazo')
        component.add({
            id: 'q-1', authorId: 't-1', companyId: 'co-1', privacy: 0, difficulty: 'EASY',
            questionType: QuestionType.ESSAY_QUESTION, header: null, body: 'q-1', footer: null,
            expectedAnswer: null, language: 'ENGLISH', alternatives: []
        } as never)
        component.save()

        const request = http.expectOne(apiUrl)
        expect(request.request.body.availableUntil).toBeNull()
        vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true)
        request.flush({ ...openAssignment, availableUntil: null })
    })

    it('loads the full bank question with its answer key to preview it', () => {
        setup({ classId: 'c-1' })
        flushBank()
        fixture.detectChanges()

        component.openPreview('q-5')
        expect(component.previewLoading()).toBe(true)

        http.expectOne(`${bankUrl}/q-5`).flush({
            id: 'q-5', authorId: 't-1', companyId: 'co-1', privacy: 0, difficulty: 'EASY',
            questionType: QuestionType.MULTIPLE_CHOICE, header: 'Past', body: 'I ___ home.', footer: null,
            expectedAnswer: null, language: 'ENGLISH',
            alternatives: [
                { id: 'alt-2', altOrder: 2, alternativeText: 'went', correct: true },
                { id: 'alt-1', altOrder: 1, alternativeText: 'goed', correct: false }
            ]
        })

        const item = component.previewItem()!
        expect(component.previewOpen()).toBe(true)
        expect(item.body).toBe('I ___ home.')
        expect(item.alternatives.map(alternative => alternative.isCorrect)).toEqual([true, false])
    })

    it('previews the copy saved in the list instead of the bank version', () => {
        setup({ classId: 'c-1', assignmentId: 'a-1' })
        http.expectOne(`${apiUrl}/a-1`).flush(openAssignment)
        flushBank()
        fixture.detectChanges()

        component.openPreview('q-9')

        http.expectNone(`${bankUrl}/q-9`)
        expect(component.previewItem()?.id).toBe('i-1')

        component.closePreview()
        expect(component.previewOpen()).toBe(false)
    })

    it('keeps the locked fields of an open list when editing', () => {
        setup({ classId: 'c-1', assignmentId: 'a-1' })
        http.expectOne(`${apiUrl}/a-1`).flush(openAssignment)
        flushBank()
        fixture.detectChanges()

        expect(component.locked()).toBe(true)

        component.title.set('Past simple — revisão')
        component.remove(0)
        component.save()

        const request = http.expectOne(`${apiUrl}/a-1`)
        expect(request.request.method).toBe('PUT')
        expect(request.request.body).toMatchObject({
            title: 'Past simple — revisão',
            availableFrom: '2026-12-01T08:00:00',
            correctionMode: AssignmentCorrectionMode.IMMEDIATE,
            maxScore: 10,
            questionIds: ['q-9']
        })
        vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true)
        request.flush(openAssignment)
    })
})
