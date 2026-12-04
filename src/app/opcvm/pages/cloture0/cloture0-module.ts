import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Cloture0 } from './cloture0';
import { Constitutioncapital } from './constitutioncapital/constitutioncapital';
import { Cloture0RoutingModule } from './cloture0-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbInputDatepicker } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '../../../template/_metronic/shared/shared.module';
import { Verifn1constitutioncapital } from './verifn1constitutioncapital/verifn1constitutioncapital';
import { Verifn2constitutioncapital } from './verifn2constitutioncapital/verifn2constitutioncapital';



@NgModule({
  declarations: [
    Cloture0,
    Constitutioncapital,
    Verifn1constitutioncapital,
    Verifn2constitutioncapital
  ],
  imports: [
    CommonModule,
    Cloture0RoutingModule,
    ReactiveFormsModule,
    NgbInputDatepicker,
    SharedModule
]
})
export class Cloture0Module { }
