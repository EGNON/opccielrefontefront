import { AfterContentInit, AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, Renderer2, ViewChild, ViewContainerRef } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { DataTableDirective } from 'angular-datatables';
import { Config, Api } from 'datatables.net';
import moment from 'moment';
import { Subject, Subscription, catchError, of, finalize } from 'rxjs';
import { Typeoperation } from '../../../../core/models/typeoperation.model';
import { AuthService } from '../../../../core/modules/auth';
import { LocalService } from '../../../../services/local.service';
import { PageInfoService } from '../../../../template/_metronic/layout';
import { OperationService } from '../../../services/operation.service';
import { SeancevlService } from '../../../services/seancevl.service';
import { LibrairiesService } from '../../../../services/librairies.service';

@Component({
  selector: 'app-constitutioncapital',
  standalone: false,
  templateUrl: './constitutioncapital.html',
  styleUrl: './constitutioncapital.scss'
})
export class Constitutioncapital implements OnInit, AfterViewInit, AfterContentInit, OnDestroy {
  form: FormGroup;
  listeAvisForm: any
  constitutionCapital$:any;
  currentOpcvm: any;
  currentSeance: any;
  currentUser: any;
  verificationNiveau$:any;
  operation$:any;
  downloading = false;
  downloaded = false;
  submitting = false;
  verification = false;
  verifierEtape = false;
  valider = false;
  enregistrer = false;
  verifier = false;
  confirmer = false;
  liste = false;
  submitted = false;
  confirmerGrise:boolean;
  apercuGrise:boolean;
  verifierGrise:boolean;
  opcvmIsConnected: any;
  verifierGriseAfficher:boolean;
  idOperation:any[];
  //DataTable Config
  datatableConfig: Config = {};
  dtOptions: any = {};
  dtTrigger: Subject<any> = new Subject();
  @ViewChild(DataTableDirective, {static: false}) datatableElement: DataTableDirective;
  @ViewChild('details', {read: ViewContainerRef}) detailsComponentContainer: ViewContainerRef;
  @ViewChild('mySelect') mySelect!: ElementRef<HTMLSelectElement>;
  isLoading: boolean = false;
  subscriptions: Subscription[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private authService: AuthService,
    private localStore: LocalService,
    private pageInfo: PageInfoService,
    private router: Router,
    private seanceVLService: SeancevlService,
    private librairieService: LibrairiesService,
    private operationService: OperationService,
    public renderer: Renderer2) {
    this.currentUser = this.authService.currentUserValue;
    this.currentOpcvm = this.localStore.getData("currentOpcvm");
    this.currentSeance = this.localStore.getData("currentSeance");
  }

