import { Component } from '@angular/core'
import { LandingNavbar } from './landing-navbar/landing-navbar'
import { LandingHero } from './landing-hero/landing-hero'
import { LandingPlatform } from './landing-platform/landing-platform'
import { LandingExams } from './landing-exams/landing-exams'
import { LandingFooter } from './landing-footer/landing-footer'

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [LandingNavbar, LandingHero, LandingPlatform, LandingExams, LandingFooter],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.scss'
})
export class LandingPage {}
