import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Constitutioncapital } from './constitutioncapital';

describe('Constitutioncapital', () => {
  let component: Constitutioncapital;
  let fixture: ComponentFixture<Constitutioncapital>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Constitutioncapital]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Constitutioncapital);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
