/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Room {
  id: string;
  code: string;
  building: string;
  floor: number;
  capacity: number;
  status: 'Trống' | 'Đang sử dụng' | 'Bảo trì';
  amenities: string[];
  expectedCompletion?: string;
  imageUrl?: string;
}

export interface Booking {
  id: string;
  roomCode: string;
  date: string;
  timeSlot: string; // e.g. "Tiết 1 - Tiết 3"
  startTime: string; // "07:30"
  endTime: string; // "10:00"
  purpose: string;
  studentName: string;
  studentId: string;
  headcount: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'info' | 'warning' | 'pending';
}

export interface IssueReport {
  id: string;
  building: string;
  roomCode: string;
  type: string;
  priority: 'Thấp' | 'Trung bình' | 'Cao';
  description: string;
  time: string;
}

export type TabType = 'dashboard' | 'search' | 'booking' | 'reports' | 'schedule' | 'admin';
