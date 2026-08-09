/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Room, Booking, NotificationItem, IssueReport } from '../types';

export const initialRooms: Room[] = [
  {
    id: 'room-1',
    code: 'A1-301',
    building: 'Tòa A',
    floor: 3,
    capacity: 40,
    status: 'Trống',
    amenities: ['Microphone', 'Máy chiếu', 'Wi-Fi 6'],
  },
  {
    id: 'room-2',
    code: 'A1-302',
    building: 'Tòa A',
    floor: 3,
    capacity: 50,
    status: 'Đang sử dụng',
    amenities: ['Smart TV', 'Wi-Fi 6', 'Loa'],
  },
  {
    id: 'room-3',
    code: 'A1-303',
    building: 'Tòa A',
    floor: 3,
    capacity: 60,
    status: 'Bảo trì',
    amenities: ['Máy chiếu', 'Wi-Fi 6'],
    expectedCompletion: '18:00',
  },
  {
    id: 'room-4',
    code: 'B2-204',
    building: 'Tòa B',
    floor: 2,
    capacity: 120,
    status: 'Đang sử dụng',
    amenities: ['Projector', 'Audio', 'Wi-Fi 6'],
  },
  {
    id: 'room-5',
    code: 'C3-301',
    building: 'Tòa C',
    floor: 3,
    capacity: 30,
    status: 'Bảo trì',
    amenities: ['Airlight', 'AC'],
    expectedCompletion: 'Ngày mai',
  },
  {
    id: 'room-6',
    code: 'A4-402',
    building: 'Tòa A',
    floor: 4,
    capacity: 60,
    status: 'Trống',
    amenities: ['Smart TV', 'Wi-Fi 6'],
  },
  {
    id: 'room-7',
    code: 'D1-101',
    building: 'Tòa D',
    floor: 1,
    capacity: 45,
    status: 'Trống',
    amenities: ['Máy chiếu', 'Bảng trắng'],
  },
  {
    id: 'room-8',
    code: 'D1-102',
    building: 'Tòa D',
    floor: 1,
    capacity: 80,
    status: 'Đang sử dụng',
    amenities: ['Smart TV', 'AC', 'Loa'],
  },
  {
    id: 'room-9',
    code: 'B3-101',
    building: 'Tòa B',
    floor: 1,
    capacity: 100,
    status: 'Trống',
    amenities: ['Máy chiếu', 'Audio', 'AC'],
  },
  {
    id: 'room-10',
    code: 'A1-201',
    building: 'Tòa A',
    floor: 2,
    capacity: 45,
    status: 'Trống',
    amenities: ['AC', 'Bảng trắng', 'Microphone'],
  }
];

export const initialBookings: Booking[] = [
  {
    id: 'booking-1',
    roomCode: 'A1-301',
    date: '2026-06-14',
    timeSlot: 'Tiết 1 - Tiết 3',
    startTime: '07:30',
    endTime: '10:00',
    purpose: 'Hệ quản trị cơ sở dữ liệu',
    studentName: 'Nguyễn Văn A',
    studentId: 'SV2024001',
    headcount: 35,
  },
  {
    id: 'booking-2',
    roomCode: 'B2-405',
    date: '2026-06-14',
    timeSlot: 'Tiết 4 - Tiết 6',
    startTime: '10:15',
    endTime: '12:45',
    purpose: 'Phân tích và Thiết kế hệ thống',
    studentName: 'Nguyễn Văn A',
    studentId: 'SV2024001',
    headcount: 38,
  },
  {
    id: 'booking-3',
    roomCode: 'C3-Lab 01',
    date: '2026-06-14',
    timeSlot: 'Tiết 7 - Tiết 9',
    startTime: '13:30',
    endTime: '16:00',
    purpose: 'An toàn và Bảo mật thông tin',
    studentName: 'Nguyễn Văn A',
    studentId: 'SV2024001',
    headcount: 40,
  },
  {
    id: 'booking-4',
    roomCode: 'A1-502',
    date: '2026-06-14',
    timeSlot: 'Tiết 10 - Tiết 12',
    startTime: '16:15',
    endTime: '18:45',
    purpose: 'Anh văn chuyên ngành',
    studentName: 'Nguyễn Văn A',
    studentId: 'SV2024001',
    headcount: 25,
  }
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Phòng sắp bảo trì',
    description: 'Hệ thống điều hòa phòng A1-201 gặp sự cố kỹ thuật.',
    time: '10 phút trước',
    type: 'warning',
  },
  {
    id: 'notif-2',
    title: 'Yêu cầu mượn phòng chờ duyệt',
    description: 'Giảng viên Lê Văn B yêu cầu mượn phòng B3-101 cho tiết 7-9.',
    time: '1 giờ trước',
    type: 'pending',
  }
];

export const initialIssues: IssueReport[] = [
  {
    id: 'issue-1',
    building: 'Tòa A1',
    roomCode: 'A1-201',
    type: 'Máy điều hòa (Air conditioner)',
    priority: 'Cao',
    description: 'Hệ thống điều hòa gặp sự cố kỹ thuật không lạnh và kêu to.',
    time: '10 phút trước',
  }
];
