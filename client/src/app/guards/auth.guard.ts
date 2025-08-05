import { Inject, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const matSnackBar = inject(MatSnackBar);
  const authServise = inject(AuthService)
  const router = inject(Router)

  if(authServise.isLoggedIn()){
    return true;
  }

  router.navigate(["/"]);

  matSnackBar.open("You must be logged in to view this page", "Ok", {
    duration: 5000,
  })
  
  return false;
};
