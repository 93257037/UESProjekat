import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';  // Ensure ReactiveFormsModule is imported
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-edit-centar',
  standalone: true,  // Standalone component
  templateUrl: './edit-centar.component.html',
  styleUrls: ['./edit-centar.component.css'],
  imports: [CommonModule, ReactiveFormsModule]  // Import ReactiveFormsModule here
})
export class EditCentarComponent implements OnInit {
  centarId: string = '';
  centarDetails: any;
  editForm: FormGroup;
  workHoursForm: FormGroup;  // Form for RadnoVremeDTO
  disciplinaForm: FormGroup;  // Form for discipline (comma-separated values)
  currentWorkHours: any[] = [];  // Store the current work hours here
  errorMessage: string = '';
  successMessage: string = '';

  daysOfWeek = ['Ponedeljak', 'Utorak', 'Sreda', 'Cetvrtak', 'Petak', 'Subota', 'Nedelja'];

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private fb: FormBuilder,
    private router: Router
  ) {
    // Initialize the edit form for the centar
    this.editForm = this.fb.group({
      ime: ['', Validators.required],
      ophis: ['', Validators.required],
      adresa: ['', Validators.required],
      grad: ['', Validators.required],
      obrisi: [true]
    });

    // Initialize the work hours form for RadnoVremeDTO
    this.workHoursForm = this.fb.group({
      danNedelje: ['', Validators.required],
      vremeOtvaranja: ['', Validators.required],
      vremeZatvaranja: ['', Validators.required]
    });

    // Initialize the discipline form (comma-separated values)
    this.disciplinaForm = this.fb.group({
      disciplina: ['', Validators.required]  // New field for comma-separated disciplines
    });
  }

  ngOnInit(): void {
    this.centarId = this.route.snapshot.paramMap.get('id')!;
    this.fetchCentarDetails();
    this.fetchWorkHours();  // Fetch current work hours
  }

  // Fetch details of the centar
  fetchCentarDetails() {
    const token = localStorage.getItem('token');
    if (token) {
      const headers = new HttpHeaders().set('authorization', token);
      
      this.http.get(`http://localhost:8080/api/centri/${this.centarId}`, { headers })
        .subscribe(
          (data) => {
            this.centarDetails = data;
            this.editForm.patchValue({
              ime: this.centarDetails.ime,
              ophis: this.centarDetails.ophis,
              adresa: this.centarDetails.adresa,
              grad: this.centarDetails.grad
            });
          },
          (error) => {
            this.errorMessage = "Error fetching centar details.";
            console.error(error);
          }
        );
    }
  }

  // Fetch current work hours
  fetchWorkHours() {
    const token = localStorage.getItem('token');
    if (token) {
      const headers = new HttpHeaders().set('authorization', token);
  
      this.http.get(`http://localhost:8080/api/centri/radnavremena?id=${this.centarId}`, { headers })
        .subscribe(
          (data: any) => {
            this.currentWorkHours = data as any[];  // Explicitly cast to an array
          },
          (error) => {
            this.errorMessage = "Error fetching work hours.";
            console.error(error);
          }
        );
    }
  }

  // Submit the form to update the center
  onSubmitEdit() {
    const token = localStorage.getItem('token');
    if (token) {
      const headers = new HttpHeaders().set('authorization', token);
      const formData = {
        id: this.centarId,
        ime: this.editForm.value.ime,
        ophis: this.editForm.value.ophis,
        adresa: this.editForm.value.adresa,
        grad: this.editForm.value.grad,
        obrisi: this.editForm.value.obrisi
      };

      this.http.post('http://localhost:8080/api/centri/izmenicentar', null, { 
        headers,
        params: formData
      }).subscribe(
        () => {
          this.successMessage = "Centar updated successfully!";
          this.router.navigate([`/centri/${this.centarId}`]);
        },
        (error) => {
          this.errorMessage = "Error updating centar.";
          console.error(error);
        }
      );
    }
  }

  // Submit the form for work hours (RadnoVremeDTO)
  onSubmitWorkHours() {
    const token = localStorage.getItem('token');
    if (token) {
      const headers = new HttpHeaders().set('authorization', token);
      const workHoursData = {
        centar: this.centarId,  // Automatically set the current center ID
        danNedelje: this.workHoursForm.value.danNedelje,
        vremeOtvaranja: this.convertToSqlTime(this.workHoursForm.value.vremeOtvaranja),
        vremeZatvaranja: this.convertToSqlTime(this.workHoursForm.value.vremeZatvaranja)
      };

      this.http.post('http://localhost:8080/api/centri/novoradnovreme', workHoursData, { headers })
        .subscribe({
          next: () => {
            this.successMessage = 'Work hours added successfully!';
            this.workHoursForm.reset();  // Reset the form after success
            this.fetchWorkHours();  // Reload the work hours
          },
          error: (err) => {
            this.errorMessage = `Failed to add work hours: ${err.message}`;
          }
        });
    }
  }

  // Submit the comma-separated disciplines
  onSubmitDisciplina() {
    const token = localStorage.getItem('token');
    if (token) {
      const headers = new HttpHeaders().set('authorization', token);
      const disciplinas = this.parseDisciplina(this.disciplinaForm.value.disciplina);  // Process into a list

      this.http.post(`http://localhost:8080/api/centri/izmenicentar`, null, { 
        headers,
        params: { 
          id : this.centarId,
          disciplina: disciplinas.join(',') }  // Send as a single comma-separated string
      }).subscribe(
        () => {
          this.successMessage = "Disciplines updated successfully!";
        },
        (error) => {
          this.errorMessage = "Error updating disciplines.";
          console.error(error);
        }
      );
    }
  }

  // Helper method to convert comma-separated disciplines to a list
  parseDisciplina(disciplinaString: string): string[] {
    return disciplinaString.split(',').map(item => item.trim());  // Split by comma and trim spaces
  }

  // Helper to convert time string to java.sql.Time compatible format
  convertToSqlTime(timeString: string): string {
    const time = new Date();
    const [hours, minutes] = timeString.split(':');
    let newHours = parseInt(hours, 10) + 2;  // Add 2 hours

    // Adjust for overflow beyond 24 hours
    if (newHours >= 24) {
      newHours -= 24;  // Wrap around to stay within valid time range
    }
    
    time.setHours(newHours, parseInt(minutes, 10), 0, 0);  // Set the adjusted hours and original minutes
  
    return time.toISOString().split('T')[1].split('.')[0];  // Return in HH:mm:ss format
  }
}
