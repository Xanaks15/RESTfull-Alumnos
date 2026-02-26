import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Alumno } from '../models/alumno.model';

@Injectable({
    providedIn: 'root'
})
export class AlumnoService {
    private apiUrl = 'http://localhost:3000/alumnos';

    constructor(private http: HttpClient) { }

    getAlumnos(): Observable<Alumno[]> {
        return this.http.get<Alumno[]>(this.apiUrl);
    }

    getAlumno(id: number): Observable<Alumno> {
        return this.http.get<Alumno>(`${this.apiUrl}/${id}`);
    }

    createAlumno(alumno: Omit<Alumno, 'id'>): Observable<Alumno> {
        return this.http.post<Alumno>(this.apiUrl, alumno);
    }

    updateAlumno(id: number, alumno: Partial<Alumno>): Observable<Alumno> {
        return this.http.put<Alumno>(`${this.apiUrl}/${id}`, alumno);
    }

    deleteAlumno(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
}