  ngAfterViewInit(): void {
    this.dtTrigger.next(null);
    /*this.datatableElement.dtInstance.then(table => {
      console.log(table);
      this.table = table;
    });*/

  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sb => sb.unsubscribe());
  }

  ngOnInit(): void {
    const dateOuv = new Date(this.currentSeance?.dateOuverture);
    const dateSeance = new Date(this.currentSeance?.dateFermeture);
    this.form = this.fb.group({
      idSeance: [this.currentSeance?.idSeanceOpcvm?.idSeance],
      VL: [this.currentSeance?.valeurLiquidative, Validators.required],
      dateDebut: [
        new NgbDate(dateOuv.getFullYear(), dateOuv.getMonth()+1, dateOuv.getDate()), Validators.required
      ],
      dateFin: [
        new NgbDate(dateSeance.getFullYear(), dateSeance.getMonth()+1, dateSeance.getDate()), Validators.required
      ]
      ,
      dateOperation: [
        new NgbDate(dateSeance.getFullYear(), dateSeance.getMonth()+1, dateSeance.getDate()), Validators.required
      ]
    });

    this.pageInfo.updateTitle("Constitution capital");
    this.afficherConstitutionCapital()
    // this.afficherListe("l");
  }

  afficherConstitutionCapital() {
    let param={
      idOpcvm:this.currentOpcvm?.idOpcvm
    }
    this.librairieService.afficherConstitutionCapital(param).subscribe(
      (data)=>{
        this.constitutionCapital$=data.data
        console.log(this.constitutionCapital$)
        if(this.constitutionCapital$.length!==0){
          this.confirmerGrise=true
          if(this.constitutionCapital$[0].estVerifie===false)
            this.verifierGrise=false
          else
            this.verifierGrise=true
        }
        else
        {
          this.confirmerGrise=false
        }
      }
    );
  }
  genererConstitutionCapital() {
    this.valider=true
    let param={
      idOpcvm:this.currentOpcvm?.idOpcvm,
      valeurLiquidative:this.form.value.VL,
      ...this.form.value
    }
    param={
      ...param,
      dateOperation:new Date(param.dateOperation.year, param.dateOperation.month-1, param.dateOperation.day+1),
    }
    this.librairieService.genererConstitutionCapital(param).subscribe(
      (data)=>{
        this.constitutionCapital$=data.data
        console.log(this.constitutionCapital$)
        this.valider=false
      }
    );
  }
  telechargerConstitutionCapital() {
    this.verifier=true
    let param={
      idOpcvm:this.currentOpcvm?.idOpcvm,    
    }
   
    this.librairieService.telechargerVerificationConstitutionCapital
    (param).pipe(
          catchError((err) => {
            this.verifier = false;
            return of(err.message);
          }),
          finalize(() => {
            this.verifier = false;
          })
        ).subscribe((blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'verification_constitution_capital.pdf';
          a.click();
        });
  }
  enregistrerConstitutionCapital() {
    this.enregistrer=true
    let param={
      idOpcvm:this.currentOpcvm?.idOpcvm,
      valeurLiquidative:this.form.value.VL,
      ...this.form.value
    }
    param={
      ...param,
      userLogin:this.authService.currentUserValue.username,
      dateOperation:new Date(param.dateOperation.year, param.dateOperation.month-1, param.dateOperation.day+1),
    }
    this.librairieService.enregistrerConstitutionCaital(param).subscribe(
      (data)=>{
       this.afficherConstitutionCapital();
        this.enregistrer=false
      }
    );
  }
  confirmerVerificationConstitutionCapital() {
    this.confirmer=true
    let param={
      idOpcvm:this.currentOpcvm?.idOpcvm,
     userLogin:this.authService.currentUserValue.username,
    }
   
    this.librairieService.confirmerVerificationConstitutionCaital(param).subscribe(
      (data)=>{
       this.afficherConstitutionCapital();
        this.confirmer=false
        alert("Confirmation effectuée avec succès")
      }
    );
  }
  verificationEcritureNiveau1De(){
    this.verifierEtape=true
    this.operationService.etape(9,
      this.localStore.getData("currentOpcvm")?.idOpcvm)
      .pipe(
        catchError((err) => {
          this.submitted = false;
          // this.loadingService.setLoading(false);
          return of(err.message);
        }),
        finalize(() => {
          // this.submitting = false;
          // this.submitted = false;
          // this.loadingService.setLoading(false);
          // window.location.reload();
          this.verifierEtape=false
        })
      ).subscribe(
      (data)=>{
        if (data.data === "Vous pouvez passer à l'affichage des écritures")
        {
          this.verifierGriseAfficher=false

        }
        else
          this.verifierGriseAfficher=true

        alert(data.data);
        // this.downloading=false;
      }
    )
  }
  verificationNiveau1() {
    this.verification=true
    let idOpcvm = this.currentOpcvm?.idOpcvm;
    let idSeance = this.currentSeance?.idSeanceOpcvm?.idSeance;
    let param = {
      idOpcvm: idOpcvm,
      ...this.form.value
    };
    let estVerifie1:boolean=false;
    if(this.form.value.verif1==="OUI")
    {
      estVerifie1=true
    }
    param = {
      ...param,
      dateDebut: new Date(param.dateDebut.year, param.dateDebut.month-1, param.dateDebut.day+1),
      dateFin: new Date(param.dateFin.year, param.dateFin.month-1, param.dateFin.day+1),
      estVerifie1:estVerifie1,
      estVerifie2:false,
      idSeance:0,
      codeTypeOperation:"CHARGE"
    };
    this.operationService.afficherListeVerificationEritureNiveau1(param,"CHARGE").subscribe(
      (data)=>{
        this.verificationNiveau$=data.data
        console.log(this.verificationNiveau$)
        this.verification=false
        if(this.verificationNiveau$!=="")
          alert(this.verificationNiveau$)
        else
          alert("veuillez passer à la vérification niveau2")
      }
    );
  }
  apercu() {
    this.downloading=true
    let idOpcvm = this.currentOpcvm?.idOpcvm;
    let idSeance = this.currentSeance?.idSeanceOpcvm?.idSeance;
    let param = {
      idOpcvm: idOpcvm,
      ...this.form.value
    };
    let estVerifie1:boolean=false;
    if(this.form.value.verif1==="OUI")
    {
      estVerifie1=true
    }
    param = {
      ...param,
      dateDebut: new Date(param.dateDebut.year, param.dateDebut.month-1, param.dateDebut.day+1),
      dateFin: new Date(param.dateFin.year, param.dateFin.month-1, param.dateFin.day+1),
      estVerifie1:estVerifie1,
      estVerifie2:false,
      idSeance:0,
      codeTypeOperation:"CHARGE"
    };
    console.log(param)
    this.operationService.apercuVerificationEritureNiveau(param,1,"CHARGE").subscribe(
      (data)=>{
        console.log(data.data)

        console.log(this.downloading)
        // this.verificationNiveau$=data.data
      }
    );
    this.downloading=false
  }
  clotureSeance(el: HTMLElement){
    this.valider=true
    let idOpcvm = this.currentOpcvm?.idOpcvm;
    // let idSeance = this.currentSeance?.idSeanceOpcvm?.idSeance;
    // let param = {
    //   idOpcvm: idOpcvm,
    //   ...this.form.value
    // };
    // let estVerifie1:boolean=false;
    // if(this.form.value.verif1==="OUI")
    // {
    //   estVerifie1=true
    // }
    //
    // param = {
    //   ...param,
    //   dateDebut: new Date(param.dateDebut.year, param.dateDebut.month - 1, param.dateDebut.day + 1),
    //   dateFin: new Date(param.dateFin.year, param.dateFin.month - 1, param.dateFin.day + 1),
    //   estVerifie1: estVerifie1,
    //   idSeance:0,
    //   estVerifie2: false
    // }
    // console.log(param);
    // console.log(this.form.value);
    // const options = this.mySelect.nativeElement.options;
    // console.log("option=",options)
    // for (let i = 0; i < options.length; i++) {
    //   this.idOperation.push(options[i].innerHTML)
    //   // console.log(options[i].value, options[i].text);
    // }
    // console.log("idoperation=",this.idOperation)

    this.seanceVLService.clotureSeance(
      this.authService.currentUserValue?.username,this.currentOpcvm?.idOpcvm).subscribe(
      (data)=>{
        this.valider=false
        if(data.data==="Clôture effectuée avec succès"){
          alert(data.data)
          window.localStorage.removeItem("opcvmIsConnected");
          window.localStorage.removeItem("currentOpcvm");
          window.localStorage.removeItem("currentSeance");
          // this.localStore.clearData();
          this.opcvmIsConnected = null;
          this.currentOpcvm = null;
          this.authService.currentOpcvmSubject.next(null);
          this.router.navigate(['/'])
        }
        else
        {
          alert(data.data)
        }
      }
    )
    // const sb = this.operationService.afficherListeVerificationEritureListe(param)
    //   .subscribe(resp => {
    //     console.log("resp=",resp.data)
    //
    //   });

  }
  afficherListe(prefix: string) {
    if(this.liste)
      this.submitting=true

    this.liste=true
    const self = this;
    let columns: any[] = [
      {
        sortable: false,
        title: ``,
        class: 'row-details cursor-pointer text-center min-w-10px',
        render: (data: any, type: any, full: any) => {
          return `<i class="fa fa-plus"></i>`;
        },
      },
      {
        title: 'ID OP.', data: 'idOperation', render: function (data, type, row) {
          return row.idOperation;
        },
      },
      {
        title: 'ID TRANS.', data: 'idTransaction', render: function (data, type, row) {
          return row.idTransaction;
        },
      },
      {
        title: 'DATE OP.', data: 'dateOperation', render: function (data, type, row) {
          return moment(data).format('DD MMM YYYY à HH:mm:ss');
        },
      },
      {
        title: 'DATE VALEUR', data: 'dateValeur', render: function (data, type, row) {
          return moment(data).format('DD MMM YYYY à HH:mm:ss');
        },
      },
      {
        title: 'OPERATION', data: 'libelleOperation', render: function (data, type, row) {
          return row.libelleOperation || '';
        },
      }
    ];
    // self.avis.clear();
    // this.submitting=true
    this.datatableConfig = {
      processing: true,
      serverSide: true,
      ajax: (dataTablesParameters: any, callback) => {
        let idOpcvm = this.currentOpcvm?.idOpcvm;
        let idSeance = this.currentSeance?.idSeanceOpcvm?.idSeance;
        let param = {
          idOpcvm: idOpcvm,
          ...this.form.value,
          datatableParameters: dataTablesParameters
        };
        let estVerifie1:boolean=false;
        if(this.form.value.verif1==="OUI")
        {
          estVerifie1=true
        }
        let typeOperationDto=new Typeoperation();
        typeOperationDto.codeTypeOperation="CHARGE"
        if (prefix.toLowerCase() === "l") {
          param = {
            ...param,
            idSeance:0,
            dateDebut: new Date(param.dateDebut.year, param.dateDebut.month-1, param.dateDebut.day+1),
            dateFin: new Date(param.dateFin.year, param.dateFin.month-1, param.dateFin.day+1),
            estVerifie1:estVerifie1,
            estVerifie2:false,
            typeOperationDto:typeOperationDto
          };
          console.log(param);

          const sb = this.operationService.afficherListeVerificationEriture(param)
            .subscribe(resp => {
              callback(resp.data);
              // this.operation$=resp.data

              console.log(resp.data)
              if(resp.data.length==0 && this.form.value.verif1==="NON"){
                this.confirmerGrise=true
                this.apercuGrise=true
                this.verifierGrise=true
              }
              else if(resp.data.length!==0 )
              {
                if(this.form.value.verif1==="NON")
                {
                  this.confirmerGrise=false
                  this.apercuGrise=false
                  this.verifierGrise=false
                }
                else
                {
                  this.confirmerGrise=true
                  this.apercuGrise=true
                  this.verifierGrise=true
                }
              }
            });
          this.operationService.afficherListeVerificationEritureListe(param)
            .subscribe(resp => {
              this.operation$=resp.data
              console.log("operation=",this.operation$)
              this.submitting=false
            });
          this.subscriptions.push(sb);
        }
        else {
          callback({
            draw: dataTablesParameters.draw,
            recordsTotal: 1,
            recordsFiltered: 1,
            data: []
          });
        }
      },
      columns: columns,
      createdRow: function (row, data: any, dataIndex) {
        $(row).find('.row-details').on('click', (e) => {
          const existedTr = $(row).next();
          if(!(existedTr.attr("id") && existedTr.attr("id") == `detail-${data.idOperation}`)) {
            self.operationService.afficherDetailsEcriture(data.idOperation).subscribe(resp => {
              //Changer l'icône du boutton
              $(row).find("td:first").html("<i class='fa fa-minus'></i>");
              const a = self.operationService.appendDialogComponentToBody(resp.data, data.idOperation);
              const newTr = a.querySelector(`#detail-${data.idOperation}`);
              newTr.classList.add("active");
              newTr.querySelectorAll(".cell-total").forEach((value, key, parent) => {
                /*self.renderer.setStyle(value.parentElement,'backgroundColor', 'blue');
                self.renderer.setStyle(value.parentElement,'color', 'white');
                self.renderer.setStyle(value.parentElement,'fontWeight', 'bold');*/
                value.setAttribute("style", "color: white;");
                value.parentElement.setAttribute("style", "background-color:darkblue; font-weight: bold;");
              });
              $(row).after(newTr);
            });
          }
          else {
            console.log("Liste classe === ", existedTr.attr("class"));
            if(existedTr.attr("class").includes("active")) {
              $(row).find("td:first").html("<i class='fa fa-plus'></i>");
              existedTr.removeClass("active");
              existedTr.hide();
            }
            else {
              $(row).find("td:first").html("<i class='fa fa-minus'></i>");
              existedTr.addClass("active");
              existedTr.show();
            }

          }
          // self.submitting=false
          /*//Générer le composant Detail en passant le paramètre idOperation
          const componentRef = self.operationService.afficherComposantDetails(self.detailsComponentContainer, data.idOperation);
          //Récupérer l'élément detail dans la constante tableDetail
          const tableDetail = (componentRef.instance as DetailsEcritureComponent).detail?.nativeElement;
          // console.log($(row).parents('.table').find(`#detail-${data.idOperation}`));
          $(tableDetail).remove();
          //Ajouter cet élément au tableau après la ligne concernée
          $(row).after(tableDetail);
          const a = self.operationService.appendDialogComponentToBody(data.idOperation);
          console.log("Html View === ", a);*/

        });
      },
    };
    this.dtOptions = {
      ...this.dtOptions,
      ...this.datatableConfig,
    };
    this.rerender();
    // this.cdr.detectChanges();
  }

  rerender(): void {
    try {
      this.datatableElement.dtInstance.then((dtInstance: Api) => {
        dtInstance.destroy();
        this.dtTrigger.next(null);
      });
    } catch (err) {
      // console.log(err);
    }
    // this.cdr.detectChanges();
  }

  actualiser() {
    // if(this.form.value.verif1==="NON")
    //   this.confirmerGrise=false
    // else
    //   this.confirmerGrise=true
    this.confirmerGrise=true
    this.apercuGrise=true
    this.verifierGrise=true
    this.afficherListe("l");
  }
  opcvmForm(el: HTMLElement) {
    if(el.innerText.toLowerCase().includes("déconnexion"))
    {
      window.localStorage.removeItem("opcvmIsConnected");
      window.localStorage.removeItem("currentOpcvm");
      window.localStorage.removeItem("currentSeance");
      // this.localStore.clearData();
      this.opcvmIsConnected = null;
      this.currentOpcvm = null;
      this.authService.currentOpcvmSubject.next(null);
      this.router.navigate(['/'])
    }
    else
    {
      // const modalRef = this.modalService.open(ConnexionComponent, {
      //   backdrop: "static",
      //   size: "xl"
      // });
      // modalRef.componentInstance.passEntry.subscribe((receivedEntry:any) => {
      //   this.currentOpcvm = receivedEntry;
      //   // console.log("RESP === ", receivedEntry);
      // });
    }
  }

  ngAfterContentInit(): void {
    console.log("Tr === ", document.querySelector('.detail'));
  }
}
