import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl } from '@angular/forms';
import { Router } from '@angular/router';

export interface CentarDTO {
  id: number;
  ime: string;
  ophis: string;
  datumKreacije: Date;
  adresa: string;
  grad: string;
  rating: number;
}

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  imports: [CommonModule, ReactiveFormsModule]  // Import ReactiveFormsModule
})
export class HomeComponent implements OnInit {
  centri: CentarDTO[] = [];
  errorMessage: string = '';
  searchForm: FormGroup;  // The form group that will handle user input

  private apiUrl = 'http://localhost:8080/api/centri/pretraga';  // Replace with your API endpoint

  constructor(private http: HttpClient, private fb: FormBuilder, private router: Router) {
    // Initialize the form with the structure needed for all search fields
    this.searchForm = this.fb.group({
      grad: [''],
      ocenamin: [''],
      ocenamax: [''],
      discipline: this.fb.array([]),  // FormArray for disciplines
      ponedeljak: this.fb.array([]),  // FormArray for Monday's working hours
      utorak: this.fb.array([]),      // FormArray for Tuesday's working hours
      sreda: this.fb.array([]),       // FormArray for Wednesday's working hours
      cetvrtak: this.fb.array([]),    // FormArray for Thursday's working hours
      petak: this.fb.array([]),       // FormArray for Friday's working hours
      subota: this.fb.array([]),      // FormArray for Saturday's working hours
      nedelja: this.fb.array([]),     // FormArray for Sunday's working hours
    });
  }

  ngOnInit(): void {
    const token = this.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    // Perform an initial search with all blank/default parameters
    this.onSubmit();  
  }

  getToken(): string | null {
    return localStorage.getItem('token');  // Retrieve the token from localStorage
  }

  getWorkingHours(day: string): FormArray {
    return this.searchForm.get(day) as FormArray;
  }

  getDisciplines(): FormArray {
    return this.searchForm.get('discipline') as FormArray;
  }

  addWorkingHour(day: string): void {
    this.getWorkingHours(day).push(new FormControl(''));  // Add empty control for working hours
  }

  removeWorkingHour(day: string, index: number): void {
    this.getWorkingHours(day).removeAt(index);  // Remove specific working hour
  }

  addDiscipline(): void {
    this.getDisciplines().push(new FormControl(''));  // Add new discipline
  }

  removeDiscipline(index: number): void {
    this.getDisciplines().removeAt(index);  // Remove discipline at a specific index
  }

  onVidi(centar: any) {
    // Handle the "Vidi" button click, e.g., navigate to a details page or open a modal
    console.log('Vidi button clicked for:', centar);
    // You can add your logic here, e.g., navigate to a different route:
    // this.router.navigate(['/details', centar.id]);
    this.router.navigate([`/centri/${centar.id}`]);
  }

  // Submit the search
  onSubmit(): void {
    const token = this.getToken();
    if (!token) return;

    // Get the form values
    const formValues = this.searchForm.value;

    // Extract the working hours as arrays
    const ponedeljak = formValues.ponedeljak.filter((v: string) => v !== '');  // Filter out empty strings
    const utorak = formValues.utorak.filter((v: string) => v !== '');
    const sreda = formValues.sreda.filter((v: string) => v !== '');
    const cetvrtak = formValues.cetvrtak.filter((v: string) => v !== '');
    const petak = formValues.petak.filter((v: string) => v !== '');
    const subota = formValues.subota.filter((v: string) => v !== '');
    const nedelja = formValues.nedelja.filter((v: string) => v !== '');
    const discipline = formValues.discipline.filter((d: string) => d !== '');  // Extract disciplines

    this.fetchCentri(
      formValues.grad,
      ponedeljak,
      utorak,
      sreda,
      cetvrtak,
      petak,
      subota,
      nedelja,
      formValues.ocenamin,
      formValues.ocenamax,
      discipline,
      token
    ).subscribe({
      next: (data: CentarDTO[]) => {
        this.centri = data;
        console.log(this.centri);
      },
      error: (error) => {
        this.errorMessage = 'An error occurred while fetching data.';
        console.error(error);
      }
    });
  }

  fetchCentri(
    grad: string,
    ponedeljak: string[],
    utorak: string[],
    sreda: string[],
    cetvrtak: string[],
    petak: string[],
    subota: string[],
    nedelja: string[],
    ocenamin: string,
    ocenamax: string,
    discipline: string[],
    token: string
  ): Observable<CentarDTO[]> {
    let params = new HttpParams();

    // Append city, rating range, and other parameters
    params = params.set('grad', grad || '');
    params = params.set('ocenamin', ocenamin || '');
    params = params.set('ocenamax', ocenamax || '');

    // Append multiple disciplines
    discipline.forEach(d => {
      params = params.append('disciplina', d);
    });

    // Append each working hour for ponedeljak
    ponedeljak.forEach(hour => {
      params = params.append('ponedeljak', hour);  // Each entry will be a separate ?ponedeljak=value
    });

    // Append each working hour for utorak
    utorak.forEach(hour => {
      params = params.append('utorak', hour);
    });

    // Append each working hour for sreda
    sreda.forEach(hour => {
      params = params.append('sreda', hour);
    });

    // Append each working hour for cetvrtak
    cetvrtak.forEach(hour => {
      params = params.append('cetvrtak', hour);
    });

    // Append each working hour for petak
    petak.forEach(hour => {
      params = params.append('petak', hour);
    });

    // Append each working hour for subota
    subota.forEach(hour => {
      params = params.append('subota', hour);
    });

    // Append each working hour for nedelja
    nedelja.forEach(hour => {
      params = params.append('nedelja', hour);
    });

    // Set the authorization token in the headers
    const headers = new HttpHeaders({
      Authorization: `${token}`  // Add the token to the Authorization header
    });

    // Send the request with headers and params
    return this.http.get<CentarDTO[]>(this.apiUrl, { headers, params });
  }
}
