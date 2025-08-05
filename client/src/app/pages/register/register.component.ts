import { Component, OnInit, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { RoleService } from '../../services/role.service';
import { Observable } from 'rxjs';
import { Role } from '../../interfaces/role';
import { AsyncPipe } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';
import { ValidationError } from '../../interfaces/validation-error';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    MatInputModule,
    ReactiveFormsModule,
    MatIconModule, 
    MatSelectModule, 
    MatCheckboxModule, 
    RouterLink,
    AsyncPipe,
    MatSnackBarModule,
    ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent  {
  matSnackBar = inject(MatSnackBar)
  roleService = inject(RoleService);
  authService = inject(AuthService);
  roles$!: Observable<Role[]>;
  hide = true;
  fb = inject(FormBuilder);
  registerForm!:FormGroup;
  router = inject(Router);
  errors!: ValidationError[];

  register(){
    this.authService.register(this.registerForm.value).subscribe({
      next: (response)=>{
        console.log(response);

        this.matSnackBar.open(response.message,'Close',{
          duration: 5000,
          horizontalPosition: 'center',
        })
        this.router.navigate(['/login']);
      },
      error: (err:HttpErrorResponse)=>{
        if(err.status === 400){
          this.errors = err!.error;
          this.matSnackBar.open('Validation error','Close',{
            duration: 5000,
            horizontalPosition: 'center',
          })
        }
      },
      complete: ()=> console.log('Registrarion success')
    });
  }

  ngOnInit(): void {
    this.registerForm =this.fb.group({
      email: ['',[Validators.required, Validators.email]],
      password: ['', Validators.required],
      fullName: ['', Validators.required],
      roles: [''],
      confirmPassword: ['', Validators.required],
    },
    {
      validator: this.passwordMatchValidator,
    })

    this.roles$ = this.roleService.getRoles();
  }

  private passwordMatchValidator(control:AbstractControl):{[key:string]:boolean} | null{
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if(password !== confirmPassword){
      return {'passwordMismatch': true}
    }
    return null;
  }
}
