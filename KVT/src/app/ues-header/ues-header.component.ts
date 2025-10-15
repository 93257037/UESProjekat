import { Component } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface CentarSearchResult {
  id: number;
  ime: string;
  ophis: string;
  grad: string;
  adresa: string;
  rating: number;
  datumKreacije: string;
  hasPdf?: boolean;
}

@Component({
  selector: 'app-ues-header',
  templateUrl: './ues-header.component.html',
  styleUrls: ['./ues-header.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class UesHeaderComponent {
  nameQuery = '';
  descriptionQuery = '';
  pdfQuery = '';
  searchResults: CentarSearchResult[] = [];
  isSearching = false;
  hasSearched = false;
  errorMessage = '';
  activeTab = 'name'; // Track active tab

  constructor(private http: HttpClient, private router: Router) {}

  setActiveTab(tab: string) {
    this.activeTab = tab;
    this.errorMessage = '';
  }

  searchByName() {
    if (!this.nameQuery.trim()) {
      this.errorMessage = 'Molimo unesite naziv za pretragu';
      return;
    }
    this.performSearch('name', this.nameQuery);
  }

  searchByDescription() {
    if (!this.descriptionQuery.trim()) {
      this.errorMessage = 'Molimo unesite opis za pretragu';
      return;
    }
    this.performSearch('description', this.descriptionQuery);
  }

  searchByPdf() {
    if (!this.pdfQuery.trim()) {
      this.errorMessage = 'Molimo unesite sadržaj za pretragu';
      return;
    }
    this.performSearch('pdf', this.pdfQuery);
  }

  private performSearch(searchType: string, query: string) {
    this.isSearching = true;
    this.errorMessage = '';
    this.hasSearched = true;

    const token = localStorage.getItem('token');
    if (!token) {
      this.errorMessage = 'Morate biti prijavljeni za pretragu';
      this.isSearching = false;
      return;
    }

    const headers = new HttpHeaders({
      'Authorization': token
    });

    const searchUrl = `http://localhost:8080/api/centri/search/${searchType}?query=${encodeURIComponent(query)}`;

    this.http.get<CentarSearchResult[]>(searchUrl, { headers })
      .subscribe({
        next: (results) => {
          this.searchResults = results;
          this.isSearching = false;
        },
        error: (err) => {
          this.errorMessage = `Greška pri pretrazi: ${err.message}`;
          this.searchResults = [];
          this.isSearching = false;
        }
      });
  }

  viewCenter(centerId: number) {
    this.router.navigate(['/centri', centerId]);
  }

  downloadPdf(centerId: number) {
    const token = localStorage.getItem('token');
    if (!token) {
      this.errorMessage = 'Morate biti prijavljeni za preuzimanje';
      return;
    }

    const headers = new HttpHeaders({
      'Authorization': token
    });

    this.http.get(`http://localhost:8080/api/centri/download/pdf/${centerId}`, { 
      headers, 
      responseType: 'blob' 
    }).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `centar_${centerId}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        this.errorMessage = `Greška pri preuzimanju PDF-a: ${err.message}`;
      }
    });
  }

  clearResults() {
    this.searchResults = [];
    this.hasSearched = false;
    this.errorMessage = '';
    this.nameQuery = '';
    this.descriptionQuery = '';
    this.pdfQuery = '';
  }
}
