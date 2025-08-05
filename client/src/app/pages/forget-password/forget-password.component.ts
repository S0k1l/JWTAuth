import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [FormsModule, MatSnackBarModule, MatIconModule],
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.css']
})
export class ForgetPasswordComponent {
  email!: string;
  showEmail = false;
  isSubmitting = false;

  constructor(private authService: AuthService, private matSnackBar: MatSnackBar) {}

  forgotPassword() {
    this.isSubmitting = true;
    this.authService.forgotPassword(this.email).subscribe({
      next: (response: any) => {
        this.matSnackBar.open(response.message, "Close", {
          duration: 5000,
        });
        this.showEmail = response.isSuccess;
      },
      error: (error: HttpErrorResponse) => {
        this.matSnackBar.open(error.message, "Close", {
          duration: 5000,
        });
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }
}
