import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,  // Import ReactiveFormsModule for forms
    HttpClientModule,     // Import HttpClientModule for HTTP requests
    CommonModule          // Import CommonModule for common directives
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string | null = null;

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.http.post('http://localhost:8080/api/korisnici/prijava', this.loginForm.value)
        .subscribe({
          next: (response: any) => {
            console.log('=== LOGIN SUCCESSFUL ===');
            console.log('Token received (length):', response.token ? response.token.length : 'null');
            console.log('Role received:', response.uloga);
            
            localStorage.setItem('token', response.token);
            localStorage.setItem('uloga', response.uloga);
            
            console.log('Token stored:', localStorage.getItem('token') ? 'Yes' : 'No');
            console.log('Role stored:', localStorage.getItem('uloga'));
            console.log('=== LOGIN COMPLETE ===');
            
            alert('Login successful!');
            this.router.navigate(['/home']);
          },
          error: (err) => {
            console.error('Login failed:', err);
            this.errorMessage = err.error.error || 'Login failed';
          }
        });
    }
  }
}
