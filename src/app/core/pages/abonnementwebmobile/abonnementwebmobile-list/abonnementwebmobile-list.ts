import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { LibrairiesService } from '../../../../services/librairies.service';
import { NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../../../modules/auth';
import Swal from 'sweetalert2';

export interface AbonnementWebMobile {
  numAbonnement: number;
  idPersonne: number;
  dateDebut: Date;
  dateFin: Date;
  dateDerniereConnexion: Date;
  estAbonnementEnCours: Boolean;
  estMotDePasseAmodifier: Boolean;
  estGenere: Boolean;
  mailEnvoye: Boolean;
  numero: number;
  denominationClient: string;
  // profil: string;
  login: string;
  password?: string;
  dernierCanalConnexion: string;
  qualite: string;
}
@Component({
  selector: 'app-abonnementwebmobile-list',
  standalone: false,
  templateUrl: './abonnementwebmobile-list.html',
  styleUrl: './abonnementwebmobile-list.scss'
})
export class AbonnementwebmobileList implements OnInit {
public personneSettings = {};
  form!: FormGroup;

  abonnements: AbonnementWebMobile[] = [];
  libelleEnregistrer:string="Réinitialiser"
  libelleNouveau:string="Nouveau"
  griseActionnaire:boolean=true
  Nouveau:boolean=true
  abonnementSelectionne?: AbonnementWebMobile;
  personne$:any;
  personne:any;
  idPersonne:number;
  tableDesactivee:boolean
  filtres = {
    numAbonnement: '',
    denominationClient: '',
    dateDebut: '',
    dateFin: '',
    estAbonnementEnCours: '',
    login: '',
    dateDerniereConnexion: '',
    dernierCanalConnexion: '',
    qualite: '',
    idPersonne: ''
  };
  constructor(private fb: FormBuilder,
              private librairieservice:LibrairiesService,
              private authService:AuthService
  ) {}

  ngOnInit(): void {

    this.initialiserFormulaire();

    this.chargerAbonnements();

    this.personneSettings = {
      singleSelection: true,
      idField: 'idPersonne',
      textField: 'intitule',
      enableCheckAll: true,
      selectAllText: 'Sélectionnez tous',
      unSelectAllText: 'Ne pas tout sélectionné',
      allowSearchFilter: true,
      limitSelection: -1,
      clearSearchFilter: true,
      maxHeight: 197,
      itemsShowLimit: 10,
      searchPlaceholderText: 'Rechercher un élément',
      noDataAvailablePlaceholderText: 'Aucune donnée à afficher',
      closeDropDownOnSelection: false,
      showSelectedItemsAtTop: false,
      defaultOpen: false,
    };

    this.getPersonne();
    this.Nouveau=false
  }
  private formaterDate(date: Date | string | null): string {

  if (!date) return '';

  const d = new Date(date);

  if (isNaN(d.getTime())) return '';

  const jour = String(d.getDate()).padStart(2, '0');
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const annee = d.getFullYear();

  return `${jour}/${mois}/${annee}`;
}
  get abonnementsFiltres(): AbonnementWebMobile[] {

  return this.abonnements.filter(a => {

    return (
      String(a.numAbonnement).includes(this.filtres.numAbonnement) &&

      a.denominationClient?.toLowerCase().includes(this.filtres.denominationClient.toLowerCase()) 
      &&

      this.formaterDate(a.dateDebut).includes(this.filtres.dateDebut) &&

      this.formaterDate(a.dateFin).includes(this.filtres.dateFin) 
      &&

      (
        this.filtres.estAbonnementEnCours === '' ||
        String(a.estAbonnementEnCours) === this.filtres.estAbonnementEnCours
      ) &&

      a.login?.toLowerCase().includes(this.filtres.login.toLowerCase()) &&

      this.formaterDate(a.dateDerniereConnexion).includes(this.filtres.dateDerniereConnexion) &&

      a.dernierCanalConnexion?.toLowerCase().includes(this.filtres.dernierCanalConnexion.toLowerCase()) &&

      a.qualite?.toLowerCase().includes(this.filtres.qualite.toLowerCase()) &&

      String(a.idPersonne).includes(this.filtres.idPersonne)
    );

  });
}
   public onFilterChange(item: any) {
    // console.log('onFilterChange', item);
  }

  public onDropDownClose(item: any) {
    // console.log('onDropDownClose', item);
  }

  public onItemSelect(item: any) {
    // console.log('onItemSelect', item);
    this.idPersonne=item.idPersonne
    this.form.patchValue({idPersonne:item.idPersonne})
    if(this.Nouveau===true)
    { 
      this.form.patchValue({qualite:"ACTIONNAIRES"})
        do
        {
           this.form.patchValue({login:this.createRandomAlphanumericString(8)}) ;
        } while (this.verifierLogin(this.form.value.login) == true);
    }
  }
  public onDeSelect(item: any) {
    // console.log('onDeSelect', item);
    this.form.patchValue({idPersonne:''})
    if(this.Nouveau===true)
       this.form.patchValue({login:''})
  }

  public onSelectAll(items: any) {
    // console.log('onSelectAll', items);
  }
  public onDeSelectAll(items: any) {
    // console.log('onDeSelectAll', items);
  }

get actionnaireDistributeurs(): FormArray { return <FormArray>this.form.get('actionnaireDistributeur')}
 getPersonne()
  {
    // alert("Lol !!");
    const sb  = this.librairieservice.afficherPersonnePhysiqueMorale_SP3().subscribe(
        (data)=>{
          this.personne$=data.data
          this.personne=data.data
          //console.log(this.personne)
        }
    )
  }  
initialiserFormulaire(): void {

    this.form = this.fb.group({

      numAbonnement: [null],

      dateDebut: [null, Validators.required],

      idPersonne: [null, Validators.required],

      actionnaireDistributeur: [null, Validators.required],

      qualite: [null, Validators.required],

      login: [null, Validators.required],

      password: ['']

    });

  }

  chargerAbonnements(): void {

    // Nous remplacerons ceci par l'appel à ton service Spring Boot.
    this.librairieservice.abonnementwebMobile().subscribe(
      (data)=>{
        this.abonnements=data.data
      }
    )
  }

  selectionnerAbonnement(abonnement: AbonnementWebMobile): void {

    this.abonnementSelectionne = abonnement;
    let dateDebut=new Date(abonnement.dateDebut)
    let dateFin=new Date(abonnement.dateFin)
    let dateDernierConnexion=new Date(abonnement.dateDerniereConnexion)
    this.form.patchValue({

      numAbonnement: abonnement.numAbonnement,

      dateDebut: new NgbDate(dateDebut.getFullYear(),
        dateDebut.getMonth()+1,
        dateDebut.getDate()
      ),

      idPersonne: abonnement.idPersonne,

      //actionnaireDistributeur: abonnement.denominationClient,

      qualite: abonnement.qualite.trim(),

      login: abonnement.login.trim(),

      password: abonnement.password ?? ''

    });

    let personne={
      idPersonne:abonnement.idPersonne,
      intitule:abonnement.denominationClient
    }
    let actionnaires:any[]=[]
    this.idPersonne=abonnement.idPersonne
    actionnaires.push(personne)
        this.actionnaireDistributeurs.patchValue(actionnaires)
      
    
  }
  verifierLogin(loginSaisi: string): boolean {
  return this.abonnements.some(
    abonnement => abonnement.login.trim().toLowerCase() === loginSaisi.trim().toLowerCase()
  );
}
  createRandomAlphanumericString(size: number): string {

    const allowedChars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz';

    const bytes = new Uint8Array(size);

    crypto.getRandomValues(bytes);

    const retVal: string[] = [];

    for (const b of bytes) {
      retVal.push(allowedChars[b % allowedChars.length]);
    }

    return retVal.join('').toUpperCase();
  }
  convertirDate(date: string): string {

    if (!date) return '';

    // Si la date est au format dd/MM/yyyy

    if (date.includes('/')) {

      const [jour, mois, annee] = date.split('/');

      return `${annee}-${mois}-${jour}`;

    }

    return date.substring(0, 10);

  }

  nouveau(): void {

    this.abonnementSelectionne = undefined;

    this.form.reset();
    if(this.libelleNouveau==="Nouveau")
    {
      let dateDebut=new Date()
      this.form.patchValue({dateDebut:new NgbDate(dateDebut.getFullYear(),
      dateDebut.getMonth()+1,dateDebut.getDate())})

      this.libelleNouveau="Annuler"
      this.griseActionnaire=false
      this.Nouveau=true
      this.tableDesactivee=true
    }
    else
    {
      this.libelleNouveau="Nouveau"
      this.griseActionnaire=true
      this.Nouveau=false
      this.tableDesactivee=false
    }

    if(this.libelleEnregistrer==="Réinitialiser")
      this.libelleEnregistrer="Enregistrer";
    else
    {
      this.libelleEnregistrer="Réinitialiser"
    }

  }

  reinitialiser(): void {
    
    if(this.libelleNouveau==="Nouveau")
    {
      this.libelleNouveau="Annuler"
      this.griseActionnaire=false
      this.Nouveau=false
      this.tableDesactivee=true
    }

    if(this.libelleEnregistrer==="Réinitialiser")
    {
        if (this.abonnementSelectionne) {

        this.selectionnerAbonnement(this.abonnementSelectionne);

      } else {

        this.form.reset();

      }
      this.libelleEnregistrer="Modifier";
      this.griseActionnaire=false
    }
    else
    {
      if(this.libelleEnregistrer==="Enregistrer"){
        //console.log(this.form.value.password)
        let dateDebut: any;
        if (this.form.controls.dateDebut.value) {
          dateDebut = new Date(
            this.form.controls.dateDebut.value.year,
            this.form.controls.dateDebut.value.month-1,
            this.form.controls.dateDebut.value.day+1);
        }
        let entity={
          dateDebut:dateDebut,
          qualite:this.form.value.qualite,
          login:this.form.value.login,
          password:this.form.value.password,
          idPersonne:this.idPersonne,
          userLogin:this.authService.currentUserValue.username,
          nouveau:this.Nouveau
        }
       console.log(entity)
          this.librairieservice.enregistrerAbonnementwebMobile(entity).subscribe
          ((data)=>{
            this.libelleEnregistrer="Réinitialiser"
            this.libelleNouveau="Nouveau"
            this.griseActionnaire=true
            this.tableDesactivee=false
            this.form.reset()
            alert(data.data)
            this.chargerAbonnements()
            
          })
      }
      else
        if(this.libelleEnregistrer==="Modifier"){
            let dateDebut: any;
            if (this.form.controls.dateDebut.value) {
              dateDebut = new Date(
                this.form.controls.dateDebut.value.year,
                this.form.controls.dateDebut.value.month-1,
                this.form.controls.dateDebut.value.day+1);
            }
            let dateFin=new Date(this.abonnementSelectionne.dateFin);
            let entity={
              dateDebut:dateDebut,
              dateFin:dateFin,
              dernierCanalConnexion:this.abonnementSelectionne.dernierCanalConnexion,
              dateDerniereConnexion:new Date(this.abonnementSelectionne.dateDerniereConnexion),
              estGenere:this.abonnementSelectionne.estGenere,
              mailEnvoye:this.abonnementSelectionne.mailEnvoye,
              estAbonnementEnCours:this.abonnementSelectionne.estAbonnementEnCours,
              numAbonnement:this.abonnementSelectionne.numAbonnement,
              estMotDePasseAmodifier:true,
              qualite:this.form.value.qualite,
              login:this.form.value.login,
              password:this.form.value.password,
              idPersonne:this.idPersonne,
              userLogin:this.authService.currentUserValue.username,
              nouveau:this.Nouveau
            }
          console.log(entity)
          this.librairieservice.enregistrerAbonnementwebMobile(entity).subscribe
          ((data)=>{
            this.libelleEnregistrer="Réinitialiser"
            this.libelleNouveau="Nouveau"
            this.griseActionnaire=true
            this.tableDesactivee=false
            this.form.reset()
            alert(data.data)
            this.chargerAbonnements()
            
          })
        }
       
    }
      

  }

  cloturer(): void {

  if (!this.abonnementSelectionne) {
    return;
  }
  if (!this.abonnementSelectionne.estAbonnementEnCours) {
    Swal.fire(
            'Erreur',
            'Cet abonnement a déjà été clôturé.',
            'error'
          );
    return;
  }


  Swal.fire({
    title: 'Confirmation',
    text: 'Voulez-vous vraiment clôturer cet abonnement ?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Oui, clôturer',
    cancelButtonText: 'Non',
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6'
  }).then((result) => {

    if (result.isConfirmed) {

      // L'utilisateur a cliqué sur OUI
      let dateDebut=new Date(this.abonnementSelectionne.dateDebut);
            let dateFin=new Date(this.abonnementSelectionne.dateFin);
            let entity={
              dateDebut:dateDebut,
              dateFin:dateFin,
              dernierCanalConnexion:this.abonnementSelectionne.dernierCanalConnexion,
              dateDerniereConnexion:new Date(this.abonnementSelectionne.dateDerniereConnexion),
              estGenere:this.abonnementSelectionne.estGenere,
              mailEnvoye:this.abonnementSelectionne.mailEnvoye,
              estAbonnementEnCours:false,
              estMotDePasseAmodifier:this.abonnementSelectionne.estMotDePasseAmodifier,
              numAbonnement:this.abonnementSelectionne.numAbonnement,
              qualite:this.abonnementSelectionne.qualite,
              login:this.abonnementSelectionne.login,
              password:this.abonnementSelectionne.password,
              idPersonne:this.idPersonne,
              userLogin:this.authService.currentUserValue.username,
              nouveau:this.Nouveau
            }
          console.log(entity)
          // this.librairieservice.enregistrerAbonnementwebMobile(entity).subscribe
          // ((data)=>{
          //   this.libelleEnregistrer="Réinitialiser"
          //   this.libelleNouveau="Nouveau"
          //   this.griseActionnaire=true
          //   this.tableDesactivee=false
          //   this.form.reset()
          //   alert("Abonnement clôturé avec succès")
          //   this.chargerAbonnements()
            
          // })
          this.librairieservice.enregistrerAbonnementwebMobile(entity).subscribe({

        next: (response) => {

          Swal.fire(
            'Clôturé !',
            'L’abonnement a été clôturé avec succès.',
            'success'
          );

          this.chargerAbonnements();

          this.abonnementSelectionne = undefined;
          this.form.reset();

        },

        error: (error) => {

          Swal.fire(
            'Erreur',
            'Impossible de clôturer cet abonnement.',
            'error'
          );

        }

      });
    // Nous ajouterons ici l'appel au service de clôture.

  }

  });

  }
    

}