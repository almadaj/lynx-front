import { AssignmentAvailability } from '../../models/assignment.model'

// O backend usa LocalDateTime (sem fuso): "2026-12-30T18:00:00", interpretado no horário local
export class AssignmentDates {
    // "30/12/2026 às 18:00"
    static format(value: string | null): string {
        if (!value) return '-'

        const [datePart, timePart = ''] = value.split('T')
        const [year, month, day] = datePart.split('-')

        if (!year || !month || !day) return value

        const time = timePart.slice(0, 5)
        return time ? `${day}/${month}/${year} às ${time}` : `${day}/${month}/${year}`
    }

    // Sem prazo a lista encerra junto com a turma
    static deadline(value: string | null): string {
        return value ? this.format(value) : 'Sem prazo (até o fim da turma)'
    }

    // Valor aceito pelo <input type="datetime-local">: "2026-12-30T18:00"
    static toInput(value: string | null): string {
        return value ? value.slice(0, 16) : ''
    }

    static fromInput(value: string): string {
        return value.length === 16 ? `${value}:00` : value
    }

    static isPast(value: string | null): boolean {
        return !!value && new Date(value).getTime() <= Date.now()
    }
}

// Sufixos usados nas classes de badge: .badge.scheduled, .badge.open, .badge.closed
export function availabilityTone(availability: AssignmentAvailability): string {
    return availability.toLowerCase()
}

// Nota com até duas casas, sem zeros à direita
export function formatScore(value: number | null): string {
    if (value === null || value === undefined) return '-'
    return Number(value.toFixed(2)).toString().replace('.', ',')
}
