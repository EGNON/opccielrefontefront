import {
  AfterContentInit,
  AfterViewInit, ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit, Renderer2,
  ViewChild,
  ViewContainerRef
} from '@angular/core';
import {FormArray, FormBuilder, FormGroup} from "@angular/forms";
import {Api, Config} from "datatables.net";
import {of, Subject, Subscription} from "rxjs";
import {DataTableDirective} from "angular-datatables";
import {AuthService} from "../../../../core/modules/auth";
import {OperationextournevdeService} from "../../../services/operationextournevde.service";
import {OperationdifferenceestimationService} from "../../../services/operationdifferenceestimation.service";
import {SeanceopcvmService} from "../../../services/seanceopcvm.service";
import {LocalService} from "../../../../services/local.service";
import {NgbDate} from "@ng-bootstrap/ng-bootstrap";
import {catchError, finalize} from "rxjs/operators";
import {PostecomptableseanceopcvmService} from "../../../services/postecomptableseanceopcvm.service";
import {OperationService} from "../../../services/operation.service";
import {Opcvm} from "../../../../core/models/opcvm";
import {Operationchargeaetaler} from "../../../models/operationchargeaetaler.model";
import {Postecomptableseanceopcvm} from "../../../models/postecomptableseanceopcvm.model";
import {Plan} from "../../../../core/models/plan.model";
import {Route, Router} from "@angular/router";
import * as XLSX from 'xlsx-js-style';
import { saveAs } from 'file-saver';
@Component({
    selector: 'app-valorisationcodepostecompotable',
    templateUrl: './valorisationcodepostecompotable.component.html',
    styleUrl: './valorisationcodepostecompotable.component.scss',
    standalone: false
})
export class ValorisationcodepostecompotableComponent implements OnInit, AfterViewInit, AfterContentInit, OnDestroy {
  form: FormGroup;
  listeAvisForm: any
  opcvm: Opcvm
  boutonGrise:boolean

  currentOpcvm: any;
  currentSeance: any;
  currentUser: any;
  posteComptableSeanceOpcvm$: any;
  posteComptableSeanceOpcvm: Postecomptableseanceopcvm;
  posteComptableSeanceOpcvmTab: Postecomptableseanceopcvm[];

  downloading = false;
  downloaded = false;
  submitting = false;
  seance : any;
  idSeance : number;
  nbreLigne : number;
  idOpcvm: number;
  submitted = false;
  public seanceSettings = {};

  //DataTable Config
  datatableConfig: Config = {};
  datatableConfigVDE: Config = {};
  dtOptions: any = {};
  dtOptionsVDE: any = {};
  dtTrigger: Subject<any> = new Subject();
  dtTriggerVDE: Subject<any> = new Subject();
  @ViewChild(DataTableDirective, {static: false}) datatableElement: DataTableDirective;
  @ViewChild(DataTableDirective, {static: false}) datatableElementVDE: DataTableDirective;
  @ViewChild('details', {read: ViewContainerRef}) detailsComponentContainer: ViewContainerRef;
  vde:boolean;
  vna:boolean;
  desactiveBouton:boolean;
  isLoading: boolean = false;
  subscriptions: Subscription[] = [];


  constructor(
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private authService: AuthService,
    private operationService: OperationService,
    private posteComptableSeanceOpcvmService: PostecomptableseanceopcvmService,
    private seanceOpcvmService: SeanceopcvmService,
    private localStore: LocalService,
    private router: Router,
    public renderer: Renderer2) {
    this.currentUser = this.authService.currentUserValue;
    this.currentOpcvm = this.localStore.getData("currentOpcvm");
    this.currentSeance = this.localStore.getData("currentSeance");
  }

  ngAfterViewInit(): void {
    if(!this.vde)
      this.dtTrigger.next(null);
    else
      this.dtTriggerVDE.next(null);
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
      seance: [null],
      dateOperation: [new NgbDate(dateSeance.getFullYear(),dateSeance.getMonth()+1,dateSeance.getDate())],
      sous: this.fb.array([this.createListeForm()]),
    });
    this.seanceSettings = {
      singleSelection: true,
      idField: 'idSeance',
      textField: 'libelleSeance',
      enableCheckAll: false,
      selectAllText: 'Sélectionnez tous',
      unSelectAllText: 'Ne pas tout sélectionné',
      allowSearchFilter: true,
      limitSelection: -1,
      clearSearchFilter: true,
      maxHeight: 197,
      itemsShowLimit: 3,
      searchPlaceholderText: 'Rechercher un élément',
      noDataAvailablePlaceholderText: 'Aucune donnée à afficher',
      closeDropDownOnSelection: false,
      showSelectedItemsAtTop: false,
      defaultOpen: false,
    };
    this.boutonGrise=true
    this.afficherSeance();
    // this.afficherListe()
    // this.afficherListe("l");
  }

