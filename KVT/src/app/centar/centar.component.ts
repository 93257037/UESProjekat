import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-centar',
  standalone: true,
  templateUrl: './centar.component.html',
  styleUrls: ['./centar.component.css'],
  imports: [CommonModule, ReactiveFormsModule]  // Import ReactiveFormsModule here
})
export class CentarComponent implements OnInit {
  centarId: string = '';  // Initialize as empty string
  centarDetails: any;  // To store the centar data
  errorMessage: string = '';  // Initialize errorMessage as an empty string
  uloga: string | null = '';  // Store the user role
  reservationForm: FormGroup;  // FormGroup for the reservation form
  reviewForm: FormGroup;  // FormGroup for the review form
  reservationSuccessMessage: string = '';  // To hold success messages for reservation
  reviewSuccessMessage: string = '';  // To hold success messages for review
  
  // File management properties
  centerFiles: any = { pdf: null, images: [] };
  selectedPdf: File | null = null;
  selectedImages: File[] = [];
  isUploading = false;

  constructor(private route: ActivatedRoute, private http: HttpClient, private fb: FormBuilder, private router: Router) {
    // Initialize the reservation form
    this.reservationForm = this.fb.group({
      datum: ['', Validators.required],
      pocetak: ['', Validators.required],
      kraj: ['', Validators.required]
    });

    // Initialize the review form
    this.reviewForm = this.fb.group({
      opremljenost: ['', Validators.required],
      osoblje: ['', Validators.required],
      higijena: ['', Validators.required],
      prostorija: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    // Retrieve the ID from the URL
    this.centarId = this.route.snapshot.paramMap.get('id')!;

    // Retrieve the token and user role from local storage
    const token = localStorage.getItem('token');
    this.uloga = localStorage.getItem('uloga');  // Adjust according to how you store the role

    if (token) {
      // Set up the headers with the Authorization token
      const headers = new HttpHeaders().set('authorization', token);

      // Make the HTTP GET request to the backend
      this.http.get(`http://localhost:8080/api/centri/${this.centarId}`, { headers })
        .subscribe(
          (data) => {
            this.centarDetails = data;  // Store the data
            this.loadCenterFiles(); // Load center files
          },
          (error) => {
            this.errorMessage = "Error fetching centar details or unauthorized access.";
            console.error('Error:', error); // Handle the error
          }
        );
    } else {
      this.errorMessage = "Authorization token not found. Please log in.";
    }
  }

  // Method for the edit button
  onEditClick(): void {
    // Navigate to the edit page using the router
    this.router.navigate([`/edit-centar/${this.centarId}`]);
  }

  // Submit reservation form
  onSubmitReservation() {
    const token = localStorage.getItem('token');
    const korisnikId = 123;  // Replace with actual logged-in user ID if available

    if (token) {
      const headers = new HttpHeaders().set('authorization', token);

      const pocetakTime = this.addHours(this.reservationForm.value.pocetak, 2); // Add 2 hours
      const krajTime = this.addHours(this.reservationForm.value.kraj, 2);       // Add 2 hours

      const formData = {
        id: null,
        datum: this.reservationForm.value.datum,  // Date in YYYY-MM-DD format
        pocetak: this.convertToSqlTime(pocetakTime),  // Time converted to HH:mm:ss format
        kraj: this.convertToSqlTime(krajTime),        // Time converted to HH:mm:ss format
        centar: this.centarId,
        korisnik: korisnikId,
        active: true
      };

      this.http.post('http://localhost:8080/api/centri/rezervisi', formData, { headers })
        .subscribe({
          next: () => {
            this.reservationSuccessMessage = 'Reservation successful!';
            this.reservationForm.reset();
          },
          error: (err) => {
            this.errorMessage = `Failed to make reservation: ${err.message}`;
          }
        });
    }
  }

  // Submit review form
  onSubmitReview() {
    const token = localStorage.getItem('token');
    if (token) {
      const headers = new HttpHeaders().set('authorization', token);
      const reviewData = {
        opremljenost: this.reviewForm.value.opremljenost,
        osoblje: this.reviewForm.value.osoblje,
        higijena: this.reviewForm.value.higijena,
        prostorija: this.reviewForm.value.prostorija,
        centar: this.centarId  // The current center ID
      };

      // POST request to submit the review
      this.http.post('http://localhost:8080/api/centri/novaocena', reviewData, { headers })
        .subscribe({
          next: () => {
            this.reviewSuccessMessage = 'Review submitted successfully!';
            this.reviewForm.reset();
          },
          error: (err) => {
            this.errorMessage = `Failed to submit review: ${err.message}`;
          }
        });
    }
  }

  // Helper to add hours to a time string
  addHours(timeString: string, hoursToAdd: number): string {
    const time = new Date();
    const [hours, minutes] = timeString.split(':');
    time.setHours(parseInt(hours, 10) + hoursToAdd, parseInt(minutes, 10), 0, 0);  // Add hours

    // Return the new time as HH:mm format
    return time.toTimeString().split(':').slice(0, 2).join(':');
  }

  // Helper to convert time string to java.sql.Time compatible format
  convertToSqlTime(timeString: string): string {
    const time = new Date();
    const [hours, minutes] = timeString.split(':');
    time.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);  // Set hours, minutes, and seconds

    return time.toISOString().split('T')[1].split('.')[0];  // Return in HH:mm:ss format
  }

  // File management methods
  loadCenterFiles() {
    const token = localStorage.getItem('token');
    if (!token) return;

    const headers = new HttpHeaders({
      'Authorization': token
    });

    this.http.get(`http://localhost:8080/api/centri/files/${this.centarId}`, { headers })
      .subscribe({
        next: (files) => {
          this.centerFiles = files;
          console.log('Center files:', this.centerFiles);
        },
        error: (err) => {
          console.error('Error loading files:', err);
        }
      });
  }

  onPdfSelected(event: any) {
    const file = event.target.files[0];
    this.selectedPdf = file;
  }

  onImagesSelected(event: any) {
    const files = event.target.files;
    this.selectedImages = Array.from(files);
  }

  uploadPdf() {
    if (!this.selectedPdf) return;

    this.isUploading = true;
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', this.selectedPdf);

    const headers = new HttpHeaders({
      'Authorization': token || ''
    });

    this.http.post(`http://localhost:8080/api/centri/upload/pdf/${this.centarId}`, formData, { headers })
      .subscribe({
        next: (response) => {
          console.log('PDF uploaded:', response);
          this.selectedPdf = null;
          this.loadCenterFiles(); // Reload files
          this.isUploading = false;
        },
        error: (err) => {
          console.error('Error uploading PDF:', err);
          this.isUploading = false;
        }
      });
  }

  uploadImages() {
    if (this.selectedImages.length === 0) return;

    this.isUploading = true;
    const token = localStorage.getItem('token');

    // Upload images one by one
    let uploadCount = 0;
    this.selectedImages.forEach((image, index) => {
      const formData = new FormData();
      formData.append('file', image);

      const headers = new HttpHeaders({
        'Authorization': token || ''
      });

      this.http.post(`http://localhost:8080/api/centri/upload/image/${this.centarId}`, formData, { headers })
        .subscribe({
          next: (response) => {
            console.log(`Image ${index + 1} uploaded:`, response);
            uploadCount++;
            if (uploadCount === this.selectedImages.length) {
              this.selectedImages = [];
              this.loadCenterFiles(); // Reload files
              this.isUploading = false;
            }
          },
          error: (err) => {
            console.error(`Error uploading image ${index + 1}:`, err);
            uploadCount++;
            if (uploadCount === this.selectedImages.length) {
              this.isUploading = false;
            }
          }
        });
    });
  }

  downloadPdf() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': token || ''
    });

    this.http.get(`http://localhost:8080/api/centri/download/pdf/${this.centarId}`, { 
      headers, 
      responseType: 'blob' 
    }).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `centar_${this.centarId}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading PDF:', err);
      }
    });
  }

  viewImage(imageUrl: string) {
    window.open(imageUrl, '_blank');
  }
}
