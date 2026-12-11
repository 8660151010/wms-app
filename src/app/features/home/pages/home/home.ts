import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LoginService } from '../../../../core/services/login.service';
import { HomeNavGroup, HomePageContent } from '../../home-page.model';
import { HomeService } from '../../home.service';
import { LoadingOverlay } from '../../../../shared/components/loading-overlay/loading-overlay';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive, RouterOutlet, LoadingOverlay],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  private readonly homeService = inject(HomeService);
  private readonly loginService = inject(LoginService);
  private readonly router = inject(Router);

  readonly pageContent = signal<HomePageContent | null>(null);
  readonly isLoading = signal(true);
  menuOpen = false;
  expandedNavigation: string | null = null;
  settingsRouteActive = false;
  searchTerm = '';
  menuSearchTerm = '';
  selectedCategory: string | null = null;

  ngOnInit(): void {
    this.loadContent();
  }

  get filteredReferences(): HomePageContent['references'] {
    const references = this.pageContent()?.references ?? [];
    const queryTerms = this.searchTerm.trim().toLowerCase().split(/\s+/).filter(Boolean);

    return references.filter(reference => {
      const matchesCategory =
        !this.selectedCategory || reference.category === this.selectedCategory;
      const searchableText =
        `${reference.title} ${reference.category} ${reference.description} ${reference.badge}`
          .toLowerCase();
      const matchesQuery =
        !queryTerms.length || queryTerms.some(term => searchableText.includes(term));

      return matchesCategory && matchesQuery;
    });
  }

  get filteredSidebarGroups(): HomeNavGroup[] {
    const groups = this.pageContent()?.sidebarGroups ?? [];
    const query = this.menuSearchTerm.trim().toLowerCase();

    if (!query) {
      return groups;
    }

    return groups
      .map(group => ({
        ...group,
        items: group.items.filter(item =>
          item.label.toLowerCase().includes(query) ||
          item.children?.some(child => child.label.toLowerCase().includes(query))
        )
      }))
      .filter(group => group.items.length > 0);
  }

  toggleNavigation(label: string): void {
    this.expandedNavigation =
      this.expandedNavigation === label ? null : label;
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

  onChildRouteActivated(): void {
    this.settingsRouteActive = true;
    this.expandedNavigation = this.router.url.includes('/loyalty-rewards')
      ? 'Loyalty'
      : this.router.url.includes('/settings')
        ? 'Profile'
        : null;
  }

  signOut(): void {
    this.loginService.clear();
    void this.router.navigateByUrl('/login');
  }

  retryLoading(): void {
    this.loadContent();
  }

  private loadContent(): void {
    this.isLoading.set(true);
    this.homeService.getContent()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe(content => this.pageContent.set(content));
  }
}
