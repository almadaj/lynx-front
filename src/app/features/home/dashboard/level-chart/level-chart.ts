import { Component, computed, input } from '@angular/core'
import { LanguageLevel } from '../../../../models/language.model'

interface LevelColumn {
    level: LanguageLevel
    value: number
    // Altura relativa ao maior valor do gráfico (0-100).
    percent: number
}

const LEVEL_ORDER: LanguageLevel[] = Object.values(LanguageLevel)

// Gráfico de colunas A1-C2 usado pelos dashboards; o card e o cabeçalho ficam com quem o usa.
@Component({
    selector: 'app-level-chart',
    standalone: true,
    templateUrl: './level-chart.html',
    styleUrl: './level-chart.scss'
})
export class LevelChart {
    readonly values = input.required<Record<LanguageLevel, number>>()
    readonly emptyMessage = input<string>('Nenhum registro por nível ainda.')

    readonly columns = computed<LevelColumn[]>(() => {
        const values = this.values()
        const counts = LEVEL_ORDER.map(level => ({ level, value: values?.[level] ?? 0 }))
        const max = Math.max(0, ...counts.map(count => count.value))

        return counts.map(count => ({
            ...count,
            percent: max ? (count.value / max) * 100 : 0
        }))
    })

    readonly empty = computed(() => this.columns().every(column => column.value === 0))
}
