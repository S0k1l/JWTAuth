import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

export const roleGuard: CanActivateFn = (route, state) => {
  const roles = route.data["roles"] as string[];
  const authServise = inject(AuthService);
  const matSnakBar = inject(MatSnackBar);
  const router = inject(Router);
  const userRoles = authServise.getRoles();

  if(!authServise.isLoggedIn()){
    router.navigate(["/login"]);
    matSnakBar.open("You must log in to view this page", "Ok", {
      duration: 5000,
    })

    return false;
  }

  if(roles.some((role) => userRoles?.includes(role))) return true;

  router.navigate(["/"]);

  matSnakBar.open("You do not have permission to view this page", "Ok", {
    duration: 5000,
  })

  return false;
};
