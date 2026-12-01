import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { MainPageContent } from './main-page.model';
import { MainPageService } from './main-page.service';
import { Main } from './main';

const pageContent: MainPageContent = {
  brand: { name: 'Discovery', tagline: "Explore what's possible" },
  header: {
    links: [{ label: 'Explore', href: '#top' }],
    signOutLabel: 'Sign out',
    upgradeLabel: 'Get Pro',
    upgradeHref: '#footer'
  },
  sidebarGroups: [{
    title: 'Inspiration',
    items: [{ label: 'Dashboards', icon: '▥', category: 'Dashboards' }]
  }],
  sidebar: {
    searchPlaceholder: 'Search menu',
    exploreLabel: 'Explore',
    upgradeTitle: 'Upgrade to Pro',
    upgradeDescription: 'Unlock all references'
  },
  hero: {
    badge: 'Curated screens',
    heading: 'Real-world UI references',
    highlight: 'for your next idea',
    description: 'Find inspiration for your next project.',
    searchPlaceholder: 'Search references...',
    popularLabel: 'Try:',
    searches: ['Linear'],
    leadersLabel: 'Featured teams',
    leaders: ['Raycast']
  },
  referencesSection: {
    title: 'Trending this week',
    description: 'Fresh ideas from around the web.',
    viewAllLabel: 'View all',
    emptyMessage: 'No references found.'
  },
  references: [
    {
      title: 'Linear',
      category: 'Websites',
      description: 'A project management website.',
      theme: 'theme-violet',
      badge: 'Productivity'
    },
    {
      title: 'MetricFlow',
      category: 'Dashboards',
      description: 'A data analytics dashboard.',
      theme: 'theme-blue',
      badge: 'Analytics'
    }
  ],
  footer: {
    description: 'Inspiration for what you are building.',
    links: [{ label: 'About', href: '#footer' }],
    copyright: '© 2026 Discovery.'
  }
};

describe('Main', () => {
  let fixture: ComponentFixture<Main>;
  let getContent: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    getContent = vi.fn().mockReturnValue(of(pageContent));

    await TestBed.configureTestingModule({
      imports: [Main],
      providers: [
        provideRouter([]),
        { provide: MainPageService, useValue: { getContent } }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Main);
    fixture.detectChanges();
  });

  it('loads and displays navigation, page content, and footer from the service', () => {
    const main = fixture.nativeElement as HTMLElement;

    expect(getContent).toHaveBeenCalledOnce();
    expect(main.querySelector('.brand-link')?.textContent).toContain('Discovery');
    expect(main.querySelector('.top-navigation')?.textContent).toContain('Explore');
    expect(main.querySelector('app-home')).toBeTruthy();
    expect(main.querySelector('#welcome-title')?.textContent).toContain('Welcome to the Home Page!');
  });

  it('filters reference data by search text and sidebar category', () => {
    const main = fixture.componentInstance;

    main.searchFor('Linear');
    expect(main.filteredReferences.map(reference => reference.title)).toEqual(['Linear']);

    main.searchFor('SaaS Dashboards');
    expect(main.filteredReferences.map(reference => reference.title)).toEqual(['MetricFlow']);

    main.selectCategory('Dashboards');
    expect(main.filteredReferences.map(reference => reference.title)).toEqual(['MetricFlow']);
  });
});
