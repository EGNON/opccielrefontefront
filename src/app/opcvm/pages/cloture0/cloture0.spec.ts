import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Cloture0 } from './cloture0';

describe('Cloture0', () => {
  let component: Cloture0;
  let fixture: ComponentFixture<Cloture0>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Cloture0]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Cloture0);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
