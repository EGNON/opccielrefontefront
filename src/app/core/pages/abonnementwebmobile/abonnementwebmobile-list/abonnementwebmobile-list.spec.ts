import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AbonnementwebmobileList } from './abonnementwebmobile-list';

describe('AbonnementwebmobileList', () => {
  let component: AbonnementwebmobileList;
  let fixture: ComponentFixture<AbonnementwebmobileList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AbonnementwebmobileList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AbonnementwebmobileList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
