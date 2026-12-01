import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthSessionService } from '../../core/services/auth-session';
import { MainPageContent, MainPageNavGroup } from './main-page.model';
import { MainPageService } from './main-page.service';
import { Home } from '../home/pages/home/home';
import { Registration } from './registration/registration';

@Component({
  imports: [FormsModule, Home, Registration],
  standalone: true,
  selector: 'app-main',
  styleUrl: './main.scss',
  templateUrl: './main.html',
})
export class Main implements OnInit {
  private readonly mainPageService = inject(MainPageService);
  private readonly authSession = inject(AuthSessionService);
  private readonly router = inject(Router);

  readonly pageContent = signal<MainPageContent | null>(null);
  readonly isLoading = signal(true);
  menuOpen = false;
  readonly errorMessage = signal('');
  searchTerm = '';
  menuSearchTerm = '';
  selectedCategory: string | null = null;

  ngOnInit(): void {
    this.loadContent();
  }

  get filteredReferences(): MainPageContent['references'] {
    const references = this.pageContent()?.references ?? [];
    const queryTerms = this.searchTerm
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return references.filter(reference => {
      const matchesCategory =
        !this.selectedCategory || reference.category === this.selectedCategory;
      const searchableText =
        `${reference.title} ${reference.category} ${reference.description} ${reference.badge}`
          .toLowerCase();
      const matchesQuery =
        !queryTerms.length ||
        queryTerms.some(term => searchableText.includes(term));

      return matchesCategory && matchesQuery;
    });
  }

  get filteredSidebarGroups(): MainPageNavGroup[] {
    const groups = this.pageContent()?.sidebarGroups ?? [];
    const query = this.menuSearchTerm.trim().toLowerCase();

    if (!query) {
      return groups;
    }

    return groups
      .map(group => ({
        ...group,
        items: group.items.filter(item => item.label.toLowerCase().includes(query))
      }))
      .filter(group => group.items.length > 0);
  }

  searchFor(term: string): void {
    this.searchTerm = term;
    this.selectedCategory = null;
    this.menuOpen = false;
  }

  selectCategory(category: string | null): void {
    this.selectedCategory = category;
    this.searchTerm = '';
    this.menuOpen = false;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  signOut(): void {
    this.authSession.clear();
    void this.router.navigateByUrl('/login');
  }

  retryLoading(): void {
    this.loadContent();
  }

  private loadContent(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.mainPageService.getContent().subscribe({
      next: content => {
        this.pageContent.set(content);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load the page content. Please try again.');
        this.isLoading.set(false);
      }
    });
  }
}
