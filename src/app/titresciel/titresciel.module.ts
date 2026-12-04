import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TitrescielComponent } from './titresciel.component';
import {RouterModule, Routes} from "@angular/router";
import {CoreComponent} from "../core/core.component";
import {TitrescielRouting} from "./pages/routing";
import { TableauAmortissementComponent } from './pages/modal/tableau-amortissement/tableau-amortissement.component';
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import {NgbInputDatepicker} from "@ng-bootstrap/ng-bootstrap";
import { DateCoursComponent } from './pages/modal/date-cours/date-cours.component';
import {EntityCrudModule} from "../core/modules/entity-crud/entity-crud.module";
import { Historiquenominal } from './pages/modal/historiquenominal/historiquenominal';

const routes: Routes = [
  {
    path: '',
    component: CoreComponent,
    children: TitrescielRouting,
  },
];


@NgModule({
  declarations: [
    TitrescielComponent,
    TableauAmortissementComponent,
    DateCoursComponent,
    Historiquenominal
  ],
    imports: [
    RouterModule.forChild(routes),
    CommonModule,
    ReactiveFormsModule,
    NgbInputDatepicker,
    EntityCrudModule,
    FormsModule
]
})
export class TitrescielModule { }
