import {
  Component,
  Input,
  Output,
  EventEmitter,
  signal,
  inject,
  OnInit
} from '@angular/core';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { CommonModal } from '../../../shared/common-modal/common-modal';
import { SocialNetworkService } from '../../../services/api-services/socialNetwork.service';
import { SocialNetworkRequestDTO, SocialNetworkResponseDTO } from '../../../models/socialNetwork';
import { CompanySocialNetworkService } from '../../../services/api-services/companySocialNetwork.service';
import { AuthService } from '../../../services/api-services/auth.service';
import { socialNetworkUrlValidator } from '../../../core/validator/social-network-url.validator';
import { MatError } from '@angular/material/form-field';

@Component({
  selector: 'app-social-network-modal',
  standalone: true,
  imports: [CommonModal, ReactiveFormsModule, MatError],
  templateUrl: './social-network-modal.html',
  styleUrls: ['./social-network-modal.scss'],
})
export class SocialNetworkModal implements OnInit {
  private readonly socialNetworkService = inject(SocialNetworkService);
  private readonly companySocialNetworkService = inject(CompanySocialNetworkService);
  private readonly authService = inject(AuthService);

  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<{ name: string; url: string }>();

  readonly socialNetworks = signal<SocialNetworkResponseDTO[]>([]);
  readonly name = signal('');
  readonly isSubmitting = signal(false);
  readonly submitError = signal<string | null>(null);

  readonly urlControl = new FormControl('', {
    nonNullable: true,
    validators: [
      Validators.required,
      Validators.maxLength(2048)
    ]
  });

  ngOnInit(): void {
    this.fetchSocialNetworks();
  }

  fetchSocialNetworks(): void {
    this.socialNetworkService.listAll().subscribe({
      next: data => this.socialNetworks.set(data),
      error: err => console.error('Erro ao carregar redes sociais', err)
    });
  }

  onNetworkChange(socialNetworkId: string): void {
    this.name.set(socialNetworkId);
    this.submitError.set(null);

    const selectedNetwork = this.socialNetworks().find(
      network => network.id === socialNetworkId
    );

    if (!selectedNetwork) {
      this.urlControl.clearValidators();
      this.urlControl.addValidators([
        Validators.required,
        Validators.maxLength(2048)
      ]);
    } else {
      this.urlControl.setValidators([
        Validators.required,
        Validators.maxLength(2048),
        socialNetworkUrlValidator(selectedNetwork.name)
      ]);
    }

    this.urlControl.updateValueAndValidity();
  }

  closeModal(): void {
    this.close.emit();
  }

  confirmModal(): void {
    const selectedNetwork = this.socialNetworks().find(
      network => network.id === this.name()
    );

    if (!selectedNetwork) {
      this.submitError.set('Selecione uma rede social.');
      return;
    }

    this.urlControl.markAsTouched();

    if (this.urlControl.invalid) {
      return;
    }

    const companyId = this.authService.currentCompany()?.companyId;

    if (!companyId) {
      this.submitError.set('Não foi possível identificar a instituição atual.');
      return;
    }

    if (this.isSubmitting()) {
      return;
    }

    const url = this.urlControl.value.trim();

    const data: SocialNetworkRequestDTO = {
      socialNetworkId: selectedNetwork.id,
      url
    };

    this.isSubmitting.set(true);
    this.submitError.set(null);

    this.companySocialNetworkService
      .addSocialToCompany(companyId, data)
      .subscribe({
        next: () => {
          this.confirm.emit({
            name: selectedNetwork.name,
            url
          });

          this.closeModal();
          this.isSubmitting.set(false);
        },
        error: err => {
          console.error('Erro ao adicionar rede social', err);
          this.submitError.set(
            err?.error?.message
            ?? 'Não foi possível adicionar a rede social.'
          );
          this.isSubmitting.set(false);
        }
      });
  }
}
