import { Component, computed, DestroyRef, effect, EventEmitter, input, Input, Output, signal, untracked } from "@angular/core";
import { CommonModal } from "../../../shared/common-modal/common-modal";
import { UserCompanyResponse, UserResponseDTO } from "../../../models/user.model";
import { inject } from '@angular/core';
import { BidiModule } from "@angular/cdk/bidi";
import { CompanyService } from "../../../services/api-services/company.service";
import { Role } from "../../../shared/enum/role.enum";
import { CourseClassScheduleDTO, NewCourseClassDTO } from "../../../models/courseClass.model";
import { catchError, EMPTY } from "rxjs";
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Language, LanguageLevel } from "../../../models/language.model";
import { CourseClassService } from "../../../services/api-services/courseClass.service";
import { ToastService } from "../../../shared/toaster/toast.service";
import { ScheduleEditor } from "../../../shared/schedule-editor/schedule-editor";
import { ScheduleFormatter } from "../../../shared/common-functions/shared.functions";

@Component({
    selector: 'app-new-class-modal',
    imports: [CommonModal, BidiModule, ScheduleEditor],
    templateUrl: './new-class-modal.html',
    styleUrls: ['./new-class-modal.scss'],
})
export class NewClassModal {
    private readonly destroyRef = inject(DestroyRef);
    isOpenSignal = signal<boolean>(false)
    @Input() isOpen = false;
    @Output() close = new EventEmitter<void>();
    @Output() created = new EventEmitter<void>();
    newClass = signal<NewCourseClassDTO | null>(null);
    company = signal<UserCompanyResponse | null>(null);
    teacher = signal<UserResponseDTO[]>([]);
    selectedTeacher = signal<UserResponseDTO | null>(null);
    language = Object.values(Language)
    level = Object.values(LanguageLevel)
    isConfirm = signal<boolean>(false)
    errorMessage = signal('');
    autorizedCompanies = input<UserCompanyResponse[]>([]);
    schedules = signal<CourseClassScheduleDTO[]>([]);
    readonly ScheduleFormatter = ScheduleFormatter;

    foundUser = signal<UserResponseDTO | null>(null);
    step = signal<'form-one' | 'form-two' | 'confirm'>('form-one');

    private readonly companyService = inject(CompanyService);
    private readonly courseClassService = inject(CourseClassService);
    private readonly toast = inject(ToastService)

    readonly principalCompanies = computed(() =>
        this.autorizedCompanies().filter(
            company =>
                company.role === Role.PRINCIPAL ||
                company.role === Role.ADMIN
        )
    );

    readonly selectedCompany = computed(() => this.company());

    constructor() {
        effect(() => {
            const companies = this.principalCompanies();
            const selectedCompany = companies[0] ?? null;

            untracked(() => {
                this.company.set(selectedCompany);

                if (selectedCompany) {
                    this.updateClassField('companyId', selectedCompany.companyId);
                    this.loadTeachers(selectedCompany.companyId);
                } else {
                    this.teacher.set([]);
                    this.updateClassField('companyId', '');
                }
            });
        });
    }

    private updateClassField<K extends keyof NewCourseClassDTO>(
        field: K,
        value: NewCourseClassDTO[K]
    ): void {
        this.newClass.update(current => ({
            ...(current ?? {} as NewCourseClassDTO),
            [field]: value
        }));
    }

    private loadTeachers(companyId: string): void {
        this.teacher.set([]);
        this.errorMessage.set('');

        this.companyService.getAllTeachersByCompany(companyId)
            .pipe(
                takeUntilDestroyed(this.destroyRef),
                catchError(() => {
                    this.errorMessage.set(
                        'Não foi possível buscar os professores da instituição.'
                    );
                    return EMPTY
                })
            )
            .subscribe(teachers => {
                return this.teacher.set(teachers);
            });
    }

    closeModal(): void {
        this.newClass.set(null);
        this.schedules.set([]);
        this.errorMessage.set("");
        this.step.set('form-one')
        this.close.emit();
    }

