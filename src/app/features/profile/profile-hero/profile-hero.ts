import { Component, computed, inject, input, output, signal } from '@angular/core'
import { MatIcon } from '@angular/material/icon'
import { switchMap } from 'rxjs'
import { UserResponseDTO } from '../../../models/user.model'
import { UserService } from '../../../services/api-services/user.service'
import { AuthService } from '../../../services/api-services/auth.service'
import { ToastService } from '../../../shared/toaster/toast.service'
import { CommonModal } from '../../../shared/common-modal/common-modal'

const MAX_PHOTO_SIZE_IN_BYTES = 5 * 1024 * 1024

@Component({
  selector: 'app-profile-hero',
  imports: [MatIcon, CommonModal],
  templateUrl: './profile-hero.html',
  styleUrl: './profile-hero.scss',
})
export class ProfileHero {
  private readonly userService = inject(UserService)
  private readonly authService = inject(AuthService)
  private readonly toastService = inject(ToastService)

  // Signal input: initials, firstName e companiesLabel derivam do usuário via computed().
  readonly user = input<UserResponseDTO | null>(null)
  readonly userChange = output<UserResponseDTO>()

  readonly uploadingPhoto = signal<boolean>(false)
  readonly removingPhoto = signal<boolean>(false)
  readonly removePhotoModalOpen = signal<boolean>(false)
  readonly photoBusy = computed(() => this.uploadingPhoto() || this.removingPhoto())

  readonly firstName = computed(() => this.user()?.name?.trim().split(/\s+/)[0] ?? '')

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

  readonly companiesLabel = computed(() => {
    const count = this.user()?.companies.length ?? 0
    return count === 1 ? '1 instituição' : `${count} instituições`
  })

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
        this.uploadingPhoto.set(false)
        this.userChange.emit(user)
        this.toastService.success('Foto de perfil atualizada.')
        this.authService.me().subscribe()
      },
      error: () => {
        this.uploadingPhoto.set(false)
        this.toastService.error('Não foi possível atualizar a foto de perfil.')
      }
    })
  }

  openRemovePhotoModal(): void {
    this.removePhotoModalOpen.set(true)
  }

  closeRemovePhotoModal(): void {
    this.removePhotoModalOpen.set(false)
  }

  confirmRemovePhoto(): void {
    const user = this.user()

    this.closeRemovePhotoModal()

    if (!user) {
      return
    }

    this.removingPhoto.set(true)

    this.userService.deleteProfilePhoto(user.id).subscribe({
      next: () => {
        this.removingPhoto.set(false)
        this.userChange.emit({ ...user, profilePhoto: '' })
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
