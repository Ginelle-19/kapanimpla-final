import { CommonModule, NgFor } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserManagementService, UserList, PermissionList } from '../services/user-management.service';
import { AuthService } from '../services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-user-management-admin',
 imports: [CommonModule,
    NgFor,
    FormsModule,
  ],
  templateUrl: './user-management-admin.component.html',
  styleUrl: './user-management-admin.component.css'
})
export class UserManagementAdminComponent {
pendingSeniors: UserList[] = [];
users: UserList[] = [];
permissions: PermissionList[] = [];
showModal = false;
viewingIdMap: { [userId: number]: boolean } = {};
isIdModalOpen: boolean = false;
isSuperAdmin: boolean = false; 
modalImageSrc: string | null = null;
totalUsers: number = 0;
page: number = 1;
limit: number = 5;


newUser: UserList = {
    user_id: 0,
    permission_id: null,
    first_name: '',
    last_name: '',
    phone_number: '',
    address: '',
    username: '',
    password: null,
  };

  permission: PermissionList = {
    permission_id: 0,
    permission_name: ''
  }

  isEditing = false;
  showArchiveUserModal = false;
  editingUserId: number | null = null;
  archivedUsers: UserList[] = [];
  auditLogs: any[] = [];


  constructor(private userManagementService: UserManagementService, private authService: AuthService, private snackBar: MatSnackBar) {}

  ngOnInit() {
    this.loadUserList();
    this.loadPermissionList();
    this.loadPendingSeniorApplications();
    this.loadArchivedUsers();
    this.loadAuditLogs();
    if(this.authService.isSuperAdmin()){
      this.isSuperAdmin = true;
    }
  }

  // loadUserList() {
     
  //   this.userManagementService.getUsers().subscribe(
  //     data => {
  //     this.users = data;
  //     console.log('Loaded menu items:', data);
  //   },
  //   error => console.error('Failed to load menu items', error)
  // );
    
  // }

  loadUserList() {
  this.userManagementService.getUsers(this.page, this.limit).subscribe(
    (res: any) => {
      this.users = res.data;   //  actual user rows
      this.totalUsers = res.total; //  total count for pagination
    },
    error => {
      console.error('Failed to load users', error);
    }
  );
}

    nextPage() {
  if (this.page * this.limit < this.totalUsers) {
    this.page++;
    this.loadUserList();
  }
}

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.loadUserList();
    }
  }

  loadPermissionList() {
     
    this.userManagementService.getPermissions().subscribe(
      data => {
      this.permissions = data;
    },
    error => console.error('Failed to load permissions', error)
  );
    
  }

  addUser() {
    this.userManagementService.addUsers(this.newUser).subscribe(
      () => {
        this.loadUserList();
        this.showModal = false;
        this.newUser = { user_id: 0, permission_id: 0, first_name: '', last_name: '', phone_number: '', address:'', username:'', password:'' }; // reset
      },
      error => console.error('Failed to add user', error)
    );
  }

  editUser(user: UserList) {
  this.isEditing = true;
  this.editingUserId = user.user_id;
  this.newUser = { ...user, password:null }; // clone values into form
  this.showModal = true;
}

updateUser() {
  const payload: any = {
    ...this.newUser,
    user_id: this.editingUserId!
  };

  if (!this.newUser.password) {
    delete payload.password; //  don’t send password if blank
  }

  this.userManagementService.updateUsers(this.editingUserId!, payload).subscribe(
    () => {
      this.loadUserList();
      this.resetModal();
    },
    error => console.error('Failed to update user', error)
  );
}

cancelModal() {
  this.resetModal();
}

resetModal() {
  this.showModal = false;
  this.isEditing = false;
  this.editingUserId = null;
  this.newUser = { user_id: 0, permission_id: 0, first_name: '', last_name: '', phone_number: '', address:'', username:'', password:'' }; // reset
}

   
deleteUser(user: UserList) {
  if (confirm(`Are you sure you want to archive "${user.first_name}"?`)) {
    this.userManagementService.deleteUsers(user.user_id).subscribe(() => {
      this.loadUserList(); 
    }, error => console.error('Delete failed', error));
  }
}

loadPendingSeniorApplications() {
  this.userManagementService.getPendingSeniorApplications().subscribe(
    data => {
      this.pendingSeniors = data;
    },
    error => console.error('Failed to load pending seniors', error)
  );
}

toggleViewId(userId: number): void {
  this.viewingIdMap[userId] = !this.viewingIdMap[userId];
}

openIdModal(imageSrc: string): void {
  this.modalImageSrc = imageSrc;
  this.isIdModalOpen = true;
}

closeIdModal(): void {
  this.isIdModalOpen = false;
  this.modalImageSrc = null;
}

approveSenior(userId: number) {
  this.userManagementService.approveSeniorApplication(userId, true).subscribe({
    next: () => {
      // Update that user's status in the users list
      const user = this.users.find(u => u.user_id === userId);
      if (user) {
        user.senior_citizen = true;
        user.senior_application_pending = false;
      }

      // Also remove from pending list if needed
      this.pendingSeniors = this.pendingSeniors.filter(user => user.user_id !== userId);
    },
    error: (err) => {
      console.error('Error approving senior:', err);
    }
  });
}


rejectSenior(userId: number) {
  this.userManagementService.approveSeniorApplication(userId, false).subscribe({
    next: () => {
      this.pendingSeniors = this.pendingSeniors.filter(user => user.user_id !== userId);
    },
    error: (err) => {
      console.error('Error rejecting senior:', err);
    }
  });
}

  openUserArchive() {
    this.showArchiveUserModal = true;
    this.loadArchivedUsers();
  }

    closeUserArchive() {
    this.showArchiveUserModal = false;
  }

      loadArchivedUsers() {
    this.userManagementService.getArchivedUsers().subscribe({
      next: (data) => {
        this.archivedUsers = data;
      },
      error: (err) => console.error('Failed to load archived items', err)
    });
  }

    restoreUser(user: UserList) {
      this.userManagementService.restoreUser(user.user_id).subscribe({
        next: () => {
          this.showSnack('User restored successfully!');
          this.loadArchivedUsers();
          this.loadUserList(); // refresh active table
        },
        error: (err) => console.error('Restore failed', err)
      });
    }

    private showSnack(message: string) {
  this.snackBar.open(message, 'Close', {
    duration: 3000,
    horizontalPosition: 'center',
    verticalPosition: 'top',
    panelClass: ['error-snackbar'] 
  });
}

loadAuditLogs() {
  this.userManagementService.getAuditLogs().subscribe({
    next: (data) => {
      this.auditLogs = data;
    },
    error: (err) => console.error('Failed to load audit logs', err)
  });
}


}
