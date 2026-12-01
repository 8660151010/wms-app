import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Child } from './child';

describe('Child', () => {
  let component: Child;
  let fixture: ComponentFixture<Child>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Child],
    }).compileComponents();

    fixture = TestBed.createComponent(Child);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sends a trimmed reply to the parent', () => {
    let receivedMessage = '';
    component.messageEvent.subscribe(message => receivedMessage = message);
    component.reply = '  Hello Parent  ';

    component.sendToParent();

    expect(receivedMessage).toBe('Hello Parent');
    expect(component.reply).toBe('');
  });
});
