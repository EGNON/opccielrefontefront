import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Historiquenominal } from './historiquenominal';

describe('Historiquenominal', () => {
  let component: Historiquenominal;
  let fixture: ComponentFixture<Historiquenominal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Historiquenominal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Historiquenominal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
