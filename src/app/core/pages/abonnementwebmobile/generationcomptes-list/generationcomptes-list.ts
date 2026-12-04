import { Component, OnInit } from '@angular/core';
import { LibrairiesService } from '../../../../services/librairies.service';


export interface Actionnaire {
  idPersonne: number;
  intitule: string;
  email: string;
  qualite: string;
}

export interface CompteMobileSelectionne {
  idPersonne: number;
  email: string;
  qualite: string;
}
@Component({
  selector: 'app-generationcomptes-list',
  standalone: false,
  templateUrl: './generationcomptes-list.html',
  styleUrl: './generationcomptes-list.scss'
})
export class GenerationcomptesList implements OnInit{

  actionnaires: Actionnaire[] = [];

  // Tableau des actionnaires sélectionnés
  comptesSelectionnes: CompteMobileSelectionne[] = [];
  personne$:any;
  libelleMailEnAttente:string;
  // Nombre de mails en attente
nombreMailsEnAttente = 0;
afficherMailsEnAttente = false;
// Consulter les mails en attente
consulterMailsEnAttente(): void {

  this.afficherMailsEnAttente = !this.afficherMailsEnAttente
  if(this.afficherMailsEnAttente)
    this.afficherMailsEnAttenteListe();
  else
    this.getPersonne();

  // Ouvrir ici ton modal ou ta page des mails en attente
}

// Envoyer les mails aux actionnaires sélectionnés
envoyerMails(): void {

  if (this.comptesSelectionnes.length === 0) {
    return;
  }

  console.log('Actionnaires concernés :', this.comptesSelectionnes);

  // Appeler ici ton service d'envoi des mails
}
  ngOnInit(): void {
    this.getPersonne();
    this.afficherMailsEnAttente=true
    this.consulterMailsEnAttente();
  }
  constructor(
    private librairieservice:LibrairiesService
  ){

  }
 getPersonne()
  {
    // alert("Lol !!");
    if(this.afficherMailsEnAttente){
             this.libelleMailEnAttente="Afficher la liste"
             this.nombreMailsEnAttente=0
          }
          else
            this.afficherMailsEnAttenteListe()
          //console.log(this.personne)
        
    const sb  = this.librairieservice.afficherPersonnePhysiqueMorale_SP4().subscribe(
        (data)=>{
          this.actionnaires=data.data
          //console.log(this.personne)
        }
    )
  }  

  afficherMailsEnAttenteListe()
  {
    // alert("Lol !!");
    const sb  = this.librairieservice.afficherPersonnePhysiqueMorale_SP5().subscribe(
        (data)=>{
          if(this.afficherMailsEnAttente){
             this.actionnaires=data.data
             this.libelleMailEnAttente="Afficher la liste"
          }
          else{
            this.libelleMailEnAttente="Mail en attente"
            this.nombreMailsEnAttente=data.data.length
          }
            
          //console.log(this.personne)
        }
    )
  }  
  // Vérifie si toutes les lignes sont sélectionnées
  get tousSelectionnes(): boolean {
    return this.actionnaires.length > 0 &&
      this.actionnaires.every(a =>
        this.comptesSelectionnes.some(c => c.idPersonne === a.idPersonne)
      );
  }

  // Vérifie si une partie des lignes est sélectionnée
  get selectionPartielle(): boolean {
    return this.comptesSelectionnes.length > 0 &&
      !this.tousSelectionnes;
  }

  // Vérifie si un actionnaire est sélectionné
  estSelectionne(actionnaire: Actionnaire): boolean {
    return this.comptesSelectionnes.some(
      c => c.idPersonne === actionnaire.idPersonne
    );
  }

  // Sélection ou désélection d'une ligne
  selectionnerActionnaire(
    actionnaire: Actionnaire,
    event: Event
  ): void {

    const coche = (event.target as HTMLInputElement).checked;

    if (coche) {

      if (!this.estSelectionne(actionnaire)) {
        this.comptesSelectionnes.push({
          idPersonne: actionnaire.idPersonne,
          email: actionnaire.email,
          qualite:actionnaire.qualite
        });
      }

    } else {

      this.comptesSelectionnes =
        this.comptesSelectionnes.filter(
          c => c.idPersonne !== actionnaire.idPersonne
        );
    }

    console.log('Comptes sélectionnés :', this.comptesSelectionnes);
  }

  // Sélection ou désélection générale
  selectionnerTous(event: Event): void {

    const coche = (event.target as HTMLInputElement).checked;

    if (coche) {

      this.comptesSelectionnes = this.actionnaires.map(a => ({
        idPersonne: a.idPersonne,
        email: a.email,
        qualite:a.qualite
      }));

    } else {

      this.comptesSelectionnes = [];

    }

    console.log('Comptes sélectionnés :', this.comptesSelectionnes);
  }

  // Actualiser la liste
  actualiser(): void {
    // Appeler ici ton service pour recharger les actionnaires
  }

  // Générer les informations des comptes
  genererInfosCompte(): void {

    if (this.comptesSelectionnes.length === 0) {
      return;
    }

    console.log('Données à envoyer :', this.comptesSelectionnes);

    // Appel de ton service backend ici
  }

}