import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Settings],
      providers: [{
        provide: UserService,
        useValue: { getUsers: () => of([testUser]) }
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

});
