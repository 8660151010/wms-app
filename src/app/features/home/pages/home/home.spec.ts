import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { HomePageContent } from '../../home-page.model';
import { HomeService } from '../../home.service';
import { Home } from './home';

const pageContent: HomePageContent = {
  brand: { name: 'Discovery', tagline: "Explore what's possible" },
  header: {
    links: [{ label: 'Explore', href: '#top' }],
    signOutLabel: 'Sign out',
    upgradeLabel: 'Get Pro',
    upgradeHref: '#footer'
  },
  sidebarGroups: [{
    title: 'Inspiration',
    items: [
      {
        label: 'Profile',
        icon: '▤',
        category: 'Profile',
        children: [{ label: 'Settings', icon: '⚙', route: 'settings' }]
      },
      {
        label: 'Loyalty',
        icon: '✦',
        category: null,
        children: [
          { label: 'Overview', icon: '◈', route: 'loyalty-rewards' },
          { label: 'Customers', icon: '♙', route: 'loyalty-rewards/customers' },
          { label: 'Loyalty programs', icon: '☆', route: 'loyalty-rewards/programs' }
        ]
      }
    ]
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
  references: [{
    title: 'Linear',
    category: 'Websites',
    description: 'A project management website.',
    theme: 'theme-violet',
    badge: 'Productivity'
  }],
  footer: {
    description: 'Inspiration for what you are building.',
    links: [{ label: 'About', href: '#footer' }],
    copyright: '© 2026 Discovery.'
  }
};

describe('Home', () => {
  let fixture: ComponentFixture<Home>;
  let getContent: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    getContent = vi.fn().mockReturnValue(of(pageContent));
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: HomeService, useValue: { getContent } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
  });

  it('loads the home navigation, content, and separate footer', () => {
    const home = fixture.nativeElement as HTMLElement;

    expect(getContent).toHaveBeenCalledOnce();
    expect(home.querySelector('.brand-link')?.textContent).toContain('Discovery');
    expect(home.querySelector('.top-navigation')?.textContent).toContain('Explore');
    expect(home.querySelector('#references-title')?.textContent).toContain('Trending this week');
    expect(home.querySelector('.page-footer')).toBeTruthy();
    expect(home.querySelector('main')?.contains(home.querySelector('.page-footer'))).toBe(false);
  });

  it('expands and collapses Settings under Profile', () => {
    const home = fixture.nativeElement as HTMLElement;
    const profileButton = home.querySelector<HTMLButtonElement>('#profile');

    expect(home.querySelector('.nav-subitem')).toBeNull();
    profileButton?.click();
    fixture.detectChanges();

    expect(home.querySelector('.nav-subitem')?.textContent).toContain('Settings');
    expect(home.querySelector('.nav-subitem')?.getAttribute('href')).toContain('settings');

    profileButton?.click();
    fixture.detectChanges();
    expect(home.querySelector('.nav-subitem')).toBeNull();
  });

  it('expands the Loyalty & Rewards navigation section', () => {
    const home = fixture.nativeElement as HTMLElement;
    const loyaltyButton = Array.from(
      home.querySelectorAll<HTMLButtonElement>('.nav-item')
    ).find(button => button.textContent?.includes('Loyalty'));

    expect(loyaltyButton).toBeTruthy();
    loyaltyButton?.click();
    fixture.detectChanges();

    expect(home.querySelector('.nav-subitem')?.textContent)
      .toContain('Overview');
    expect(loyaltyButton?.getAttribute('aria-expanded')).toBe('true');
  });

  it('filters home references by search and category', () => {
    const home = fixture.componentInstance;

    home.searchFor('Linear');
    expect(home.filteredReferences.map(reference => reference.title)).toEqual(['Linear']);

    home.selectCategory('Dashboards');
    expect(home.filteredReferences).toEqual([]);
  });
});
