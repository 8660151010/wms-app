import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { afterEach, vi } from 'vitest';
import { Settings } from './settings';
import { UserService } from '../../../../core/services/user.service';

describe('Settings', () => {
  let fixture: ComponentFixture<Settings>;
  const testUser = {
    id: 2,
    username: 'test-user',
    passwordHash: '',
    email: 'test@example.com',
    role: 'Admin',
    isActive: true
  };

  afterEach(() => vi.restoreAllMocks());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Settings],
      providers: [{
        provide: UserService,
        useValue: {
          getUsers: () => of([testUser]),
          deleteUser: () => of(void 0)
        }
      }]
    }).compileComponents();

    fixture = TestBed.createComponent(Settings);
    fixture.detectChanges();
  });

  it('renders users returned by the API in the table', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.header h2')?.textContent).toContain('Settings');
    expect(element.querySelector('tbody .username')?.textContent).toContain('test-user');
  });

  it('hides the loading overlay after the users request succeeds', () => {
    const response = new Subject<typeof testUser[]>();
    const userService = fixture.debugElement.injector.get(UserService);
    vi.spyOn(userService, 'getUsers').mockReturnValue(response.asObservable());

    fixture.componentInstance.loadUsers();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).not.toBeNull();

    response.next([testUser]);
    response.complete();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).toBeNull();
  });

  it('hides the loading overlay when deleting a user fails', () => {
    const userService = fixture.debugElement.injector.get(UserService);
    vi.spyOn(userService, 'deleteUser').mockReturnValue(
      throwError(() => new Error('Request failed'))
    );
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    fixture.componentInstance.deleteUser(testUser.id);
    fixture.detectChanges();

    expect(fixture.componentInstance.isLoading()).toBe(false);
    expect(fixture.componentInstance.loadError).toContain('Unable to delete user');
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).toBeNull();
  });

});
