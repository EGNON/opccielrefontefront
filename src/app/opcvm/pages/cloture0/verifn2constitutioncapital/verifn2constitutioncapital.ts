import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { catchError, of, finalize } from 'rxjs';
import { AuthService } from '../../../../core/modules/auth';
import { LibrairiesService } from '../../../../services/librairies.service';
import { LocalService } from '../../../../services/local.service';
import { OperationChargeEtalerService } from '../../../services/operation-charge-etaler.service';
import { OperationService } from '../../../services/operation.service';

@Component({
  selector: 'app-verifn2constitutioncapital',
  standalone: false,
  templateUrl: './verifn2constitutioncapital.html',
  styleUrl: './verifn2constitutioncapital.scss'
})
export class Verifn2constitutioncapital implements OnInit{
  currentSeance: any;
  downloading: boolean;
  submitted: boolean;
  entityForm: FormGroup;
  idSeance : number;
  currentOpcvm: any;
  currentUser: any;
  constructor(
    private localStore: LocalService,
    private authService: AuthService,
    private fb: FormBuilder,
    public operationService:OperationService,
    public librairieService:LibrairiesService,
    public operationChargeAEtaler:OperationChargeEtalerService,) {
    this.currentUser = this.authService.currentUserValue;
    this.currentOpcvm = this.localStore.getData("currentOpcvm");
    this.currentSeance = this.localStore.getData("currentSeance");
  }
  ngOnInit(): void {
    this.entityForm = this.fb.group(
      {
        estEnCloture:[null,Validators.required],
      }
    );
    this.idSeance=this.currentSeance?.idSeanceOpcvm.idSeance
    this.downloading=false;
  }
  close() {
    // this.dialogRef.close();
  }
  verificationNiveau2CP(){
    this.downloading=true
    let param={
      idSeance:0,
      idOpcvm:this.localStore.getData("currentOpcvm")?.idOpcvm,
      estVerifie:true,
      estVerifie1:true,
      estVerifie2:false,
      niveau:4,
      niv:2
    }
    this.librairieService.verifierConstitutionCapitalN1N2(param)
      .pipe(
    catchError((err) => {
      this.downloading = false;
      alert("Erreur serveur");
      return of(null);
    }),
    finalize(() => {
      this.downloading = false;
    })
  ).subscribe((response: any) => {

    if (!response) return;

    const contentType = response.headers.get('content-type');

    // ✅ Si c'est un PDF → téléchargement
    if (contentType === 'application/pdf') {

      const blob = new Blob([response.body], { type: 'application/pdf' });
      const fileURL = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = fileURL;
      a.download = 'verification_niveau2_constitution_capital.pdf';
      a.click();

      window.URL.revokeObjectURL(fileURL);

    } 
    // ✅ Sinon → message texte
    else {
      const reader = new FileReader();
      reader.onload = () => {
        alert(reader.result);
      };
      reader.readAsText(response.body);
    }

  });
  }

   verificationNiveau2CPFinal(){
    this.downloading=true
    let param={
      idSeance:0,
      idOpcvm:this.localStore.getData("currentOpcvm")?.idOpcvm,
      estVerifie:true,
      estVerifie1:true,
      estVerifie2:true,
      niveau:4,
      niv:2
    }
    this.librairieService.verifierConstitutionCapitalN1N2(param)
      .pipe(
    catchError((err) => {
      this.downloading = false;
      alert("Erreur serveur");
      return of(null);
    }),
    finalize(() => {
      this.downloading = false;
      window.location.reload();
    })
  ).subscribe((response: any) => {

    if (!response) return;

    const contentType = response.headers.get('content-type');

    // ✅ Si c'est un PDF → téléchargement
    if (contentType === 'application/pdf') {

      const blob = new Blob([response.body], { type: 'application/pdf' });
      const fileURL = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = fileURL;
      a.download = 'verification_niveau2_constitution_capital_final.pdf';
      a.click();

      window.URL.revokeObjectURL(fileURL);

    } 
    // ✅ Sinon → message texte
    else {
      const reader = new FileReader();
      reader.onload = () => {
        alert(reader.result);
      };
      reader.readAsText(response.body);
    }

  });
  }

  save() {
    // return;
    // this.submitting = true;
    this.submitted = true;
    // this.loadingService.setLoading(true);


    let param = {
      idOpcvm: this.currentOpcvm?.idOpcvm,
      idSeance:this.idSeance,
      userLogin1:this.currentUser?.username,
      niveau:2
    };
    // console.log(this.form.value.sous)
    this.librairieService.validerNiveauN1N2ConstitutionCaital(param)
      .pipe(
        catchError((err) => {
          this.submitted = false;
          // this.loadingService.setLoading(false);
          return of(err.message);
        }),
        finalize(() => {
          // this.submitting = false;
          this.submitted = false;
          // this.loadingService.setLoading(false);
          this.verificationNiveau2CPFinal();
        })
      )
      .subscribe(value => {
        alert(value.data)
        // console.log("C'est le résultat === ", value);
      });
  }
}
