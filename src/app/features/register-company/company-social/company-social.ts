
import { Component, input, output } from '@angular/core';
import {
    FormArray,
    FormControl,
    ReactiveFormsModule
} from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import {
    CompanySocialNetworkForm,
} from '../../register-company/register-company';
import { SocialNetworkResponseDTO } from '../../../models/socialNetwork';

@Component({
    selector: 'app-company-social',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule
    ],
    templateUrl: './company-social.html',
    styleUrl: './company-social.scss'
})
export class CompanySocialComponent {
    readonly availableNetworks = input.required<SocialNetworkResponseDTO[]>();
    readonly socialNetworks = input.required<FormArray<CompanySocialNetworkForm>>();
    readonly addNetwork = output<SocialNetworkResponseDTO>();
    readonly removeNetwork = output<number>();
    readonly selectedNetwork = new FormControl<string>('');

    isNetworkAdded(networkId: string): boolean {
        return this.socialNetworks().controls.some(
            control =>
                control.controls.socialNetworkId.value === networkId
        );
    }

    addSelectedNetwork(): void {
        const networkId = this.selectedNetwork.value;

        if (!networkId) {
            return;
        }

        const network = this.availableNetworks().find(
            item => item.id === networkId
        );

        if (!network) {
            return;
        }

        const alreadyAdded = this.socialNetworks().controls.some(
            control =>
                control.controls.socialNetworkId.value === network.id
        );

        if (alreadyAdded) {
            return;
        }

        this.addNetwork.emit(network);
        this.selectedNetwork.setValue('');
    }

    removeSelectedNetwork(index: number): void {
        this.removeNetwork.emit(index);
    }

    getNetworkName(networkId: string): string {
        return this.availableNetworks().find(
            network => network.id === networkId
        )?.name ?? 'Rede social';
    }
}
