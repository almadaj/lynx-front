import { Component, computed, input } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { RankedItem } from '../dashboard-visuals'

interface RankedBar extends RankedItem {
    // Largura relativa ao maior valor (0-100).
    percent: number
}

// Barras horizontais coloridas (ícone + rótulo + barra + valor); o card e o cabeçalho ficam com quem o usa.
@Component({
    selector: 'app-ranked-bar-chart',
    standalone: true,
    imports: [MatIconModule],
    templateUrl: './ranked-bar-chart.html',
    styleUrl: './ranked-bar-chart.scss'
})
export class RankedBarChart {
    readonly items = input.required<RankedItem[]>()
    readonly emptyMessage = input<string>('Nenhum registro ainda.')

    readonly bars = computed<RankedBar[]>(() => {
        const items = this.items()
        const max = Math.max(0, ...items.map(item => item.value))

        return items.map(item => ({ ...item, percent: max ? (item.value / max) * 100 : 0 }))
    })
}
