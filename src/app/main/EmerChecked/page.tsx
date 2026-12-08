'use client';

import { useState } from 'react';
import PageHeader from '@/app/main/EmerChecked/component/PageHeader';
import FilterSection from '@/app/main/EmerChecked/component/FilterSection';
import TableSection from '@/app/main/EmerChecked/component/TableSection';
import ViewModal from '@/app/main/EmerChecked/component/ViewModal';
import PrintContent from '@/app/main/EmerChecked/component/PrintContent';
import PrintLoader from '@/app/main/EmerChecked/component/PrintLoader';
import AddModal from '@/app/main/EmerChecked/component/add/AddModal';
import UpdateModal from '@/app/main/EmerChecked/component/update/UpdateModal';
import DeleteModal from '@/app/main/EmerChecked/component/delete/DeleteModal';
import { useEmerCheckedData } from '@/app/main/EmerChecked/hooks/useEmerCheckedData';
import { usePagination } from '@/app/main/EmerChecked/hooks/usePagination';
import { useModals } from '@/app/main/EmerChecked/hooks/useModals';
import { usePrintEffect } from '@/app/main/EmerChecked/hooks/usePrintEffect';
import { handleSearch, handleReset } from '@/app/main/EmerChecked/utils/searchHandlers';
import { FilterParams } from '@/app/main/EmerChecked/utils/types';
import * as handler from '@/app/main/EmerChecked/handler/handlerEmerChecked';

export default function EmerCheckedPage() {
  const { data, setData, pagination, setPagination, loading, filters, setFilters, emergencies, checklists, staff, userRole, reloadData, reloadDropdownData } = useEmerCheckedData();
  const { currentPage, setCurrentPage, itemsPerPage, handleItemsPerPageChange } = usePagination(5);
  const { viewModalOpen, addModalOpen, updateModalOpen, deleteModalOpen, selectedItem, deleteItem, updateData, printItem, printLoading, setPrintLoading, openViewModal, closeViewModal, openAddModal, closeAddModal, openUpdateModal, closeUpdateModal, openDeleteModal, closeDeleteModal, openPrint, setPrintItem, refreshSelectedItem } = useModals();

  const [applied, setApplied] = useState<FilterParams>({});

  usePrintEffect(printItem, setPrintLoading, setPrintItem);

  const handleEditItem = (emerCheckedId: number, checklistItem: any) => openUpdateModal(emerCheckedId, checklistItem);

  const handleUpdateSuccess = async () => {
    await reloadData({ ...applied, offset: (currentPage - 1) * itemsPerPage, limit: itemsPerPage });
    await refreshSelectedItem();
  };

  const handleOpenAddModal = async () => { await reloadDropdownData(); openAddModal(); };
  const handleAddSuccess = () => reloadData({ ...applied, offset: (currentPage - 1) * itemsPerPage, limit: itemsPerPage });
  const handleDeleteSuccess = () => reloadData({ ...applied, offset: (currentPage - 1) * itemsPerPage, limit: itemsPerPage });

  const handlePageChange = (page: number) => { setCurrentPage(page); reloadData({ ...applied, offset: (page - 1) * itemsPerPage, limit: itemsPerPage }); };
  const handleItemsChange = (value: number) => { handleItemsPerPageChange(value); setCurrentPage(1); reloadData({ ...applied, offset: 0, limit: value }); };

  const setters = { setData, setPagination, setCurrentPage };
  const onSearch = async () => { if (await handleSearch({ ...filters, offset: 0, limit: itemsPerPage }, setters)) setApplied(filters); };
  const onReset = () => { setApplied({}); handleReset(itemsPerPage, setFilters, setters); };

  const { emerOptions, staffOptions, itemsPerPageOptions } = handler.createDropdownOptions(emergencies, staff);

  return (
    <div className="min-h-screen bg-gray-50">
      <style>{`
        @media print { .no-print { display: none !important; } .print-only { display: block !important; } body, * { overflow: visible !important; height: auto !important; width: auto !important; } html, body { margin: 0 !important; padding: 0 !important; } }
        @media screen { .print-only { display: none !important; } }
      `}</style>

      <div className="no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <PageHeader onAdd={handleOpenAddModal} showAddButton={true} />

          <FilterSection
            filters={filters} onFilterChange={setFilters} onSearch={onSearch} onReset={onReset}
            emerOptions={emerOptions} staffOptions={staffOptions}
            showStaffFilter={handler.isAdminOrSuperAdmin(userRole)}
          />

          <TableSection
            data={data} loading={loading} totalCount={pagination.total_count}
            itemsPerPage={itemsPerPage} currentPage={currentPage} totalPages={pagination.total_pages}
            itemsPerPageOptions={itemsPerPageOptions} showStaffColumn={handler.isAdminOrSuperAdmin(userRole)}
            showDeleteButton={handler.isAdminOrSuperAdmin(userRole)} showPrintButton={handler.isAdminOrSuperAdmin(userRole)}
            onItemsPerPageChange={handleItemsChange} onPageChange={handlePageChange}
            onView={openViewModal} onPrint={openPrint} onDelete={openDeleteModal}
          />

          <ViewModal item={selectedItem} isOpen={viewModalOpen} onClose={closeViewModal} onEditItem={handleEditItem} />
          <AddModal isOpen={addModalOpen} onClose={closeAddModal} onSuccess={handleAddSuccess} emergencies={emergencies} checklists={checklists} />

          {updateData && (
            <UpdateModal isOpen={updateModalOpen} onClose={closeUpdateModal} onSuccess={handleUpdateSuccess} emerCheckedId={updateData.emerCheckedId} checklistItem={updateData.item} />
          )}

          <DeleteModal isOpen={deleteModalOpen} onClose={closeDeleteModal} onSuccess={handleDeleteSuccess} item={deleteItem} />
        </div>
      </div>

      {printItem && <div className="print-only"><PrintContent item={printItem} /></div>}
      <PrintLoader loading={printLoading} />
    </div>
  );
}
