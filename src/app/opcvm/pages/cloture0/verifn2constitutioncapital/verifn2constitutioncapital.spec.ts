import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Verifn2constitutioncapital } from './verifn2constitutioncapital';

describe('Verifn2constitutioncapital', () => {
  let component: Verifn2constitutioncapital;
  let fixture: ComponentFixture<Verifn2constitutioncapital>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Verifn2constitutioncapital]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Verifn2constitutioncapital);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
