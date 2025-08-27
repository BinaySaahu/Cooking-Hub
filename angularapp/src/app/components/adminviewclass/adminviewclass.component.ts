import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CookingClassService } from '../../services/cooking-class.service';
import { CookingClass } from '../../models/cooking-class.model';
import Swal from 'sweetalert2';
import { ColDef } from 'ag-grid-community';

@Component({
  selector: 'app-adminviewclass',
  templateUrl: './adminviewclass.component.html',
  styleUrls: ['./adminviewclass.component.css']
})
export class AdminviewclassComponent implements OnInit {
  cookingClasses: CookingClass[] = [];
  filteredClasses: CookingClass[] = [];
  searchTerm: string = '';
  selectedClass: CookingClass | null = null;
  loading: boolean = true;
  error: string = '';
  showDeleteModal: boolean = false;

  columnDefs: ColDef[] = [
    { headerName: 'Class Name', field: 'className' },
    { headerName: 'Chef Name', field: 'chefName' },
    { headerName: 'Location', field: 'location' },
    { headerName: 'Duration (hours)', field: 'durationInHours' },
    { headerName: 'Fee', field: 'fee' },
    { headerName: 'Skill Level', field: 'skillLevel' },
    {
      headerName: 'Actions',
      cellRenderer: (params: any) => {

        return `
<div class="flex gap-2 items-center h-full">
  <button class="edit-btn bg-teal-600 hover:bg-teal-700 text-white text-xs px-3 py-1 rounded shadow" data-action="edit">
    Edit
  </button>
  <button class="delete-btn bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1 rounded shadow" data-action="delete">
    Delete
  </button>
</div>
`;

      },
      suppressMenu: true
    }
  ];



  rowData: any[] = [];

  constructor(
    private cookingClassService: CookingClassService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadCookingClasses();
  }

  loadCookingClasses(): void {
    this.loading = true;
    this.cookingClassService.getAllCookingClasses().subscribe(
      classes => {
        this.cookingClasses = classes;
        this.filteredClasses = classes;
        this.rowData = classes;
        this.loading = false;
      },
      error => {
        console.error('Error loading cooking classes:', error);
        this.error = 'Failed to load cooking classes. Please try again later.';
        this.loading = false;
      }
    );
  }

  onCellClicked(event: any): void {
    const action = event.event.target.dataset.action;
    if (action === 'edit') {
      this.editClass(event.data.cookingClassId);
    } else if (action === 'delete') {
      this.confirmDelete(event.data);
    }
  }

  search(): void {
    const term = this.searchTerm.toLowerCase();
    this.filteredClasses = this.cookingClasses.filter(
      classItem => classItem.className.toLowerCase().includes(term)
    );
    this.rowData = this.filteredClasses;
  }

  editClass(classId: number): void {
    this.router.navigate([`/admin/edit-class/${classId}`]);
  }

  confirmDelete(cookingClass: CookingClass): void {
    this.selectedClass = cookingClass;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.selectedClass = null;
  }

  deleteClass(): void {
    if (!this.selectedClass?.cookingClassId) return;

    const classId = this.selectedClass.cookingClassId;

    this.cookingClassService.deleteCookingClass(classId).subscribe(
      () => {
        this.loadCookingClasses();
        this.closeDeleteModal();
      },
      error => {
        console.error('Error deleting cooking class:', error);
        const message = error.error?.includes('referenced in a request')
          ? 'Cannot be deleted as it is referenced in a request'
          : 'Failed to delete cooking class. Please try again.';

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'error',
          title: message,
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        });

        this.closeDeleteModal();
      }
    );
  }
}
