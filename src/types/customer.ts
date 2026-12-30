export interface AdminCustomer {
  _id: string;
  id: string;
  name: string;
  email: string;
  profilePicture: string | null;
  phoneNumber: string;
  address: string;
  role: "customer";
  createdAt: string;
  updatedAt: string;
}

export interface CustomerCountSummary {
  totalCustomers: number;
  newCustomersToday: number;
  newCustomersThisMonth: number;
}

export interface CustomerPagination {
  currentPage: number;
  totalPages: number;
  totalCustomers: number;
  limit: number;
}

export interface CustomerListPayload {
  customers: AdminCustomer[];
  pagination: CustomerPagination;
}
