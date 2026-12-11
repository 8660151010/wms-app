import { ComponentFixture, TestBed } from '@angular/core/testing';
import { finalize, of, Subject } from 'rxjs';
import { afterEach, vi } from 'vitest';
import { PagedResponse } from '../../../../../core/models/profile.model';
import { UserService } from '../../../../../core/services/user.service';
import { UserSetting } from './user-setting';

describe('UserSetting', () => {
  let fixture: ComponentFixture<UserSetting>;
  let searchUsers: ReturnType<typeof vi.fn>;
  const testUser = {
    id: 2,
    username: 'test-user',
    email: 'test@example.com',
    mobile: '8660151010',
    role: 'Admin',
    isActive: true,
    organizationId: 1,
    organizationName: 'ABC Logistics Pvt Ltd',
    createdDate: '2026-12-06T07:28:54.8839059',
    updatedDate: null,
    createdBy: null
  };
  const searchResponse: PagedResponse<typeof testUser> = {
    items: [testUser],
    pageNumber: 1,
    pageSize: 10,
    totalRecords: 1,
    totalPages: 1,
    hasPreviousPage: false,
    hasNextPage: false
  };

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  beforeEach(async () => {
    searchUsers = vi.fn(() => of(searchResponse));
    await TestBed.configureTestingModule({
      imports: [UserSetting],
      providers: [{
        provide: UserService,
        useValue: {
          getUsers: () => of([testUser]),
          getSearchUsers: searchUsers,
          createUser: () => of(testUser),
          deleteUser: () => of(void 0)
        }
      }]
    }).compileComponents();

    fixture = TestBed.createComponent(UserSetting);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders users returned by the API in the table', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(searchUsers).toHaveBeenCalledWith('', 1, 5);
    expect(element.querySelector('tbody .username-cell')?.textContent).toContain('test-user');
    expect(element.querySelector('tbody')?.textContent).toContain('8660151010');
    expect(element.querySelector('tbody')?.textContent).toContain('ABC Logistics Pvt Ltd');
  });

  it('uses the styled file chooser and displays the selected image name', async () => {
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('.create-btn')!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    const input = element.querySelector<HTMLInputElement>('#profileImage');
    expect(input).not.toBeNull();
    if (!input) return;
    const file = new File(['image'], 'avatar.png', { type: 'image/png' });
    Object.defineProperty(input, 'files', { value: [file] });
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(element.querySelector('.file-picker-button')?.textContent?.trim())
      .toBe('Choose file');
    expect(element.querySelector('.file-name')?.textContent?.trim())
      .toBe('avatar.png');
  });

  it('submits the create payload and reloads the grid from the search API', () => {
    const userService = fixture.debugElement.injector.get(UserService);
    const createUser = vi.spyOn(userService, 'createUser').mockReturnValue(of(testUser));
    const userSetting = fixture.componentInstance;
    const createdUser = { ...testUser, id: 3, username: 'created-user' };
    searchUsers.mockReturnValueOnce(of({
      ...searchResponse,
      items: [createdUser],
      totalRecords: 2
    }));

    userSetting.addUser();
    userSetting.userForm.setValue({
      username: 'new-user@example.com',
      password: 'Test@12345',
      role: 'Admin',
      isActive: true,
      email: 'new-user@example.com',
      mobile: '8660151010',
      organizationId: 1
    });

    userSetting.onSubmit();

    expect(createUser).toHaveBeenCalledWith({
      username: 'new-user@example.com',
      password: 'Test@12345',
      role: 'Admin',
      isActive: true,
      email: 'new-user@example.com',
      mobile: '8660151010',
      organizationId: 1
    });
    expect(searchUsers).toHaveBeenLastCalledWith('', 1, 10);
    expect(userSetting.filteredUsers).toEqual([createdUser]);
    expect(userSetting.showUserForm).toBe(false);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('tbody')?.textContent)
      .toContain('created-user');
  });

  it('debounces search input and skips repeated search terms', () => {
    const userSetting = fixture.componentInstance;
    const initialRequestCount = searchUsers.mock.calls.length;
    vi.useFakeTimers();

    userSetting.onSearch({ target: { value: '8660151010' } } as unknown as Event);
    vi.advanceTimersByTime(300);
    expect(searchUsers).toHaveBeenLastCalledWith('8660151010', 1, 10);
    expect(searchUsers).toHaveBeenCalledTimes(initialRequestCount + 1);

    userSetting.onSearch({ target: { value: 'ABC Logistics' } } as unknown as Event);
    vi.advanceTimersByTime(300);
    expect(searchUsers).toHaveBeenLastCalledWith('ABC Logistics', 1, 10);
    expect(userSetting.filteredUsers).toEqual(searchResponse.items);

    const requestCount = searchUsers.mock.calls.length;
    userSetting.onSearch({ target: { value: 'ABC Logistics' } } as unknown as Event);
    vi.advanceTimersByTime(300);
    expect(searchUsers).toHaveBeenCalledTimes(requestCount);
  });

  it('unsubscribes from the previous request when a newer search arrives', () => {
    const userSetting = fixture.componentInstance;
    const firstResponse = new Subject<PagedResponse<typeof testUser>>();
    const latestResponse = new Subject<PagedResponse<typeof testUser>>();
    let firstRequestCancelled = false;
    vi.useFakeTimers();
    searchUsers
      .mockReturnValueOnce(firstResponse.pipe(
        finalize(() => firstRequestCancelled = true)
      ))
      .mockReturnValueOnce(latestResponse.asObservable());

    userSetting.onSearch({ target: { value: 'first' } } as unknown as Event);
    vi.advanceTimersByTime(300);
    userSetting.onSearch({ target: { value: 'latest' } } as unknown as Event);
    vi.advanceTimersByTime(300);

    expect(firstRequestCancelled).toBe(true);

    latestResponse.next(searchResponse);
    latestResponse.complete();
    expect(userSetting.filteredUsers).toEqual(searchResponse.items);
  });

  it('does not make repeated search API requests during change detection', () => {
    const initialRequestCount = searchUsers.mock.calls.length;

    fixture.detectChanges();
    fixture.detectChanges();

    expect(searchUsers).toHaveBeenCalledTimes(initialRequestCount);
  });

  it('hides the loading overlay after the users request succeeds', () => {
    const response = new Subject<PagedResponse<typeof testUser>>();
    const userService = fixture.debugElement.injector.get(UserService);
    vi.spyOn(userService, 'getSearchUsers').mockReturnValue(response.asObservable());

    fixture.componentInstance.loadUsers();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).not.toBeNull();

    response.next(searchResponse);
    response.complete();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).toBeNull();
  });

  it('does not delete a user unless confirmed', () => {
    const userService = fixture.debugElement.injector.get(UserService);
    const deleteUser = vi.spyOn(userService, 'deleteUser');
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    fixture.componentInstance.deleteUser(testUser.id);

    expect(deleteUser).not.toHaveBeenCalled();
  });
});
