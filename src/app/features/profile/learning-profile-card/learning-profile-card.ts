import { Component, computed, inject, OnInit, signal } from '@angular/core'
import { DatePipe } from '@angular/common'
import { MatIcon } from '@angular/material/icon'
import { LearningProfileService } from '../../../services/api-services/learning-profile.service'
import { LanguageLevelDescription } from '../../../models/language.model'
import { CertificationDescription, LanguageDescription } from '../../../models/curriculum.model'
import {
  LanguageSkillDescription,
  LearningGoalDescription,
  LearningProfileDTO
} from '../../../models/learning-profile.model'
import { LearningProfileEditModal } from '../learning-profile-edit-modal/learning-profile-edit-modal'

@Component({
  selector: 'app-learning-profile-card',
  imports: [DatePipe, MatIcon, LearningProfileEditModal],
  templateUrl: './learning-profile-card.html',
  styleUrl: './learning-profile-card.scss',
})
export class LearningProfileCard implements OnInit {
  private readonly learningProfileService = inject(LearningProfileService)

  protected readonly LanguageDescription = LanguageDescription
  protected readonly LanguageLevelDescription = LanguageLevelDescription
  protected readonly LearningGoalDescription = LearningGoalDescription
  protected readonly LanguageSkillDescription = LanguageSkillDescription
  protected readonly CertificationDescription = CertificationDescription

  readonly learningProfile = signal<LearningProfileDTO | null>(null)
  readonly loading = signal<boolean>(true)
  readonly error = signal<boolean>(false)
  readonly modalOpen = signal<boolean>(false)

  // O backend devolve os campos nulos enquanto o perfil não foi preenchido.
  readonly isFilled = computed(() => !!this.learningProfile()?.language)

  ngOnInit(): void {
    this.loadLearningProfile()
  }

  loadLearningProfile(): void {
    this.loading.set(true)
    this.error.set(false)

    this.learningProfileService.findMine().subscribe({
      next: learningProfile => {
        this.learningProfile.set(learningProfile)
        this.loading.set(false)
      },
      error: () => {
        this.error.set(true)
        this.loading.set(false)
      }
    })
  }

  openModal(): void {
    this.modalOpen.set(true)
  }

  closeModal(): void {
    this.modalOpen.set(false)
  }

  onSaved(learningProfile: LearningProfileDTO): void {
    this.learningProfile.set(learningProfile)
    this.closeModal()
  }
}
