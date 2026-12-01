import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { MainPageContent } from './main-page.model';
import { MainPageService } from './main-page.service';

describe('MainPageService', () => {
  let service: MainPageService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(MainPageService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('loads the main page data from the local JSON endpoint', () => {
    const response: MainPageContent = {
      brand: { name: 'Discovery', tagline: 'Explore' },
      header: {
        links: [],
        signOutLabel: 'Sign out',
        upgradeLabel: 'Get Pro',
        upgradeHref: '#footer'
      },
      sidebarGroups: [],
      sidebar: {
        searchPlaceholder: 'Search',
        exploreLabel: 'Explore',
        upgradeTitle: 'Upgrade',
        upgradeDescription: 'More'
      },
      hero: {
        badge: '',
        heading: '',
        highlight: '',
        description: '',
        searchPlaceholder: '',
        popularLabel: '',
        searches: [],
        leadersLabel: '',
        leaders: []
      },
      referencesSection: {
        title: '',
        description: '',
        viewAllLabel: '',
        emptyMessage: ''
      },
      references: [],
      footer: {
        description: '',
        links: [],
        copyright: ''
      }
    };

    service.getContent().subscribe(content => {
      expect(content.brand.name).toBe('Discovery');
    });

    const request = httpTestingController.expectOne('/data/main-page.json');
    expect(request.request.method).toBe('GET');
    request.flush(response);
  });
});
