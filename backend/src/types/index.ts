import { Request } from 'express';

export type UserRole = 'student' | 'admin' | 'superadmin';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  studentId?: string | null;
  department?: string | null;
  academicYear?: number | null;
  bookingSuspended: boolean;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'expired' | 'cancelled';

export interface ResourceType {
  id: string;
  categoryId: string;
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
  status: BookingStatus;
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
}
