import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from "@angular/core";
import { CourseClassService } from "../../../services/api-services/courseClass.service";
import { StudentDTO } from "../../../models/courseClass.model";
import { MatIcon, MatIconModule } from "@angular/material/icon";
import { CommonModal } from "../../../shared/common-modal/common-modal";
import { ToastService } from "../../../shared/toaster/toast.service";
import { AddStudentsModal } from "./add-students-modal/add-students-modal";
import { DateFormatter } from "../../../shared/common-functions/shared.functions";

@Component({
    selector: 'app-class-students',
    standalone: true,
    imports: [MatIcon, MatIconModule, CommonModal, AddStudentsModal],
    templateUrl: './class-students.html',
    styleUrl: './class-students.scss'
})

export class ClassStudents implements OnInit {
    @Input({ required: true }) classId!: string;
    @Input() companyId = '';
    @Input() canManage = false;
    // Vagas restantes calculadas pela página da turma, que conhece todas as matrículas
    @Input() availableSeats: number | null = null;
    @Output() changed = new EventEmitter<void>();

    private courseService = inject(CourseClassService);
    private toast = inject(ToastService);
    readonly DateFormatter = DateFormatter;

    students = signal<StudentDTO[]>([]);
    loading = signal(false);
    error = signal<string | null>(null);
    isAddModalOpen = signal(false);
    studentToView = signal<StudentDTO | null>(null);
    studentToRemove = signal<StudentDTO | null>(null);
    removing = signal(false);

    ngOnInit(): void {
        this.fetchStudents();
    }

    fetchStudents(): void {
        this.loading.set(true);
        this.error.set(null);

        this.courseService.getStudentsByCourseId(this.classId).subscribe({
            next: (students) => {
                this.students.set(students);
                this.loading.set(false);
            },
            error: (error) => {
                console.error('Erro ao buscar alunos:', error);
                this.error.set('Não foi possível carregar os alunos da turma.');
                this.loading.set(false);
            }
        });
    }

    enrolledIds(): string[] {
        return this.students().map(student => student.id);
    }

    onStudentsAdded(): void {
        this.isAddModalOpen.set(false);
        this.fetchStudents();
        this.changed.emit();
    }

    confirmRemove(): void {
        const student = this.studentToRemove();

        if (!student || this.removing()) {
            return;
        }

        this.removing.set(true);

        this.courseService.removeStudent(this.classId, student.id).subscribe({
            next: () => {
                this.removing.set(false);
                this.studentToRemove.set(null);
                this.toast.success(`${student.name} foi removido(a) da turma.`);
                this.fetchStudents();
                this.changed.emit();
            },
            error: (err) => {
                console.error('Erro ao remover aluno:', err);
                this.removing.set(false);
                this.studentToRemove.set(null);
                this.toast.error(err?.error?.message ?? 'Não foi possível remover o aluno. Tente novamente.');
            }
        });
    }
}
