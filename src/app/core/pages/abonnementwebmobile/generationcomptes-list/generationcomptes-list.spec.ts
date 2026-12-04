import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerationcomptesList } from './generationcomptes-list';

describe('GenerationcomptesList', () => {
  let component: GenerationcomptesList;
  let fixture: ComponentFixture<GenerationcomptesList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GenerationcomptesList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenerationcomptesList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
