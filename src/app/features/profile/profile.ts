import { Component, computed, inject, OnInit, signal } from '@angular/core'
import { DatePipe } from '@angular/common'
import { MatIcon } from '@angular/material/icon'
import { switchMap } from 'rxjs'
import { UserResponseDTO } from '../../models/user.model'
import { UserService } from '../../services/api-services/user.service'
import { AuthService } from '../../services/api-services/auth.service'
import { ToastService } from '../../shared/toaster/toast.service'
import { RoleHelper } from '../../shared/enum/role.enum'
import { CommonModal } from '../../shared/common-modal/common-modal'
import { ProfileEditModal } from './profile-edit-modal/profile-edit-modal'

const MAX_PHOTO_SIZE_IN_BYTES = 5 * 1024 * 1024

@Component({
  selector: 'app-profile',
  imports: [MatIcon, DatePipe, CommonModal, ProfileEditModal],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private readonly userService = inject(UserService)
  private readonly authService = inject(AuthService)
  private readonly toastService = inject(ToastService)

  protected readonly RoleHelper = RoleHelper

  readonly user = signal<UserResponseDTO | null>(null)
  readonly loading = signal<boolean>(true)
  readonly error = signal<string | null>(null)
  readonly uploadingPhoto = signal<boolean>(false)
  readonly removingPhoto = signal<boolean>(false)
  readonly removePhotoModalOpen = signal<boolean>(false)
  readonly editModalOpen = signal<boolean>(false)
  readonly photoBusy = computed(() => this.uploadingPhoto() || this.removingPhoto())

  readonly initials = computed(() => {
    const name = this.user()?.name?.trim()

    if (!name) {
      return '?'
    }

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase()
  })

  ngOnInit(): void {
    this.loadProfile()
  }

  loadProfile(): void {
    this.loading.set(true)
    this.error.set(null)

    this.userService.findMyInfo().subscribe({
      next: user => {
        this.user.set(user)
        this.loading.set(false)
      },
      error: () => {
        this.error.set('Não foi possível carregar seu perfil.')
        this.loading.set(false)
      }
    })
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''

    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {
      this.toastService.error('Selecione um arquivo de imagem.')
      return
    }

    if (file.size > MAX_PHOTO_SIZE_IN_BYTES) {
      this.toastService.error('A imagem deve ter no máximo 5 MB.')
      return
    }

    this.uploadingPhoto.set(true)

    this.userService.uploadProfilePhoto(file).pipe(
      switchMap(() => this.userService.findMyInfo())
    ).subscribe({
      next: user => {
        this.user.set(user)
        this.uploadingPhoto.set(false)
        this.toastService.success('Foto de perfil atualizada.')
        this.authService.me().subscribe()
      },
      error: () => {
        this.uploadingPhoto.set(false)
        this.toastService.error('Não foi possível atualizar a foto de perfil.')
      }
    })
  }

  openEditModal(): void {
    this.editModalOpen.set(true)
  }

  closeEditModal(): void {
    this.editModalOpen.set(false)
  }

  onProfileSaved(updatedUser: UserResponseDTO): void {
    // The update response does not include companies, so only the edited fields are merged
    this.user.update(user => user && {
      ...user,
      name: updatedUser.name,
      email: updatedUser.email,
      birth: updatedUser.birth
    })
    this.closeEditModal()
    this.authService.me().subscribe()
  }

  openRemovePhotoModal(): void {
    this.removePhotoModalOpen.set(true)
  }

  closeRemovePhotoModal(): void {
    this.removePhotoModalOpen.set(false)
  }

  confirmRemovePhoto(): void {
    const userId = this.user()?.id

    this.closeRemovePhotoModal()

    if (!userId) {
      return
    }

    this.removingPhoto.set(true)

    this.userService.deleteProfilePhoto(userId).subscribe({
      next: () => {
        this.user.update(user => user ? { ...user, profilePhoto: '' } : user)
        this.removingPhoto.set(false)
        this.toastService.success('Foto de perfil removida.')
        this.authService.me().subscribe()
      },
      error: () => {
        this.removingPhoto.set(false)
        this.toastService.error('Não foi possível remover a foto de perfil.')
      }
    })
  }
}
