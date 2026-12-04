import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Abonnementwebmobile } from './abonnementwebmobile';
import { AbonnementwebmobileList } from './abonnementwebmobile-list/abonnementwebmobile-list';
import { GenerationcomptesList } from './generationcomptes-list/generationcomptes-list';

const routes: Routes = [
  {
    path: '',
    component: Abonnementwebmobile,
    children: [
      { path: 'liste', component: AbonnementwebmobileList, },
      { path: 'generationcompte', component: GenerationcomptesList, },
      // { path: 'show/:id', component: SecteurShowComponent, },
     // { path: 'Banque', redirectTo: '', pathMatch: 'full' },
      { path: '**', redirectTo: '', pathMatch: 'full' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AbonnementwebmobileRoutingModule { }
