import {Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Observable, Subscription, tap} from "rxjs";
import {Opcvm} from "../../../../models/opcvm";
import {TypeAffectationVlService} from "../../../../services/type-affectation-vl.service";
import {map} from "rxjs/operators";
import {NgbDate} from "@ng-bootstrap/ng-bootstrap";

@Component({
    selector: 'app-step2',
    templateUrl: './step2.component.html',
    styleUrl: './step2.component.scss',
    standalone: false
})
export class Step2Component implements OnInit, OnDestroy{
  @Input('updateParentModel') updateParentModel: (
    part: Partial<Opcvm>,
    isFormValid: boolean
  ) => void;
  form: FormGroup;
  @Input() defaultValues: Partial<Opcvm>;

  private unsubscribe: Subscription[] = [];

  typeAffectation$: Observable<any>;

  constructor(
    private fb: FormBuilder,
    private typeAffectationService: TypeAffectationVlService) {}

  ngOnInit() {
    console.log("default values",this.defaultValues)
    this.initForm();
    console.log("form avant=",this.form.value)
    this.updateParentModel({}, this.checkForm());
    console.log("form après=",this.form.value)
    this.typeAffectation$ = this.getAllTypeAffectation().pipe(
      map(resp => resp.data)
    );
  }

  initForm() {
    let dateDebExo = new Date(this.defaultValues.debutExerciceActuelOpcvm);
    this.form = this.fb.group({
      dureeMinimalPlacement: [
        this.defaultValues.dureeMinimalPlacement,
        [Validators.required],
      ],
      uniteDureeMinimalPlacement: [this.defaultValues.uniteDureeMinimalPlacement!==null &&
        this.defaultValues.uniteDureeMinimalPlacement!==undefined
        ?this.defaultValues.uniteDureeMinimalPlacement.trim():null, [Validators.required]],
      valeurMinimalPlacement: [this.defaultValues.valeurMinimalPlacement, [Validators.required]],
      typeAffectationTitre: [this.defaultValues.typeAffectationTitre, [Validators.required]],
      periodiciteCalculValeurLiquidativeOpcvm: [
        this.defaultValues.periodiciteCalculValeurLiquidativeOpcvm,
        [Validators.required]
      ],
      unitePeriodiciteCalculValeurLiquidative: [
        this.defaultValues.unitePeriodiciteCalculValeurLiquidative!==null &&
        this.defaultValues.unitePeriodiciteCalculValeurLiquidative!==undefined
        ?this.defaultValues.unitePeriodiciteCalculValeurLiquidative.trim():null,
        [Validators.required]
      ],
      debutExerciceActuelOpcvm: [new NgbDate(dateDebExo.getFullYear(), dateDebExo.getMonth()+1, dateDebExo.getDate())],
      finExerciceActuelOpcvm: [new NgbDate(dateDebExo.getFullYear(), dateDebExo.getMonth()+1, dateDebExo.getDate())],
      tauxTAF: [this.defaultValues.tauxTAF!==null && this.defaultValues.tauxTAF!==undefined
        ?this.defaultValues.tauxTAF.toString():'0'],
      appliqueeTAF: [this.defaultValues.appliqueeTAF],
      appliqueeTVA: [this.defaultValues.appliqueeTVA],
      tauxRetrocessionSouscription: [this.defaultValues.tauxRetrocessionSouscription!==null && this.defaultValues.tauxRetrocessionSouscription!==undefined
        ?this.defaultValues.tauxRetrocessionSouscription.toString():'0', [Validators.required]],
      tauxRetrocessionRachat: [this.defaultValues.tauxRetrocessionRachat!==null && this.defaultValues.tauxRetrocessionRachat!==undefined
        ?this.defaultValues.tauxRetrocessionRachat.toString():'0', [Validators.required]],
      tauxCommissionSouscription: [this.defaultValues.tauxCommissionSouscription!==null && this.defaultValues.tauxCommissionSouscription!==undefined
        ?this.defaultValues.tauxCommissionSouscription.toString():'0', [Validators.required]],
      tauxCommissionRachat: [this.defaultValues.tauxCommissionRachat!==null && this.defaultValues.tauxCommissionRachat!==undefined
        ?this.defaultValues.tauxCommissionRachat.toString():'0', [Validators.required]],
      visaNoteInformation: [this.defaultValues.visaNoteInformation, [Validators.required]],
    });

    const formChangesSubscr = this.form.valueChanges.subscribe((val) => {
      this.updateParentModel(val, this.checkForm());
    });
    this.unsubscribe.push(formChangesSubscr);
  }

  checkForm() {
    // return !this.form.get('accountName')?.hasError('required');
    return this.form.valid;
  }
  // ngOnChanges(changes: SimpleChanges): void {
  // if (changes['defaultValues'] && this.defaultValues) {
  //   this.initForm();

  //   this.updateParentModel(this.form.value, this.checkForm());
  // }
// }     
  getAllTypeAffectation() {
    return this.typeAffectationService.get();
  }

  ngOnDestroy() {
    this.unsubscribe.forEach((sb) => sb.unsubscribe());
  }
}
