import {RouterModule, Routes} from "@angular/router";
import {NgModule} from "@angular/core";
import { Cloture0 } from "./cloture0";
import { Constitutioncapital } from "./constitutioncapital/constitutioncapital";
import { Verifn1constitutioncapital } from "./verifn1constitutioncapital/verifn1constitutioncapital";
import { Verifn2constitutioncapital } from "./verifn2constitutioncapital/verifn2constitutioncapital";


const routes: Routes = [
  {
    path: '',
    component: Cloture0,
    children: [
     { path: 'constitutioncapital', component: Constitutioncapital, } ,
     { path: 'constitutioncapital/verifn1', component: Verifn1constitutioncapital, } ,
     { path: 'constitutioncapital/verifn2', component: Verifn2constitutioncapital, } ,
      // { path: 'show/:id', component: TarificationordinaireShowComponent, },
      { path: 'Tarificationordinaire', redirectTo: '', pathMatch: 'full' },
      { path: '**', redirectTo: '', pathMatch: 'full' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class Cloture0RoutingModule {
}
