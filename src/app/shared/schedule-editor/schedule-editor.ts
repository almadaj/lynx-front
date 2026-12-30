import { Component, model } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { CourseClassScheduleDTO, DayOfWeek } from '../../models/courseClass.model'
import { ScheduleFormatter } from '../common-functions/shared.functions'

// Lista editável dos horários semanais da turma. Os horários são opcionais:
// a lista pode ficar vazia.
@Component({
    selector: 'app-schedule-editor',
    imports: [MatIconModule],
    templateUrl: './schedule-editor.html',
    styleUrl: './schedule-editor.scss',
})
export class ScheduleEditor {
    readonly schedules = model<CourseClassScheduleDTO[]>([])
    readonly days = ScheduleFormatter.DAYS

    addSchedule(): void {
        const last = this.schedules().at(-1)

        this.schedules.update(current => [
            ...current,
            {
                dayOfWeek: last?.dayOfWeek ?? 'MONDAY',
                startTime: last ? ScheduleFormatter.time(last.startTime) : '19:00',
                endTime: last ? ScheduleFormatter.time(last.endTime) : '20:00',
            }
        ])
    }

    removeSchedule(index: number): void {
        this.schedules.update(current => current.filter((_, i) => i !== index))
    }

    updateSchedule<K extends keyof CourseClassScheduleDTO>(
        index: number,
        field: K,
        value: CourseClassScheduleDTO[K]
    ): void {
        this.schedules.update(current =>
            current.map((item, i) => i === index ? { ...item, [field]: value } : item)
        )
    }

    onDayChange(index: number, value: string): void {
        this.updateSchedule(index, 'dayOfWeek', value as DayOfWeek)
    }

    time(value: string): string {
        return ScheduleFormatter.time(value)
    }
}
