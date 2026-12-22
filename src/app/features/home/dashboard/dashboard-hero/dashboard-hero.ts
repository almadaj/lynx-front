import { Component, computed, input } from '@angular/core'
import { MatIconModule } from '@angular/material/icon'
import { DashboardTone } from '../dashboard-visuals'

export interface HeroStat {
    label: string
    value: number
    icon: string
    tone: DashboardTone
    // Quando informado, o destaque vira um anel com value/total.
    total?: number
}

interface HeroStatView extends HeroStat {
    percent: number | null
}

// Cabeçalho em destaque dos dashboards de professor e gestão, com os números principais.
@Component({
    selector: 'app-dashboard-hero',
    standalone: true,
    imports: [MatIconModule],
    templateUrl: './dashboard-hero.html',
    styleUrl: './dashboard-hero.scss'
})
export class DashboardHero {
    readonly eyebrow = input.required<string>()
    readonly title = input.required<string>()
    readonly subtitle = input<string>('')
    readonly stats = input<HeroStat[]>([])

    readonly statViews = computed<HeroStatView[]>(() =>
        this.stats().map(stat => ({
            ...stat,
            percent: stat.total === undefined
                ? null
                : stat.total ? Math.round((stat.value / stat.total) * 100) : 0
        }))
    )
}
