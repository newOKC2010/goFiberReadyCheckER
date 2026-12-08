import { showAlert, showToast } from '@/global/globalSwal';
import * as handler from '@/app/main/carChecked/handler/handlerCarChecked';
import { FilterParams, CarCheckedItem, PaginationResponse } from '@/app/main/carChecked/utils/types';
import { validateDateFilters } from '@/app/main/carChecked/utils/validation';
import { EMPTY_PAGINATION } from '@/components/pagination/handler/handlerPagination';

type Setters = {
  setData: (data: CarCheckedItem[]) => void;
  setPagination: (pagination: PaginationResponse) => void;
  setCurrentPage: (page: number) => void;
};

async function loadFirstPage(filters: FilterParams, errorMessage: string, { setData, setPagination, setCurrentPage }: Setters) {
  const result = await handler.loadData(filters);
  setData(result.success ? result.data : []);
  setPagination(result.pagination ?? EMPTY_PAGINATION);
  setCurrentPage(1);

  if (!result.success) showAlert('ผิดพลาด', result.message || errorMessage, 'error');
  else if (result.data.length === 0) showToast('ไม่พบข้อมูล', 'info');
  else showToast('พบข้อมูล', 'success');
}

// คืนค่า true เมื่อเงื่อนไขถูกต้องและค้นหาแล้ว
export async function handleSearch(filters: FilterParams, setters: Setters): Promise<boolean> {
  // Validate วันที่
  const validation = validateDateFilters(filters);
  if (!validation.valid) {
    showAlert('ข้อผิดพลาด', validation.message!, 'error');
    return false;
  }

  await loadFirstPage(filters, 'ไม่สามารถค้นหาข้อมูลได้', setters);
  return true;
}

export async function handleReset(limit: number, setFilters: (filters: FilterParams) => void, setters: Setters) {
  setFilters({});
  await loadFirstPage({ offset: 0, limit }, 'ไม่สามารถรีเซ็ตข้อมูลได้', setters);
}
