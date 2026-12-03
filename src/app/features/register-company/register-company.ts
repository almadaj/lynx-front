import { Component, inject, OnInit, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { CompanyDataComponent } from './company-data/company-data';
import { CompanySocialComponent } from './company-social/company-social';
import { SocialNetworkService } from '../../services/api-services/socialNetwork.service';
import { SocialNetworkResponseDTO } from '../../models/socialNetwork';

export type CompanyDataForm = FormGroup<{
    publicName: FormControl<string>;
    companyName: FormControl<string>;
    email: FormControl<string>;
    phone: FormControl<string>;
    cnpj: FormControl<string>;
    address: FormControl<string>;
    hasOnlineClass: FormControl<boolean>;
}>;

export type CompanySocialNetworkForm = FormGroup<{
    socialNetworkId: FormControl<string>;
    url: FormControl<string>;
}>;

@Component({
    selector: 'app-register-company',
    standalone: true,
    imports: [
        CompanyDataComponent,
        CompanySocialComponent
    ],
    templateUrl: './register-company.html',
    styleUrl: './register-company.scss'
})
export class RegisterCompanyComponent implements OnInit {
    readonly currentStep = signal(1);
    private readonly socialNetworkService = inject(SocialNetworkService);
    readonly availableSocialNetworks = signal<SocialNetworkResponseDTO[]>([]);

    ngOnInit(): void {
        this.loadSocialNetworks();
    }
    private loadSocialNetworks(): void {
        this.socialNetworkService.listAll().subscribe({
            next: networks => {
                this.availableSocialNetworks.set(networks);
            },
            error: error => {
                console.error('Erro ao carregar redes sociais', error);
            }
        });
    }

    readonly socialNetworks =
        new FormArray<CompanySocialNetworkForm>([]);

    readonly companyForm: CompanyDataForm = new FormGroup({
        publicName: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.maxLength(150)]
        }),
        companyName: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.maxLength(400)]
        }),
        email: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.email]
        }),
        phone: new FormControl('', {
            nonNullable: true,
            validators: [Validators.maxLength(30)]
        }),
        cnpj: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required]
        }),
        address: new FormControl('', {
            nonNullable: true
        }),
        hasOnlineClass: new FormControl(false, {
            nonNullable: true
        })
    });

    addSocialNetwork(network: SocialNetworkResponseDTO): void {
        const alreadyAdded = this.socialNetworks.controls.some(
            control =>
                control.controls.socialNetworkId.value === network.id
        );

        if (alreadyAdded) {
            return;
        }

        this.socialNetworks.push(
            new FormGroup({
                socialNetworkId: new FormControl(network.id, {
                    nonNullable: true,
                    validators: [Validators.required]
                }),
                url: new FormControl('', {
                    nonNullable: true,
                    validators: [
                        Validators.required,
                        Validators.maxLength(2048)
                    ]
                })
            })
        );
    }

    removeSocialNetwork(index: number): void {
        this.socialNetworks.removeAt(index);
    }

    nextStep(): void {
        if (this.currentStep() === 1) {
            if (this.companyForm.invalid) {
                this.companyForm.markAllAsTouched();
                return;
            }
        }

        if (this.currentStep() < 2) {
            this.currentStep.update(step => step + 1);
        }
    }

    previousStep(): void {
        if (this.currentStep() > 1) {
            this.currentStep.update(step => step - 1);
        }
    }
}