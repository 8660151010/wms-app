import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { LoginService } from '../../../../core/services/login.service';
import { UserService } from '../../../../core/services/user.service';
import { routes } from '../../../../app.routes';
import { HomePageContent } from '../../home-page.model';
import { HomeService } from '../../home.service';
import { Home } from './home';

const homeContent: HomePageContent = {
  brand: { name: 'Discovery', tagline: 'Explore' },
  header: {
    links: [],
    signOutLabel: 'Sign out',
    upgradeLabel: 'Upgrade',
    upgradeHref: '#footer'
  },
  sidebarGroups: [],
  sidebar: {
    searchPlaceholder: 'Search',
    exploreLabel: 'Explore',
    upgradeTitle: 'Upgrade',
    upgradeDescription: 'More features'
  },
  hero: {
    badge: 'Discover',
    heading: 'Home',
    highlight: 'Explore',
    description: 'Explore the collection.',
    searchPlaceholder: 'Search',
    popularLabel: 'Try',
    searches: [],
    leadersLabel: 'Featured',
    leaders: []
  },
  referencesSection: {
    title: 'References',
    description: 'Explore references.',
    viewAllLabel: 'View all',
    emptyMessage: 'No matches.'
  },
  references: [],
  footer: {
    description: 'Footer',
    links: [],
    copyright: '© 2026'
  }
};

describe('Home settings route', () => {
  it('renders Settings inside the Home content area', async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: LoginService, useValue: { isAuthenticated: true } },
        {
          provide: UserService,
          useValue: {
            getUsers: () => of([]),
            getSearchUsers: () => of({
              items: [],
              pageNumber: 1,
              pageSize: 10,
              totalRecords: 0,
              totalPages: 0,
              hasPreviousPage: false,
              hasNextPage: false
            })
          }
        },
        { provide: HomeService, useValue: { getContent: () => of(homeContent) } }
      ]
    }).compileComponents();

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/home/settings', Home);
    await harness.fixture.whenStable();
    harness.detectChanges();

    const home = harness.routeNativeElement as HTMLElement;
    expect(home.querySelector('.page-header h2')?.textContent).toContain('Settings');
    expect(home.querySelector('.hero')).toBeNull();
    expect(home.querySelector('.page-footer')).toBeTruthy();

    await harness.navigateByUrl('/home/unknown-page', Home);
    harness.detectChanges();

    const notFound = harness.routeNativeElement as HTMLElement;
    expect(notFound.querySelector('.not-found h1')?.textContent).toContain('Page not found');
    expect(notFound.querySelector('.sidebar')).toBeTruthy();
    expect(notFound.querySelector('.topbar')).toBeTruthy();

    await harness.navigateByUrl('/unknown-route', Home);
    harness.detectChanges();

    const rootNotFound = harness.routeNativeElement as HTMLElement;
    expect(rootNotFound.querySelector('.not-found')).toBeTruthy();
    expect(rootNotFound.querySelector('.sidebar')).toBeTruthy();
    expect(rootNotFound.querySelector('.topbar')).toBeTruthy();
  });
});
