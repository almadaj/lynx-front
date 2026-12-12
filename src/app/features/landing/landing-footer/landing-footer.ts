import { Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { MatIcon } from '@angular/material/icon'

@Component({
  selector: 'app-landing-footer',
  standalone: true,
  imports: [RouterLink, MatIcon],
  templateUrl: './landing-footer.html',
  styleUrl: './landing-footer.scss'
})
export class LandingFooter {
  readonly currentYear = new Date().getFullYear()
}
