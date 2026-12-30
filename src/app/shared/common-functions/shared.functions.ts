import { formatDate } from "@angular/common";
import { CourseClassScheduleDTO, DayOfWeek } from "../../models/courseClass.model";

export class CnpjFormatter {
    static format(cnpj: string): string {
        if (!cnpj) {
            return cnpj;
        }

        const numbers = cnpj.replace(/\D/g, '');

        if (numbers.length !== 14) {
            throw new Error('CNPJ deve conter 14 dígitos.');
        }

        return numbers.replace(
            /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
            '$1.$2.$3/$4-$5'
        );
    }

    static unformat(cnpj: string): string {
        return cnpj ? cnpj.replace(/\D/g, '') : cnpj;
    }
}

export class DateFormatter {

    static formatDate(date: string | null): string {
        if (!date) {
            return '-'
        }

        const [datePart] = date.split('T')
        const [year, month, day] = datePart.split('-')

        if (!year || !month || !day) {
            return date
        }

        return `${day}/${month}/${year}`
    }


    static formatDateToISO(date: string): string {
        if (!date) {
            return date;
        }

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) {
            return date;
        }

        return formatDate(parsedDate, 'yyyy-MM-dd', 'en-US');
    }
}

export class ScheduleFormatter {
    static readonly DAYS: { value: DayOfWeek, label: string, short: string }[] = [
        { value: 'MONDAY', label: 'Segunda-feira', short: 'Seg' },
        { value: 'TUESDAY', label: 'Terça-feira', short: 'Ter' },
        { value: 'WEDNESDAY', label: 'Quarta-feira', short: 'Qua' },
        { value: 'THURSDAY', label: 'Quinta-feira', short: 'Qui' },
        { value: 'FRIDAY', label: 'Sexta-feira', short: 'Sex' },
        { value: 'SATURDAY', label: 'Sábado', short: 'Sáb' },
        { value: 'SUNDAY', label: 'Domingo', short: 'Dom' },
    ]

    // O backend pode devolver HH:mm:ss; a interface trabalha com HH:mm
    static time(value: string): string {
        return value ? value.slice(0, 5) : value
    }

    static sort(schedules: CourseClassScheduleDTO[]): CourseClassScheduleDTO[] {
        const order = (day: DayOfWeek) => this.DAYS.findIndex(item => item.value === day)

        return [...schedules].sort((a, b) =>
            order(a.dayOfWeek) - order(b.dayOfWeek) ||
            this.time(a.startTime).localeCompare(this.time(b.startTime))
        )
    }

    // Dias com o mesmo horário aparecem juntos.
    // Ex.: "Seg • Qua • Sex 18:00–19:00" ou "Ter 18:00–19:30 | Qui 19:00–20:30"
    static format(schedules: CourseClassScheduleDTO[] | null | undefined): string {
        if (!schedules?.length) {
            return ''
        }

        const groups = new Map<string, DayOfWeek[]>()

        for (const item of this.sort(schedules)) {
            const period = `${this.time(item.startTime)}–${this.time(item.endTime)}`
            groups.set(period, [...(groups.get(period) ?? []), item.dayOfWeek])
        }

        return [...groups]
            .map(([period, days]) => `${days.map(day => this.short(day)).join(' • ')} ${period}`)
            .join(' | ')
    }

    static short(day: DayOfWeek): string {
        return this.DAYS.find(item => item.value === day)?.short ?? day
    }

    static label(day: DayOfWeek): string {
        return this.DAYS.find(item => item.value === day)?.label ?? day
    }

    // Mesmas regras do backend: horário completo, término após o início e sem sobreposição no mesmo dia
    static validate(schedules: CourseClassScheduleDTO[]): string | null {
        if (schedules.some(item => !item.dayOfWeek || !item.startTime || !item.endTime)) {
            return 'Preencha o dia, o início e o término de cada horário.'
        }

        if (schedules.some(item => this.time(item.endTime) <= this.time(item.startTime))) {
            return 'O término de cada horário deve ser depois do início.'
        }

        const sorted = this.sort(schedules)

        for (let i = 1; i < sorted.length; i++) {
            const previous = sorted[i - 1]
            const current = sorted[i]

            if (previous.dayOfWeek === current.dayOfWeek &&
                this.time(current.startTime) < this.time(previous.endTime)) {
                return `Há horários sobrepostos (${this.label(current.dayOfWeek)}).`
            }
        }

        return null
    }

    static toPayload(schedules: CourseClassScheduleDTO[]): CourseClassScheduleDTO[] {
        return schedules.map(item => ({
            dayOfWeek: item.dayOfWeek,
            startTime: this.time(item.startTime),
            endTime: this.time(item.endTime),
        }))
    }
}