exportToExcel(): void {
this.downloading=true;
  const dataToExport = this.posteComptableSeanceOpcvm$.map(obj => ({
    Code: obj.codePosteComptable,
    Libelle: obj.libellePosteComptable,
    Formule: obj.formuleSysteme,
    Valeur: obj.valeur,
    //CodePlan: obj.plan ? obj.plan.codePlan : ''
  }));

  const worksheet: XLSX.WorkSheet =
      XLSX.utils.json_to_sheet(dataToExport);

  const workbook: XLSX.WorkBook = {
    Sheets: { 'Postes Comptables': worksheet },
    SheetNames: ['Postes Comptables']
  };

  const excelBuffer: any =
      XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

  const blob: Blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });

  saveAs(blob, 'poste_comptable.xlsx');
  this.downloading=false
}
exportExcel() {
    this.downloading=true
    // 1️⃣ Définir les entêtes
    const headers = ['Code','Libelle','Formule','Valeur'];
    let idOpcvm = this.currentOpcvm?.idOpcvm;
    let param = {
      idOpcvm: idOpcvm,
      ...this.form.value,
    };

    
        const exportData =this.posteComptableSeanceOpcvm$.map(item => ({
          Code: item.codePosteComptable,
          Libelle: item.libellePosteComptable,
          Formule: item.formuleSysteme,
          Valeur: item.valeur,
        }));

        // // 3️⃣ Convertir en feuille Excel
        // const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData, { header: headers });

        // // 4️⃣ Créer le classeur
        // const wb: XLSX.WorkBook = { Sheets: { 'Données': ws }, SheetNames: ['Données'] };

        // // 5️⃣ Exporter
        // const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        // const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        // saveAs(blob, 'portefeuille.xlsx');
        // this.export=false
         // 1. Créer la feuille Excel
                const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(
                  exportData,
                  { header: headers }
                );
        
                // 2. Définir la largeur des colonnes
                ws['!cols'] = [
                  { wch: 10 }, // Code
                  { wch: 100 }, // LIBELLE
                  { wch: 80 }, // Formule.
                  { wch: 22 }, // Valeur
                 
                ];
        
                // 3. Définir les bordures et les styles
                const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
        
                for (let row = range.s.r; row <= range.e.r; row++) {
                  for (let col = range.s.c; col <= range.e.c; col++) {
                    const cellAddress = XLSX.utils.encode_cell({
                      r: row,
                      c: col
                    });
        
                    const cell = ws[cellAddress];
        
                    if (!cell) continue;
        
                    if (row === 0) {
                      // En-tête
                      cell.s = {
                        font: {
                          name: 'Verdana',
                          sz: 10,
                          bold: true,
                          color: { rgb: '2B2C3C' }
                        },
                        fill: {
                          patternType: 'solid',
                          fgColor: { rgb: 'D9EAF7' }
                        },
                        alignment: {
                          horizontal: 'center',
                          vertical: 'center',
                          wrapText: true
                        },
                        border: {
                          top: {
                            style: 'thin',
                            color: { rgb: 'A6B9C9' }
                          },
                          bottom: {
                            style: 'thin',
                            color: { rgb: 'A6B9C9' }
                          },
                          left: {
                            style: 'thin',
                            color: { rgb: 'D0DCE5' }
                          },
                          right: {
                            style: 'thin',
                            color: { rgb: 'D0DCE5' }
                          }
                        }
                      };
                    } else {
                      // Lignes de données : alternance blanc et bleu clair
                      const couleurFond = row % 2 === 0
                        ? 'E5F5FF'
                        : 'FFFFFF';
        
                      cell.s = {
                        font: {
                          name: 'Verdana',
                          sz: 10,
                          color: { rgb: '000000' }
                        },
                        fill: {
                          patternType: 'solid',
                          fgColor: { rgb: couleurFond }
                        },
                        alignment: {
                          horizontal: col <= 2 ? 'left' : 'right',
                          vertical: 'center'
                        },
                        border: {
                          bottom: {
                            style: 'thin',
                            color: { rgb: 'DCEAF2' }
                          },
                          left: {
                            style: 'thin',
                            color: { rgb: 'E1E8ED' }
                          },
                          right: {
                            style: 'thin',
                            color: { rgb: 'E1E8ED' }
                          }
                        }
                      };
        
                      // Format numérique pour les colonnes de montants
                      if (col >= 2) {
                        cell.z = '#,##0.00';
                      }
                    }
                  }
                }
        
                // 4. Hauteur des lignes
                ws['!rows'] = [
                  { hpt: 28 },
                  ...Array.from(
                    { length: Math.max(0, range.e.r) },
                    () => ({ hpt: 20 })
                  )
                ];
        
                // 5. Créer le classeur Excel
                const wb: XLSX.WorkBook = XLSX.utils.book_new();
        
                XLSX.utils.book_append_sheet(wb, ws, 'Valorisation');
        
                // 6. Générer le fichier Excel
                const excelBuffer = XLSX.write(wb, {
                  bookType: 'xlsx',
                  type: 'array'
                });
        
                const blob = new Blob(
                  [excelBuffer],
                  { type: 'application/octet-stream' }
                );
        
                saveAs(blob, 'valorisation_code_poste.xlsx');
        
                this.downloading = false;
              
          
      
    
    // 2️⃣ Mapper les données avec les entêtes

  }
  afficherListe() {
    this.submitting=true
    let idOpcvm = this.currentOpcvm?.idOpcvm;
    this.operationService.etape(5,idOpcvm).subscribe(
      (data)=>{
        if(data.data!=="Vous pouvez passer à l'affichage des écritures") {
          alert("Les étapes suivantes n'ont pas encore été faites:" + data.data)
          this.submitting=false
          return;
        }

        let idSeance = this.idSeance-1
        let dateOperation=new Date()
        if(this.form.controls.dateOperation.value)
        {
          dateOperation = new Date(
            this.form.controls.dateOperation.value.year,
            this.form.controls.dateOperation.value.month-1,
            this.form.controls.dateOperation.value.day+1);
        }
        let param = {
          idOpcvm: idOpcvm,
          idSeance:this.idSeance,
          dateOperation:dateOperation,
          niveau:this.idSeance===0?5:11
        };

        this.posteComptableSeanceOpcvmService.afficherListe(param).subscribe(
          (data)=>{
            this.posteComptableSeanceOpcvm$=data.data
            // console.log(this.posteComptableSeanceOpcvm$)
            const data2 =data.data;

            // console.log(data.message)
            if(data.message==="Liste des postes comptables enregistrés")
              this.boutonGrise=true
            else
              this.boutonGrise=false

            if (data2 !== undefined && typeof data2 === 'string') {
              const parts = data2.split('.');
              if (parts.length === 2) {
                alert("Les étapes suivantes n'ont pas encore été faites:"+parts[0]);
              }
            }
            this.submitting=false
          }
        )
      }
    )


  }
  get sous(): FormArray {
    return <FormArray>this.form.get('sous');
  }
  ajouterFormControl(elt: any, fieldName: string, fieldValue: any, validators: any[] = []) {
    elt.addControl(fieldName, this.fb.control(fieldValue, validators));
  }
  createListeForm() {
    return this.fb.group({});
  }
  generer() {
    this.vde=false
    this.vna=true
    console.log(this.vde)
    const self = this;
    let columns: any[] = [

      {
        title: 'ID', data: 'idTitre', render: function (data, type, row) {
          return row.titre.idTitre;
        },
      },
      {
        title: 'Symbole.', data: 'symbol', render: function (data, type, row) {
          return row.titre.symbolTitre;
        },
      },
      {
        title: 'VDE COURS.', data: 'valeurVDECours', render: function (data, type, row) {
          return row.valeurVDECours;
        },
      },
      {
        title: 'VDE INTERET', data: 'valeurVDEInteret', render: function (data, type, row) {
          return row.valeurVDEInteret
        },
      }
    ];
    // self.avis.clear();
    this.datatableConfig = {
      processing: true,
      serverSide: true,
      ajax: (dataTablesParameters: any, callback) => {
        let idOpcvm = this.currentOpcvm?.idOpcvm;
        // let idSeance = this.form.value.seance===null?0:this.form.value.seance.idSeance
        let param = {
          idOpcvm: idOpcvm,
          idSeance:this.idSeance-1,
          datatableParameters: dataTablesParameters
        };


        console.log(param);
        // const sb = this.operationDifferenceEstimationService.afficherTous(param)
        //   .subscribe(resp => {
        //     callback(resp.data);
        //     console.log(resp.data)
        //   });
        // this.subscriptions.push(sb);

      },
      columns: columns,
      createdRow: function (row, data: any, dataIndex) {


      }
    };
    this.dtOptions = {
      ...this.dtOptions,
      ...this.datatableConfig,
    };
    this.rerender();
    // this.cdr.detectChanges();
  }
  afficherSeance(){
    this.seanceOpcvmService.listeSeanceOpcvmDesc(this.localStore.getData("currentOpcvm")?.idOpcvm).subscribe(
      (data)=>{
        this.seance=data.data
      }
    )
  }
  public onFilterChange(item: any) {
    // console.log('onFilterChange', item);
  }
  public onDropDownClose(item: any) {
    // console.log('onDropDownClose', item);
  }

  public onItemSelect(item: any) {
    this.idSeance=item.idSeance
    this.idOpcvm=this.localStore.getData("currentOpcvm")?.idOpcvm
    // this.afficherListe()

  }
  public onDeSelect(item: any) {
    this.idSeance=-1
    this.idOpcvm=this.localStore.getData("currentOpcvm")?.idOpcvm
    // this.afficherListe()
  }

  public onSelectAll(items: any) {
    // console.log('onSelectAll', items);
  }
  public onDeSelectAll(items: any) {
    // console.log('onDeSelectAll', items);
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
  rerenderVDE(): void {
    try {
      this.datatableElementVDE.dtInstance.then((dtInstance: Api) => {
        dtInstance.destroy();
        this.dtTriggerVDE.next(null);
      });
    } catch (err) {
      // console.log(err);
    }
    // this.cdr.detectChanges();
  }

  actualiser() {
    this.afficherListe();
  }

  ngAfterContentInit(): void {
    console.log("Tr === ", document.querySelector('.detail'));
  }
  save() {
    // return;
    // this.submitting = true;
    this.nbreLigne = document.getElementById("table_codeposte").getElementsByTagName('tr').length;//[0].getElementsByTagName('td').length;
    if(this.nbreLigne===1){
      alert("Aucune donnée dans le tableau")
      return
    }
    console.log(this.nbreLigne)
    // this.loadingService.setLoading(true)
    this.submitted=true
    let i: number = 1;
    let dateOperation: any;

    if(this.form.controls.dateOperation.value)
    {
      dateOperation = new Date(
        this.form.controls.dateOperation.value.year,
        this.form.controls.dateOperation.value.month-1,
        this.form.controls.dateOperation.value.day);
     }
    this.opcvm=new Opcvm();
    this.opcvm.idOpcvm=this.localStore.getData("currentOpcvm").idOpcvm
    //        console.log(this.nbreLigne);
    this.posteComptableSeanceOpcvmTab=[]

    for (i === 1; i < this.nbreLigne; i++) {
      console.log("i=",i)
      this.posteComptableSeanceOpcvm=new Postecomptableseanceopcvm();
      this.posteComptableSeanceOpcvm.opcvm=this.opcvm
      this.posteComptableSeanceOpcvm.idSeance=this.idSeance+1
      this.posteComptableSeanceOpcvm.dateValeur =dateOperation;
      this.posteComptableSeanceOpcvm.codePosteComptable=document.getElementById("table_codeposte").getElementsByTagName('tr')[i].cells[0].innerHTML.trim()
      this.posteComptableSeanceOpcvm.plan=new Plan();
      this.posteComptableSeanceOpcvm.plan.codePlan=document.getElementById("table_codeposte").getElementsByTagName('tr')[i].cells[4].innerHTML.trim()

      this.posteComptableSeanceOpcvm.valeur=Number(document.getElementById("table_codeposte").getElementsByTagName('tr')[i].cells[3].innerHTML.trim())
      this.posteComptableSeanceOpcvm.formuleSysteme=(document.getElementById("table_codeposte").getElementsByTagName('tr')[i].cells[2].innerHTML.trim())

      this.posteComptableSeanceOpcvm.userLogin =this.authService.currentUserValue?.username

      // @ts-ignore
      this.posteComptableSeanceOpcvmTab.push(this.posteComptableSeanceOpcvm);
    }
    console.log(this.posteComptableSeanceOpcvmTab)

    this.posteComptableSeanceOpcvmService.creer(this.posteComptableSeanceOpcvmTab)
      .subscribe(
        {
          next: (value) => {
            let currentUrl = this.router.url;
            this.router.navigateByUrl('/', {skipLocationChange: true}).then(() => {
              this.router.navigate([currentUrl]);
              this.submitted=false
            });
          },
          error: err => {

          }
        }
      )

  }
}

