import {
  Component,
  Input,
  Output,
  EventEmitter,
  signal,
  inject,
  OnInit,
  OnChanges,
  SimpleChanges
} from '@angular/core';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { CommonModal } from '../../../shared/common-modal/common-modal';
import { SocialNetworkService } from '../../../services/api-services/socialNetwork.service';
import { SocialNetworkRequestDTO, SocialNetworkResponseDTO } from '../../../models/socialNetwork';
import { CompanySocialNetworkResponseDTO } from '../../../models/company.model';
import { CompanySocialNetworkService } from '../../../services/api-services/companySocialNetwork.service';
import { socialNetworkUrlValidator } from '../../../core/validator/social-network-url.validator';
import { MatError } from '@angular/material/form-field';
import { ToastService } from '../../../shared/toaster/toast.service';

@Component({
  selector: 'app-social-network-modal',
  standalone: true,
  imports: [CommonModal, ReactiveFormsModule, MatError],
  templateUrl: './social-network-modal.html',
  styleUrls: ['./social-network-modal.scss'],
})
export class SocialNetworkModal implements OnInit, OnChanges {
  private readonly socialNetworkService = inject(SocialNetworkService);
  private readonly companySocialNetworkService = inject(CompanySocialNetworkService);
  private readonly toastService = inject(ToastService);

  @Input() isOpen = false;
  @Input() companyId: string | null = null;
  @Input() socialToEdit: CompanySocialNetworkResponseDTO | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<CompanySocialNetworkResponseDTO>();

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

  get isEditing(): boolean {
    return this.socialToEdit !== null;
  }

  ngOnInit(): void {
    this.fetchSocialNetworks();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen) {
      this.resetForm();
    }
  }

  fetchSocialNetworks(): void {
    this.socialNetworkService.listAll().subscribe({
      next: data => {
        this.socialNetworks.set(data);
        this.applyUrlValidators();
      },
      error: err => console.error('Erro ao carregar redes sociais', err)
    });
  }

  onNetworkChange(socialNetworkId: string): void {
    this.name.set(socialNetworkId);
    this.submitError.set(null);
    this.applyUrlValidators();
  }

  closeModal(): void {
    this.close.emit();
  }

  confirmModal(): void {
    const selectedNetwork = this.findSelectedNetwork();

    if (!selectedNetwork) {
      this.submitError.set('Selecione uma rede social.');
      return;
    }

    this.urlControl.markAsTouched();

    if (this.urlControl.invalid) {
      return;
    }

    const companyId = this.companyId;

    if (!companyId) {
      this.submitError.set('Não foi possível identificar a instituição atual.');
      return;
    }

    if (this.isSubmitting()) {
      return;
    }

    const data: SocialNetworkRequestDTO = {
      socialNetworkId: selectedNetwork.id,
      url: this.urlControl.value.trim()
    };

    const request$: Observable<CompanySocialNetworkResponseDTO> = this.socialToEdit
      ? this.companySocialNetworkService.editSocialInCompany(companyId, this.socialToEdit.id, data)
      : this.companySocialNetworkService.addSocialToCompany(companyId, data);

    this.isSubmitting.set(true);
    this.submitError.set(null);

    request$.subscribe({
      next: social => {
        this.isSubmitting.set(false);
        this.toastService.success(
          this.isEditing ? 'Rede social atualizada.' : 'Rede social adicionada.'
        );
        this.saved.emit(social);
      },
      error: err => {
        console.error('Erro ao salvar rede social', err);
        this.submitError.set(
          err?.error?.message
          ?? 'Não foi possível salvar a rede social.'
        );
        this.isSubmitting.set(false);
      }
    });
  }

  private resetForm(): void {
    this.name.set(this.socialToEdit?.socialNetworkId ?? '');
    this.submitError.set(null);
    this.urlControl.reset(this.socialToEdit?.url ?? '');
    this.applyUrlValidators();
  }

  private findSelectedNetwork(): SocialNetworkResponseDTO | undefined {
    return this.socialNetworks().find(network => network.id === this.name());
  }

  private applyUrlValidators(): void {
    const selectedNetwork = this.findSelectedNetwork();

    this.urlControl.setValidators([
      Validators.required,
      Validators.maxLength(2048),
      ...(selectedNetwork ? [socialNetworkUrlValidator(selectedNetwork.name)] : [])
    ]);

    this.urlControl.updateValueAndValidity();
  }
}
