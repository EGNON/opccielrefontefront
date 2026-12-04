import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Verifn1constitutioncapital } from './verifn1constitutioncapital';

describe('Verifn1constitutioncapital', () => {
  let component: Verifn1constitutioncapital;
  let fixture: ComponentFixture<Verifn1constitutioncapital>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Verifn1constitutioncapital]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Verifn1constitutioncapital);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
