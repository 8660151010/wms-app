import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadingOverlay } from './loading-overlay';

describe('LoadingOverlay', () => {
  let fixture: ComponentFixture<LoadingOverlay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingOverlay]
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingOverlay);
  });

  it('shows the supplied label accessibly while loading', () => {
    fixture.componentRef.setInput('isLoading', true);
    fixture.componentRef.setInput('label', 'Loading users...');
    fixture.detectChanges();

    const status = (fixture.nativeElement as HTMLElement).querySelector('[role="status"]');
    expect(status?.textContent).toContain('Loading users...');
    expect(status?.getAttribute('aria-live')).toBe('polite');
  });
});
