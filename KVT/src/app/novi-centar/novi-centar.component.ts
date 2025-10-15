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
  
  // File upload properties
  selectedImages: File[] = [];
  selectedPdf: File | null = null;
  isUploading = false;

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

  // Handle file selection
  onImagesSelected(event: any) {
    const files = event.target.files;
    this.selectedImages = Array.from(files);
  }

  onPdfSelected(event: any) {
    const file = event.target.files[0];
    this.selectedPdf = file;
  }

  // Handle form submission
  async onSubmit() {
    this.submitted = true;
    this.isUploading = true;

    // If the form is invalid, return and do not proceed with submission
    if (this.centarForm.invalid) {
      this.isUploading = false;
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      this.errorMessage = 'No authentication token found';
      this.isUploading = false;
      return;
    }
    
    const headers = new HttpHeaders({
      'Authorization': token,
      'Content-Type': 'application/json'
    });

    try {
      // First, create the center
      const formData = {
        id: null,
        ime: this.centarForm.value.ime,
        ophis: this.centarForm.value.ophis,
        adresa: this.centarForm.value.adresa,
        grad: this.centarForm.value.grad,
        datumKreacije: null,
        rating: null,
        radnoVremeDTOList: [],
        discipline: this.centarForm.value.discipline.split(',').map((d: string) => d.trim()).filter((d: string) => d.length > 0)
      };

      const createResponse: any = await this.http.post('http://localhost:8080/api/centri/novicentar', formData, { headers }).toPromise();
      
      // Get the created center ID from the response
      const centerId = createResponse?.id || createResponse?.centarId;
      
      if (!centerId) {
        throw new Error('Center ID not returned from server');
      }
      
      // Ensure centerId is a number
      const numericCenterId = Number(centerId);
      if (isNaN(numericCenterId)) {
        throw new Error('Invalid center ID returned from server');
      }
      
      // Upload files if selected
      if (this.selectedPdf) {
        await this.uploadPdf(numericCenterId, this.selectedPdf!, token);
      }

      if (this.selectedImages.length > 0) {
        for (const image of this.selectedImages) {
          await this.uploadImage(numericCenterId, image, token);
        }
      }

      this.successMessage = 'Centar successfully created with files!';
      this.errorMessage = '';
      this.centarForm.reset();
      this.selectedImages = [];
      this.selectedPdf = null;
      this.submitted = false;

    } catch (err: any) {
      this.errorMessage = `Failed to create centar: ${err.message}`;
      this.successMessage = '';
    } finally {
      this.isUploading = false;
    }
  }

  // Upload PDF file
  private async uploadPdf(centerId: number, file: File, token: string): Promise<void> {
    const formData = new FormData();
    formData.append('file', file);

    const headers = new HttpHeaders({
      'Authorization': token
    });

    try {
      await this.http.post(`http://localhost:8080/api/centri/upload/pdf/${centerId}`, formData, { 
        headers,
        responseType: 'text'
      }).toPromise();
      console.log('PDF uploaded successfully');
    } catch (error: any) {
      console.error('PDF upload error:', error);
      throw new Error(`PDF upload failed: ${error.message || error.error || 'Unknown error'}`);
    }
  }

  // Upload image file
  private async uploadImage(centerId: number, file: File, token: string): Promise<void> {
    const formData = new FormData();
    formData.append('file', file);

    const headers = new HttpHeaders({
      'Authorization': token
    });

    try {
      await this.http.post(`http://localhost:8080/api/centri/upload/image/${centerId}`, formData, { 
        headers,
        responseType: 'text'
      }).toPromise();
      console.log('Image uploaded successfully');
    } catch (error: any) {
      console.error('Image upload error:', error);
      throw new Error(`Image upload failed: ${error.message || error.error || 'Unknown error'}`);
    }
  }
}
