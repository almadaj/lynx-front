import { signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { AuthService } from '../../services/api-services/auth.service'
import { EssayDraftService } from './essay-draft.service'

describe('EssayDraftService', () => {
    let service: EssayDraftService
    const user = signal<{ id: string } | null>({ id: 'u-1' })

    beforeEach(() => {
        localStorage.clear()
        user.set({ id: 'u-1' })

        TestBed.configureTestingModule({
            providers: [{ provide: AuthService, useValue: { user } }]
        })
        service = TestBed.inject(EssayDraftService)
    })

    afterEach(() => vi.restoreAllMocks())

    it('saves and loads a draft per base text', () => {
        service.save('b1', { text: 'Bonjour', caret: 3, scrollTop: 10 })

        expect(service.load('b1')).toEqual(expect.objectContaining({ text: 'Bonjour', caret: 3, scrollTop: 10 }))
        expect(service.has('b1')).toBe(true)
        expect(service.has('b2')).toBe(false)
    })

    it('keeps drafts of different users apart', () => {
        service.save('b1', { text: 'Bonjour', caret: 0, scrollTop: 0 })

        user.set({ id: 'u-2' })

        expect(service.load('b1')).toBeNull()
    })

    it('clears a draft', () => {
        service.save('b1', { text: 'Bonjour', caret: 0, scrollTop: 0 })
        service.clear('b1')

        expect(service.has('b1')).toBe(false)
    })

    it('does not break when the storage is blocked', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })

        expect(service.save('b1', { text: 'Bonjour', caret: 0, scrollTop: 0 })).toBeNull()
        expect(service.load('b1')).toBeNull()
    })
})
