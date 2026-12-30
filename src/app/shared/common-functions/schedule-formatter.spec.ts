import { CourseClassScheduleDTO } from '../../models/courseClass.model'
import { ScheduleFormatter } from './shared.functions'

describe('ScheduleFormatter', () => {
    const slot = (dayOfWeek: CourseClassScheduleDTO['dayOfWeek'], startTime: string, endTime: string) =>
        ({ dayOfWeek, startTime, endTime })

    it('aceita lista vazia, pois os horários são opcionais', () => {
        expect(ScheduleFormatter.validate([])).toBeNull()
    })

    it('aceita horários em dias diferentes no mesmo período', () => {
        expect(ScheduleFormatter.validate([
            slot('TUESDAY', '18:00', '19:30'),
            slot('THURSDAY', '18:00', '19:30')
        ])).toBeNull()
    })

    it('rejeita horário com término antes do início', () => {
        expect(ScheduleFormatter.validate([slot('MONDAY', '19:00', '18:00')])).not.toBeNull()
    })

    it('rejeita horário incompleto', () => {
        expect(ScheduleFormatter.validate([slot('MONDAY', '19:00', '')])).not.toBeNull()
    })

    it('rejeita horários sobrepostos no mesmo dia', () => {
        expect(ScheduleFormatter.validate([
            slot('MONDAY', '19:00', '20:30'),
            slot('MONDAY', '20:00', '21:00')
        ])).not.toBeNull()
    })

    it('aceita aulas encostadas no mesmo dia', () => {
        expect(ScheduleFormatter.validate([
            slot('MONDAY', '19:00', '20:00'),
            slot('MONDAY', '20:00', '21:00')
        ])).toBeNull()
    })

    it('formata em ordem de dia da semana e ignora os segundos do backend', () => {
        expect(ScheduleFormatter.format([
            slot('THURSDAY', '19:00:00', '20:30:00'),
            slot('TUESDAY', '18:00:00', '19:30:00')
        ])).toBe('Ter 18:00–19:30 | Qui 19:00–20:30')
    })

    it('agrupa os dias que têm o mesmo horário', () => {
        expect(ScheduleFormatter.format([
            slot('FRIDAY', '18:00', '19:00'),
            slot('MONDAY', '18:00', '19:00'),
            slot('WEDNESDAY', '18:00', '19:00')
        ])).toBe('Seg • Qua • Sex 18:00–19:00')
    })

    it('agrupa por horário quando há horários diferentes', () => {
        expect(ScheduleFormatter.format([
            slot('MONDAY', '18:00', '19:00'),
            slot('TUESDAY', '20:00', '21:00'),
            slot('WEDNESDAY', '18:00', '19:00')
        ])).toBe('Seg • Qua 18:00–19:00 | Ter 20:00–21:00')
    })

    it('envia horários no formato HH:mm', () => {
        expect(ScheduleFormatter.toPayload([slot('MONDAY', '19:00:00', '20:00:00')]))
            .toEqual([slot('MONDAY', '19:00', '20:00')])
    })
})
