import { Component } from '@angular/core'
import { RouterLink } from '@angular/router'
import { MatIcon } from '@angular/material/icon'
import { COMPANY_INFO } from '../../../shared/constants/company-info'

@Component({
  selector: 'app-landing-footer',
  standalone: true,
  imports: [RouterLink, MatIcon],
  templateUrl: './landing-footer.html',
  styleUrl: './landing-footer.scss'
})
export class LandingFooter {
  readonly currentYear = new Date().getFullYear()
  readonly company = COMPANY_INFO
}
