import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlumnoService } from '../../services/alumno.service';
import { Alumno } from '../../models/alumno.model';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './home.component.html',
    styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
    alumnos: Alumno[] = [];
    alumnoActual: Partial<Alumno> = { nombre: '', matricula: '', correo: '' };
    editando = false;
    notificacion: { mensaje: string, tipo: 'exito' | 'error' } | null = null;
    cargando = false;

    constructor(private alumnoService: AlumnoService, private cdr: ChangeDetectorRef) { }

    ngOnInit() {
        this.cargarAlumnos();
    }

    cargarAlumnos() {
        this.cargando = true;
        this.cdr.detectChanges();

        this.alumnoService.getAlumnos().subscribe({
            next: (datos) => {
                this.alumnos = datos;
                this.cargando = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.mostrarNotificacion('Error de conexión con el servidor (500)', 'error');
                this.cargando = false;
                this.cdr.detectChanges();
            }
        });
    }

    guardarAlumno() {
        if (!this.alumnoActual.nombre || !this.alumnoActual.matricula || !this.alumnoActual.correo) {
            this.mostrarNotificacion('Por favor completa todos los campos', 'error');
            return;
        }

        if (this.editando && this.alumnoActual.id) {
            this.alumnoService.updateAlumno(this.alumnoActual.id, this.alumnoActual).subscribe({
                next: (actualizado) => {
                    const index = this.alumnos.findIndex(a => a.id === actualizado.id);
                    if (index !== -1) {
                        this.alumnos[index] = actualizado;
                    }
                    this.mostrarNotificacion('Alumno actualizado con éxito', 'exito');
                    this.limpiarFormulario();
                },
                error: (err) => {
                    this.manejarErrorHttp(err);
                }
            });
        } else {
            this.alumnoService.createAlumno(this.alumnoActual as Omit<Alumno, 'id'>).subscribe({
                next: (creado) => {
                    this.alumnos.push(creado);
                    this.mostrarNotificacion('Alumno agregado con éxito', 'exito');
                    this.limpiarFormulario();
                },
                error: (err) => {
                    this.manejarErrorHttp(err);
                }
            });
        }
    }

    editarAlumno(alumno: Alumno) {
        this.alumnoActual = { ...alumno };
        this.editando = true;
        this.cdr.detectChanges();
    }

    eliminarAlumno(id: number) {
        if (confirm('¿Estás seguro de eliminar este alumno?')) {
            this.alumnoService.deleteAlumno(id).subscribe({
                next: () => {
                    this.alumnos = this.alumnos.filter(a => a.id !== id);
                    this.mostrarNotificacion('Alumno eliminado correctamente', 'exito');
                },
                error: (err) => {
                    this.manejarErrorHttp(err);
                }
            });
        }
    }

    buscarAlumno(idStr: string) {
        if (!idStr) {
            this.cargarAlumnos();
            return;
        }
        const id = parseInt(idStr, 10);
        if (isNaN(id)) return;

        this.alumnoService.getAlumno(id).subscribe({
            next: (alumno) => {
                this.alumnos = [alumno];
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.manejarErrorHttp(err);
            }
        });
    }

    limpiarFormulario() {
        this.alumnoActual = { nombre: '', matricula: '', correo: '' };
        this.editando = false;
        this.cdr.detectChanges();
    }

    mostrarNotificacion(mensaje: string, tipo: 'exito' | 'error') {
        this.notificacion = { mensaje, tipo };
        this.cdr.detectChanges();
        setTimeout(() => {
            this.notificacion = null;
            this.cdr.detectChanges();
        }, 4000);
    }

    manejarErrorHttp(err: any) {
        if (err.status === 404) {
            this.mostrarNotificacion('Alumno no encontrado', 'error');
        } else if (err.status === 500 || err.status === 0) {
            this.mostrarNotificacion('Error interno del servidor o de red', 'error');
        } else {
            this.mostrarNotificacion('Ocurrió un error inesperado', 'error');
        }
    }
}
