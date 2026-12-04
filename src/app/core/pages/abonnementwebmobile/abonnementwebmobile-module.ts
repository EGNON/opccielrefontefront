import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Abonnementwebmobile } from './abonnementwebmobile';
import { AbonnementwebmobileList } from './abonnementwebmobile-list/abonnementwebmobile-list';
import { RouterOutlet } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AbonnementwebmobileRoutingModule } from './abonnementwebmobile-routing.module';
import { NgbInputDatepicker } from '@ng-bootstrap/ng-bootstrap';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { GenerationcomptesList } from './generationcomptes-list/generationcomptes-list';



@NgModule({
  declarations: [
    Abonnementwebmobile,
    AbonnementwebmobileList,
    GenerationcomptesList
  ],
  imports: [
    CommonModule,
    RouterOutlet,
    ReactiveFormsModule,
    AbonnementwebmobileRoutingModule,
    NgbInputDatepicker,
    NgMultiSelectDropDownModule,
    FormsModule
]
})
export class AbonnementwebmobileModule { }
