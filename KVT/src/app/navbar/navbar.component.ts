import { Component } from '@angular/core';
import { Router } from '@angular/router'

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {

  constructor(private router: Router) {}

  logout(): void {
    console.log('=== LOGOUT PROCESS ===');
    console.log('Token before removal:', localStorage.getItem('token'));
    console.log('Role before removal:', localStorage.getItem('uloga'));
    
    localStorage.removeItem('token');
    localStorage.removeItem('uloga');
    
    console.log('Token after removal:', localStorage.getItem('token'));
    console.log('Role after removal:', localStorage.getItem('uloga'));
    console.log('localStorage length after removal:', localStorage.length);
    console.log('All localStorage keys:', Object.keys(localStorage));
    console.log('=== LOGOUT COMPLETE ===');
    
    this.router.navigate(['/login']);
  }
}
