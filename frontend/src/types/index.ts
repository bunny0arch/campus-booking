export type UserRole = 'student' | 'admin' | 'superadmin';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  studentId?: string | null;
  department?: string | null;
  academicYear?: number | null;
  bookingSuspended?: boolean;
  isActive?: boolean;
  avatarUrl?: string | null;
  emailVerified?: boolean;
}

export interface Resource {
  id: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  name: string;
  code: string;
  type: 'classroom' | 'court' | 'laboratory' | 'equipment';
  building: string;
  room?: string | null;
  capacity?: number | null;
  description?: string | null;
  facilities: string[];
  operatingHours: Record<string, { open: string | null; close: string | null }>;
  slotInterval: number;
  maxBookingDuration: number;
  minBookingDuration: number;
  advanceBookingDays: number;
  isActive: boolean;
  isMaintenance: boolean;
  maintenanceNote?: string | null;
  ownerVisibility: Record<string, boolean>;
  images: string[];
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  resourceId: string;
  userId: string;
  startAt: string;
  endAt: string;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'expired' | 'cancelled';
  bookingCode: string;
  durationMin: number;
  holdExpiresAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  checkedOutAt?: string | null;
  returnedAt?: string | null;
  returnCondition?: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  resourceName?: string;
  resourceCode?: string;
  resourceType?: string;
  building?: string;
  room?: string | null;
  ownerName?: string;
  ownerDepartment?: string;
  ownerStudentId?: string;
}

export interface Slot {
  start: string;
  end: string;
  available: boolean;
  reason?: string;
}

export interface AvailabilityResult {
  date: string;
  slots: Slot[];
  resource: Resource;
}

export interface Stats {
  totalResources: number;
  activeBookings: number;
  upcomingBookings: number;
  overdue: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  relatedType?: string | null;
  relatedId?: string | null;
  isRead: boolean;
  createdAt: string;
}
