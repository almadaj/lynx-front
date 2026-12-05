import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CompanyDataForm } from '../register-company';

@Component({
    selector: 'app-company-data',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatCheckboxModule
    ],
    templateUrl: './company-data.html',
    styleUrl: './company-data.scss'
})
export class CompanyDataComponent {
    readonly form = input.required<CompanyDataForm>();

}