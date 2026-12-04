import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Abonnementwebmobile } from './abonnementwebmobile';

describe('Abonnementwebmobile', () => {
  let component: Abonnementwebmobile;
  let fixture: ComponentFixture<Abonnementwebmobile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Abonnementwebmobile]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Abonnementwebmobile);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
