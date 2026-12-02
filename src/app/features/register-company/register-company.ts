
import { Component, signal } from '@angular/core';

@Component({
    selector: 'app-register-company',
    standalone: true,
    imports: [],
    templateUrl: './register-company.html',
    styleUrl: './register-company.scss'
})
export class RegisterCompanyComponent {

    readonly currentStep = signal(1);

    nextStep(): void {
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
