import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms'; // Validators for validation
import { HttpClient, HttpHeaders, HttpClientModule } from '@angular/common/http';// HTTP Client for requests
import { CommonModule } from '@angular/common'; // Angular's CommonModule
import { ReactiveFormsModule } from '@angular/forms'; // For reactive forms

@Component({
  selector: 'app-novi-centar',
  templateUrl: './novi-centar.component.html',
  styleUrls: ['./novi-centar.component.css'],
  standalone: true, // Standalone component
  imports: [CommonModule, HttpClientModule, ReactiveFormsModule] // Import the necessary modules
})
export class NoviCentarComponent {
  centarForm: FormGroup; // FormGroup to hold the form's data
  submitted = false; // Track whether the form has been submitted
  successMessage = ''; // Hold success messages
  errorMessage = ''; // Hold error messages

  constructor(private fb: FormBuilder, private http: HttpClient) {
    // Initialize the form group and define form controls with validators
    this.centarForm = this.fb.group({
      ime: ['', Validators.required],
      ophis: ['', Validators.required],
      adresa: ['', Validators.required],
      grad: ['', Validators.required],
      discipline: ['', Validators.required] // Handling discipline as a simple string for now
    });
  }

  // Access form controls for validation purposes in the template
  get ime() { return this.centarForm.get('ime'); }
  get ophis() { return this.centarForm.get('ophis'); }
  get adresa() { return this.centarForm.get('adresa'); }
  get grad() { return this.centarForm.get('grad'); }
  get discipline() { return this.centarForm.get('discipline'); }

  // Handle form submission
  onSubmit() {
    this.submitted = true;

    // If the form is invalid, return and do not proceed with submission
    if (this.centarForm.invalid) {
      return;
    }

    // Prepare the data object to match the required format
    const formData = {
      id: null, // Assume backend will generate this
      ime: this.centarForm.value.ime,
      ophis: this.centarForm.value.ophis,
      adresa: this.centarForm.value.adresa,
      grad: this.centarForm.value.grad,
      datumKreacije: null, // Unused in the form
      rating: null, // Unused in the form
      radnoVremeDTOList: [], // Unused in the form
      discipline: this.centarForm.value.discipline.split(',').map((d: string) => d.trim()).filter((d: string) => d.length > 0) // Convert to an array and filter empty strings
    };

    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': token || '',
      'Content-Type': 'application/json'
    });

    // Make the POST request to submit form data
    this.http.post('http://localhost:8080/api/centri/novicentar', formData, { headers })
      .subscribe({
        next: () => {
          this.successMessage = 'Centar successfully created!'; // Show success message
          this.errorMessage = ''; // Clear any error message
          this.centarForm.reset(); // Reset the form after success
          this.submitted = false; // Reset the submission status
        },
        error: (err) => {
          this.errorMessage = `Failed to create centar: ${err.message}`; // Show error message
          this.successMessage = ''; // Clear any success message
        }
      });
  }
}
