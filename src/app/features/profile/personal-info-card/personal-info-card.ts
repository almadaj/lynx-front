import { Component, EventEmitter, Input, Output, signal } from '@angular/core'
import { DatePipe } from '@angular/common'
import { MatIcon } from '@angular/material/icon'
import { UserResponseDTO } from '../../../models/user.model'
import { ProfileEditModal } from '../profile-edit-modal/profile-edit-modal'

@Component({
  selector: 'app-personal-info-card',
  imports: [MatIcon, DatePipe, ProfileEditModal],
  templateUrl: './personal-info-card.html',
  styleUrl: './personal-info-card.scss',
})
export class PersonalInfoCard {
  @Input({ required: true }) user!: UserResponseDTO
  @Output() saved = new EventEmitter<UserResponseDTO>()

  readonly editModalOpen = signal<boolean>(false)

  openEditModal(): void {
    this.editModalOpen.set(true)
  }

  closeEditModal(): void {
    this.editModalOpen.set(false)
  }

  onSaved(updatedUser: UserResponseDTO): void {
    this.closeEditModal()
    this.saved.emit(updatedUser)
  }
}