    backStep(): void {
        switch (this.step()) {
            case 'form-one':
                this.closeModal()
                break

            case 'form-two':
                this.step.set('form-one')
                break

            case 'confirm':
                this.step.set('form-two')
                break
        }
    }

    nextStep(): void {
        switch (this.step()) {
            case 'form-one':
                if (!this.validateStepOne()) return;

                this.step.set('form-two');
                break;

            case 'form-two':
                if (!this.validateStepTwo()) return;

                this.step.set('confirm');
                break;

            case 'confirm':
                this.confirmAssociation();
                break;
        }
    }

    confirmAssociation(): void {
        const current = this.newClass();

        if (!current || !this.validateStepOne() || !this.validateStepTwo()) {
            return;
        }

        const payload: NewCourseClassDTO = {
            ...current,
            companyId: this.company()!.companyId,
            startDate: `${current.startDate}T00:00:00`,
            endDate: `${current.endDate}T00:00:00`,
            schedules: ScheduleFormatter.toPayload(this.schedules())
        };

        this.courseClassService.create(payload)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.toast.success('Turma criada com sucesso.');
                    this.created.emit();
                    this.closeModal();
                },
                error: err => {
                    console.error('Erro ao criar turma', err);
                    this.errorMessage.set(
                        err?.error?.message ?? 'Não foi possível criar a turma. Tente novamente.'
                    );
                }
            });
    }

    onMaxStudentsChange(event: Event): void {
        const input = event.target as HTMLInputElement
        const maxStudents = Number(input.value)

        this.newClass.update(current =>
            current
                ? { ...current, maxStudents }
                : current
        )
    }

    onCompanyChange(companyId: string): void {
        const selected = this.principalCompanies().find(
            company => company.companyId === companyId
        );

        this.company.set(selected ?? null);

        this.updateClassField('companyId', selected?.companyId ?? '');
        this.updateClassField('teacherId', '');

        this.selectedTeacher.set(null);

        if (selected) {
            this.loadTeachers(selected.companyId);
        } else {
            this.teacher.set([]);
        }
    }

    onTeacherChange(teacherId: string): void {
        this.updateClassField('teacherId', teacherId);

        const selected = this.teacher().find(
            item => item.id === teacherId
        );

        this.selectedTeacher.set(selected ?? null);
    }

    onLanguageChange(language: Language): void {
        this.updateClassField('language', language);
    }

    onLevelChange(level: LanguageLevel): void {
        this.updateClassField('level', level);
    }

    onNameChange(name: string): void {
        this.updateClassField('name', name);
    }

    onStartDateChange(startDate: string): void {
        this.updateClassField('startDate', startDate);
    }

    onEndDateChange(endDate: string): void {
        this.updateClassField('endDate', endDate);
    }

    private validateStepOne(): boolean {
        const current = this.newClass();

        if (!current?.name?.trim()) {
            this.errorMessage.set('Informe o nome da turma.');
            return false;
        }

        if (!this.company()) {
            this.errorMessage.set('Selecione uma instituição.');
            return false;
        }

        if (!current.teacherId) {
            this.errorMessage.set('Selecione um professor.');
            return false;
        }

        this.errorMessage.set('');
        return true;
    }

    private validateStepTwo(): boolean {
        const current = this.newClass();

        if (!current?.language) {
            this.errorMessage.set('Selecione o idioma da turma.');
            return false;
        }

        if (!current.level) {
            this.errorMessage.set('Selecione o nível da turma.');
            return false;
        }

        if (
            !Number.isInteger(current.maxStudents) ||
            current.maxStudents < 1
        ) {
            this.errorMessage.set('Informe um número válido de alunos.');
            return false;
        }

        if (!current.startDate) {
            this.errorMessage.set('Informe a data de início.');
            return false;
        }

        if (!current.endDate) {
            this.errorMessage.set('Informe a data de término.');
            return false;
        }

        if (current.endDate <= current.startDate) {
            this.errorMessage.set('A data de término deve ser posterior à data de início.');
            return false;
        }

        const scheduleError = ScheduleFormatter.validate(this.schedules());
        if (scheduleError) {
            this.errorMessage.set(scheduleError);
            return false;
        }

        this.errorMessage.set('');
        return true;
    }
}
