import { Component, OnInit } from '@angular/core';
import { NgbDate, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LibrairiesService } from '../../../../services/librairies.service';
import moment from 'moment';
import { AuthService } from '../../../../core/modules/auth';
interface Nominal {
  num: number;
  idTitre: number;
  dateOperation: NgbDate;
  nominal: number | null;
  isNew?: boolean;
  designationTitre:string;
}
@Component({
  selector: 'app-historiquenominal',
  standalone: false,
  templateUrl: './historiquenominal.html',
  styleUrl: './historiquenominal.scss'
})
export class Historiquenominal implements OnInit{

  constructor(private modalService: NgbModal,
              private librairieservice:LibrairiesService,
              private authService:AuthService
  ) {}

  private compteurId = 1;
  idTitre:number=0
  designationTitre:string=""
  enregistrer:boolean
  nominals: Nominal[] = [
    // { id: this.compteurId++, date: '2026-05-18', nominal: 20833338 },
    // { id: this.compteurId++, date: '2025-11-17', nominal: 25000004 },
    // { id: this.compteurId++, date: '2025-05-19', nominal: 29166670 },
    // { id: this.compteurId++, date: '2024-11-18', nominal: 33333336 },
    // { id: this.compteurId++, date: '2024-05-17', nominal: 37500002 },
    // { id: this.compteurId++, date: '2023-11-17', nominal: 41666668 },
    // { id: this.compteurId++, date: '2023-05-23', nominal: 45833334 },
    // { id: this.compteurId++, date: '2021-11-18', nominal: 50000000 }
  ];
  chargerNominal(){
        this.librairieservice.historiqueNominal(this.idTitre).subscribe(
          (data)=>{
            this.nominals=data.data
            if(this.nominals.length!=0){
              this.designationTitre=this.nominals[0].designationTitre
            }

            
          }
        )
  }
  nominalSelectionne: number | null = null;
  formaterDate(date:NgbDate){
    return moment(date).format("DD/MM/YYYY")
  }
  ngOnInit():void{
    this.chargerNominal();
  }
  ouvrirModal(content: any): void {
    this.modalService.open(content, {
      centered: true,
      backdrop: 'static',
      keyboard: false,
      windowClass: 'nominal-modal-window'
    });
  }

  ajouterLigne(): void {
    let dateJour=new Date();
    const nouvelleLigne: Nominal = {
      num: this.compteurId++,
      dateOperation: new NgbDate(dateJour.getFullYear(),dateJour.getMonth()+1,dateJour.getDate()),
      designationTitre:this.designationTitre,
      idTitre:this.idTitre,
      nominal: 0,
      isNew: true
    };

    // Ajoute la ligne tout en haut de la GridView
    this.nominals.unshift(nouvelleLigne);

    // Sélectionne automatiquement la nouvelle ligne
    this.nominalSelectionne = nouvelleLigne.num;
  }

  selectionnerLigne(ligne: Nominal): void {
    this.nominalSelectionne = ligne.num;
  }

  supprimerLigne(): void {

    if (this.nominalSelectionne === null) {
      return;
    }

    this.nominals = this.nominals.filter(
      ligne => ligne.num !== this.nominalSelectionne
    );

    this.nominalSelectionne = null;
  }
  fermerModal(): void {
  this.modalService.dismissAll();
}
  get hasNewLine(): boolean {
    return this.nominals.some(ligne => ligne.isNew === true);
  }
  actualiser(): void {
    this.chargerNominal();
    // À remplacer par l'appel à ton service Angular
    // pour recharger les données depuis le backend.
  }

  formaterNominal(valeur: number | null): string {

    if (valeur === null) {
      return '';
    }

    return valeur.toLocaleString('fr-FR', {
      maximumFractionDigits: 0
    });
  }

  enregistrerLigne(ligne: Nominal): void {
    console.log(new Date(ligne.dateOperation.year,ligne.dateOperation.month-1,ligne.dateOperation.day+1))
    if (!ligne.dateOperation || ligne.nominal === null || ligne.nominal <= 0) {
      return;
    }
    this.enregistrer=true
    let dateOperation=new Date(ligne.dateOperation.year,ligne.dateOperation.month-1,ligne.dateOperation.day+1)
    let param={
      idTitre:this.idTitre,
      dateOperation:dateOperation,
      nominal:ligne.nominal,
      userLogin:this.authService.currentUserValue.username
    }
    this.librairieservice.enregistrerHistoriqueNominal(param).subscribe(
      (data)=>{
        this.enregistrer=false
        ligne.isNew = false;
        alert(data.data)
        this.chargerNominal()
      }
    )
    

    // Ici tu pourras appeler ton service Spring Boot
    // pour enregistrer la ligne en base de données.
  }
}