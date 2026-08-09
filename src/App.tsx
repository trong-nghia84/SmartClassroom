/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Code2, 
  FileText, 
  FolderLock, 
  Terminal, 
  MapPin, 
  Users, 
  Tv, 
  Video, 
  Wifi, 
  Activity, 
  Volume2, 
  CheckCircle, 
  X, 
  Search, 
  Calendar, 
  AlertTriangle, 
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  ArrowUp,
  Clock,
  Wrench,
  Plus,
  Send,
  Info,
  BookOpen,
  Copy,
  FolderTree,
  ExternalLink,
  ChevronDown,
  User as UserIcon,
  ShieldCheck,
  Laptop
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Room, Booking, NotificationItem, IssueReport, TabType } from './types';
import { initialRooms, initialBookings, initialNotifications, initialIssues } from './data/initialData';
import { androidProjectFiles, KotlinFile } from './androidCode';

export default function App() {
  // Mobile app simulator states
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [issues, setIssues] = useState<IssueReport[]>(initialIssues);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  
  // Navigation stack helper (to open issue form and schedule screens on top)
  const [priorTab, setPriorTab] = useState<TabType | null>(null);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [showScheduleScreen, setShowScheduleScreen] = useState(false);

  // Search filter states
  const [searchBuilding, setSearchBuilding] = useState<string>('Tất cả');
  const [searchStatus, setSearchStatus] = useState<string>('Tất cả');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Booking Form states
  const [selectedBuilding, setSelectedBuilding] = useState<string>('Tòa A');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('room-1');
  const [headcount, setHeadcount] = useState<number>(35);
  const [bookingDate, setBookingDate] = useState<string>('2026-06-14');
  const [timeStart, setTimeStart] = useState<string>('Tiết 1 (07:30)');
  const [timeEnd, setTimeEnd] = useState<string>('Tiết 3 (10:00)');
  const [bookingPurpose, setBookingPurpose] = useState<string>('Học nhóm môn Hệ quản trị CSDL');
  const [showConfirmation, setShowConfirmation] = useState<boolean>(false);
  
  // Custom states for reports page date filters
  const [filterFrom, setFilterFrom] = useState<string>('2026-06-14');
  const [filterTo, setFilterTo] = useState<string>('2026-06-30');

  // Issue reporting form states
  const [issueBuilding, setIssueBuilding] = useState<string>('Tòa A');
  const [issueRoom, setIssueRoom] = useState<string>('A1-301');
  const [issueType, setIssueType] = useState<string>('Máy điều hòa (Air conditioner)');
  const [issuePriority, setIssuePriority] = useState<'Thấp' | 'Trung bình' | 'Cao'>('Thấp');
  const [issueDesc, setIssueDesc] = useState<string>('');
  const [isSubmittingIssue, setIsSubmittingIssue] = useState<boolean>(false);

  // Schedule page - Selected active date in current calendar strip
  const [activeDateIndex, setActiveDateIndex] = useState<number>(0);
  const datesStrip = [
    { label: 'T2', num: 21 },
    { label: 'T3', num: 22 },
    { label: 'T4', num: 23 },
    { label: 'T5', num: 24 },
    { label: 'T6', num: 25 },
    { label: 'T7', num: 26 },
  ];

  // Android hub states
  const [activeFile, setActiveFile] = useState<KotlinFile>(androidProjectFiles[0]);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [searchText, setSearchText] = useState<string>('');

  // Admin Screen states
  const [adminRoomCode, setAdminRoomCode] = useState('');
  const [adminCapacity, setAdminCapacity] = useState(45);
  const [adminBuilding, setAdminBuilding] = useState('Tòa A');
  const [adminFloor, setAdminFloor] = useState(1);
  const [adminStatus, setAdminStatus] = useState<'Trống' | 'Đang sử dụng' | 'Bảo trì'>('Trống');
  const [adminAmenities, setAdminAmenities] = useState('Smart TV, Wi-Fi 6');
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);

  const handleAdminSaveRoom = () => {
    if (!adminRoomCode.trim()) {
      addToast('Mã phòng không được trống!', 'error');
      return;
    }

    if (editingRoomId) {
      // Edit mode
      setRooms(prev => prev.map(r => r.id === editingRoomId ? {
        ...r,
        code: adminRoomCode.trim().toUpperCase(),
        capacity: adminCapacity,
        building: adminBuilding,
        floor: adminFloor,
        status: adminStatus,
        amenities: adminAmenities.split(',').map(a => a.trim()).filter(Boolean)
      } : r));
      addToast(`Cập nhật phòng ${adminRoomCode} thành công!`, 'success');
    } else {
      // Create mode
      const isDup = rooms.some(r => r.code.toUpperCase() === adminRoomCode.trim().toUpperCase());
      if (isDup) {
        addToast(`Mã phòng ${adminRoomCode} đã tồn tại!`, 'error');
        return;
      }
      const newR: Room = {
        id: `room-${Date.now()}`,
        code: adminRoomCode.trim().toUpperCase(),
        capacity: adminCapacity,
        building: adminBuilding,
        floor: adminFloor,
        status: adminStatus,
        amenities: adminAmenities.split(',').map(a => a.trim()).filter(Boolean)
      };
      setRooms(prev => [...prev, newR]);
      addToast(`Thêm phòng ${adminRoomCode} thành công!`, 'success');
    }

    // Reset controls
    setAdminRoomCode('');
    setAdminCapacity(45);
    setAdminBuilding('Tòa A');
    setAdminFloor(1);
    setAdminStatus('Trống');
    setAdminAmenities('Smart TV, Wi-Fi 6');
    setEditingRoomId(null);
  };

  const handleAdminClickEdit = (room: Room) => {
    setAdminRoomCode(room.code);
    setAdminCapacity(room.capacity);
    setAdminBuilding(room.building);
    setAdminFloor(room.floor);
    setAdminStatus(room.status);
    setAdminAmenities(room.amenities.join(', '));
    setEditingRoomId(room.id);
    addToast(`Nhập dữ liệu phòng ${room.code} để cập nhật!`, 'info');
  };

  const handleAdminDeleteRoom = (id: string) => {
    setRooms(prev => prev.filter(r => r.id !== id));
    addToast('Đã xóa phòng học khỏi hệ thống!', 'success');
  };

  // Feedback notifications
  const [toasts, setToasts] = useState<{ id: string; text: string; type: 'success' | 'info' | 'error' }[]>([]);

  const addToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Synchronized counts
  const totalRoomsCount = 350; // Dynamic scaling placeholder
  const activeRoomsCount = rooms.filter(r => r.status === 'Đang sử dụng').length * 10 + 90; // mock matching image proportions
  const emptyRoomsCount = rooms.filter(r => r.status === 'Trống').length * 15 + 130;
  const maintenanceRoomsCount = rooms.filter(r => r.status === 'Bảo trì').length * 5 + 20;

  // Selected room details in booking form
  const selectedRoomDetails = rooms.find(r => r.id === selectedRoomId) || rooms[0];

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedFile(activeFile.name);
    addToast(`Đã sao chép file ${activeFile.name} thành công!`, 'success');
    setTimeout(() => setCopiedFile(null), 2500);
  };

  // Submit actual booking
  const executeBooking = () => {
    const newBooking: Booking = {
      id: `booking-${Date.now()}`,
      roomCode: selectedRoomDetails.code,
      date: bookingDate,
      timeSlot: `${timeStart.split(' ')[0]} - ${timeEnd.split(' ')[0]}`,
      startTime: timeStart.includes('07:30') ? '07:30' : '13:00',
      endTime: timeEnd.includes('10:00') ? '10:00' : '17:45',
      purpose: bookingPurpose || 'Nghiên cứu / Học tập',
      studentName: 'Nguyễn Văn A',
      studentId: 'SV2024001',
      headcount: headcount,
    };

    // Update state
    setBookings(prev => [newBooking, ...prev]);
    
    // Convert status of room to 'Đang sử dụng'
    setRooms(prev => 
      prev.map(r => r.id === selectedRoomId ? { ...r, status: 'Đang sử dụng' } : r)
    );

    // Add a system notification on Dashboard
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Đăng ký phòng học thành công',
      description: `Yêu cầu mượn phòng ${selectedRoomDetails.code} vào ngày ${bookingDate} đang chờ phê duyệt.`,
      time: 'Vừa xong',
      type: 'info',
    };
    setNotifications(prev => [newNotif, ...prev]);

    setShowConfirmation(false);
    setActiveTab('schedule'); // Jump to schedule list to view newly booked agenda!
    addToast(`Đăng ký mượn phòng ${selectedRoomDetails.code} thành công!`, 'success');
  };

  // Submit issue report
  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueDesc.trim()) {
      addToast('Vui lòng cung cấp mô tả chi tiết sự cố!', 'error');
      return;
    }

    setIsSubmittingIssue(true);
    setTimeout(() => {
      const newIssue: IssueReport = {
        id: `issue-${Date.now()}`,
        building: issueBuilding,
        roomCode: issueRoom,
        type: issueType,
        priority: issuePriority,
        description: issueDesc,
        time: 'Vừa xong'
      };

      setIssues(prev => [newIssue, ...prev]);

      // Set that room to Under Maintenance status 'Bảo trì'
      setRooms(prev => 
        prev.map(r => r.code === issueRoom ? { ...r, status: 'Bảo trì', expectedCompletion: 'Đang xử lý' } : r)
      );

      // Create critical notification warning
      const newNotif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: `Phòng ${issueRoom} báo hỏng`,
        description: `Sự cố về "${issueType}" [Ưu tiên: ${issuePriority}] vừa được gửi báo cáo lên BQL.`,
        time: 'Vừa xong',
        type: 'warning',
      };
      setNotifications(prev => [newNotif, ...prev]);

      addToast(`Báo cáo sự cố phòng ${issueRoom} được gửi thành công!`, 'success');
      setIsSubmittingIssue(false);
      setIssueDesc('');
      setShowIssueForm(false);
      setActiveTab('dashboard'); // Return to dashboard
    }, 1200);
  };

  // Tự động đồng bộ hóa trình xem mã nguồn Android Kotlin với giao diện đang hiển thị trên điện thoại
  useEffect(() => {
    let targetFileName = 'MainActivity.kt';
    if (showIssueForm) {
      targetFileName = 'IssueReportScreen.kt';
    } else if (showScheduleScreen) {
      targetFileName = 'ClassroomViewModel.kt';
    } else {
      switch (activeTab) {
        case 'dashboard':
          targetFileName = 'DashboardScreen.kt';
          break;
        case 'search':
          targetFileName = 'SearchScreen.kt';
          break;
        case 'booking':
          targetFileName = 'BookingScreen.kt';
          break;
        case 'reports':
          targetFileName = 'ReportsScreen.kt';
          break;
        case 'admin':
          targetFileName = 'RoomManagementScreen.kt';
          break;
        case 'schedule':
          targetFileName = 'ClassroomViewModel.kt';
          break;
        default:
          targetFileName = 'MainActivity.kt';
      }
    }

    if (targetFileName) {
      const foundFile = androidProjectFiles.find(f => f.name === targetFileName);
      if (foundFile) {
        setActiveFile(foundFile);
      }
    }
  }, [activeTab, showIssueForm, showScheduleScreen]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Toast notifications container */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className={`p-4 rounded-xl shadow-2xl flex items-center gap-3 border ${
                toast.type === 'success' 
                  ? 'bg-emerald-950 border-emerald-500 text-emerald-100' 
                  : toast.type === 'error' 
                  ? 'bg-rose-950 border-rose-500 text-rose-100' 
                  : 'bg-blue-950 border-blue-500 text-blue-100'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : toast.type === 'error' ? (
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              ) : (
                <Info className="w-5 h-5 text-blue-400 shrink-0" />
              )}
              <span className="text-sm font-medium">{toast.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main Developer Portal Layout Hub */}
      <header className="bg-slate-950 border-b border-slate-800 py-4 px-6 shrink-0 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2.5 rounded-xl shadow-lg ring-4 ring-blue-500/10">
              <Laptop className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">Smart Classroom Manager</h1>
                <span className="text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1.5 py-0.5 rounded-full uppercase">Android Portal</span>
              </div>
              <p className="text-xs text-slate-400">Developer Dashboard & Interactive Mobile Workspace</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-slate-400 font-mono hidden lg:inline-block bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
              Local Time: 14/06/2026 UTC-7
            </span>
            <a 
              href="#android-code" 
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 transition-all cursor-pointer"
            >
              <Code2 className="w-4 h-4 text-blue-500" />
              <span>Xem code Android</span>
            </a>
            <div className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
              <span>Database SQLite Sẵn Sàng</span>
            </div>
          </div>
        </div>
      </header>

      {/* Interactive Splitscren Canvas */}
      <div className="flex-grow flex flex-col lg:flex-row max-w-8xl w-full mx-auto p-4 md:p-6 gap-6 min-h-0">
        
        {/* LEFT COMPONENT: Interactive Mobile Frame Emulator */}
        <div className="lg:w-[460px] shrink-0 flex flex-col items-center justify-start py-2">
          
          <div className="w-full max-w-[420px] bg-slate-950 border border-slate-800 rounded-[50px] p-4 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] relative">
            {/* Phone Speaker & Camera Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-36 bg-slate-950 rounded-b-2xl z-40 flex items-center justify-center gap-2 border-b border-l border-r border-slate-800">
              <div className="w-12 h-1 bg-slate-800 rounded-full"></div>
              <div className="w-2 h-2 rounded-full bg-slate-900"></div>
            </div>

            {/* Simulated Frame Screen Content */}
            <div className="bg-slate-50 text-slate-900 rounded-[38px] w-full aspect-[9/19] overflow-hidden flex flex-col shadow-inner relative z-10 select-none">
              
              {/* Phone Status Top Bar */}
              <div className="bg-slate-50 pt-7 px-6 pb-2 shrink-0 flex justify-between items-center text-[10px] font-bold text-slate-500">
                <span>08:15 AM</span>
                <div className="flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5" />
                  <Smartphone className="w-3.5 h-3.5" />
                  <div className="w-5 h-2.5 border border-slate-500 rounded-sm p-0.5 flex items-center">
                    <div className="w-full h-full bg-slate-500 rounded-2xs"></div>
                  </div>
                </div>
              </div>

              {/* Mobile AppBar / Navigation Bar Header */}
              <div className="bg-slate-50 border-b border-slate-200/60 px-5 py-3 shrink-0 flex justify-between items-center relative z-20">
                <div className="flex items-center gap-2.5">
                  {/* Dynamic back arrow button depending on stack */}
                  {(showIssueForm || showScheduleScreen) ? (
                    <button 
                      onClick={() => {
                        setShowIssueForm(false);
                        setShowScheduleScreen(false);
                      }}
                      className="p-1 rounded-full hover:bg-slate-200 transition-colors cursor-pointer text-blue-600"
                    >
                      <ChevronLeft className="w-5 h-5 font-bold" />
                    </button>
                  ) : (
                    <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                      <BookOpen className="w-4 h-4" />
                    </div>
                  )}
                  
                  <h2 className="text-base font-bold text-blue-900 tracking-tight">
                    {showIssueForm ? "Báo cáo sự cố thiết bị" : 
                     showScheduleScreen ? "Lịch học của tôi" :
                     activeTab === 'dashboard' ? "Smart Classroom" :
                     activeTab === 'search' ? "Tra cứu phòng học" :
                     activeTab === 'booking' ? "Đăng ký mượn phòng" : "Thống kê & Báo cáo"}
                  </h2>
                </div>
                
                <div className="flex items-center gap-1">
                  <button className="p-1.5 rounded-full hover:bg-slate-200 text-slate-600 shrink-0">
                    <UserIcon className="w-5 h-5 text-blue-600" />
                  </button>
                </div>
              </div>

              {/* Mobile Main Scrollable Window view ports */}
              <div className="flex-grow overflow-y-auto no-scrollbar bg-[#F7F9FF] p-4 relative z-10">
                <AnimatePresence mode="wait">
                  {showIssueForm ? (
                    /* SCREEN: Báo cáo sự cố */
                    <motion.div 
                      key="issue-form"
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      className="space-y-4"
                    >
                      <div className="mb-2 text-center md:text-left">
                        <p className="text-xs font-semibold text-slate-500">
                          Vui lòng cung cấp thông tin chi tiết sự cố kỹ thuật hỏng hóc để BQL thiết bị khắc phục sớm nhất.
                        </p>
                      </div>

                      <form onSubmit={handleIssueSubmit} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/50 space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-slate-600">Tòa nhà</label>
                            <div className="relative">
                              <select 
                                value={issueBuilding}
                                onChange={(e) => setIssueBuilding(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none appearance-none"
                              >
                                <option>Tòa A</option>
                                <option>Tòa B</option>
                                <option>Tòa C</option>
                                <option>Tòa D</option>
                              </select>
                              <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-2.5 text-slate-500 pointer-events-none" />
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-slate-600">Phòng học</label>
                            <div className="relative">
                              <select
                                value={issueRoom}
                                onChange={(e) => setIssueRoom(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none appearance-none"
                              >
                                {rooms.map(room => (
                                  <option key={room.id} value={room.code}>{room.code}</option>
                                ))}
                              </select>
                              <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-2.5 text-slate-500 pointer-events-none" />
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-slate-600">Loại thiết bị lỗi</label>
                          <div className="relative">
                            <select
                              value={issueType}
                              onChange={(e) => setIssueType(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none appearance-none"
                            >
                              <option>Máy điều hòa (Air conditioner)</option>
                              <option>Máy chiếu (Projector)</option>
                              <option>Hệ thống đèn (Lights)</option>
                              <option>Hệ thống âm thanh (Audio/Mic)</option>
                              <option>Bàn ghế / Cơ sở vật chất</option>
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-2.5 text-slate-500 pointer-events-none" />
                          </div>
                        </div>

                        {/* Priority Selection Pills */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-600">Mức độ ưu tiên</label>
                          <div className="flex gap-2">
                            {(['Thấp', 'Trung bình', 'Cao'] as const).map(p => (
                              <button
                                key={p}
                                type="button"
                                onClick={() => setIssuePriority(p)}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${
                                  issuePriority === p 
                                    ? p === 'Thấp' 
                                      ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
                                      : p === 'Trung bình'
                                      ? 'bg-amber-100 border-amber-400 text-amber-800'
                                      : 'bg-rose-100 border-rose-400 text-rose-800'
                                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                                }`}
                              >
                                {p}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-slate-600">Mô tả hỏng hóc chi tiết</label>
                          <textarea
                            value={issueDesc}
                            onChange={(e) => setIssueDesc(e.target.value)}
                            rows={3}
                            placeholder="Vui lòng mô tả chi tiết biểu hiện lỗi (Ví dụ: điều hòa phòng bật không mát, kêu u u rung to...)"
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:ring-1 focus:ring-blue-600 focus:outline-none resize-none"
                          />
                        </div>

                        <div className="border border-dashed border-blue-400/50 bg-blue-50/50 rounded-xl p-2.5 flex items-center gap-2 text-blue-700 cursor-pointer hover:bg-blue-100/50 transition-colors">
                          <Tv className="w-4 h-4 shrink-0" />
                          <span className="text-[10px] font-bold">Đính kèm hình ảnh vật thể (Không bắt buộc)</span>
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmittingIssue}
                          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{isSubmittingIssue ? "Đang gửi báo cáo..." : "Gửi báo cáo sự cố"}</span>
                        </button>
                      </form>
                    </motion.div>
                  ) : showScheduleScreen ? (
                    /* SCREEN: Lịch học của tôi / Lịch trình */
                    <motion.div
                      key="schedule-screen"
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      className="space-y-4"
                    >
                      {/* Horizontal Calendar Picker */}
                      <div className="bg-white rounded-2xl p-4 border border-slate-200/50 shadow-sm">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-xs font-bold text-slate-800">Tuần 42 (Học kỳ II)</span>
                          <div className="flex gap-1">
                            <button className="p-1 rounded-full hover:bg-slate-100 text-slate-400">
                              <ChevronLeft className="w-4 h-4 text-slate-600" />
                            </button>
                            <button className="p-1 rounded-full hover:bg-slate-100 text-slate-400">
                              <ChevronRight className="w-4 h-4 text-slate-600" />
                            </button>
                          </div>
                        </div>

                        <div className="flex justify-between items-center">
                          {datesStrip.map((d, index) => (
                            <button
                              key={d.num}
                              onClick={() => {
                                setActiveDateIndex(index);
                                addToast(`Hiển thị lịch học cho Thứ ${index === 0 ? 'Hai' : index === 5 ? 'Bảy' : index + 2} ngày ${d.num}/10/2024`, 'info');
                              }}
                              className="flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl text-center transition-all cursor-pointer"
                            >
                              <span className="text-[10px] font-semibold text-slate-500">{d.label}</span>
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                activeDateIndex === index 
                                  ? 'bg-blue-600 text-white shadow-md scale-110' 
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}>
                                {d.num}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Day Stats banner */}
                      <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-4 rounded-xl shadow-md relative overflow-hidden">
                        <div className="relative z-10">
                          <h4 className="text-xs font-bold opacity-80">TỔNG QUAN HÔM NAY</h4>
                          <div className="mt-2 flex items-baseline gap-1">
                            <span className="text-3xl font-black">{bookings.length < 5 ? 4 : bookings.length}</span>
                            <span className="text-[10px] font-bold">Tiết giảng đường</span>
                          </div>
                          
                          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/20 pt-2 text-[10px] font-medium opacity-90">
                            <div>
                              <p className="opacity-70">PHÒNG HỌC</p>
                              <p className="font-bold">3 Cơ sở giảng dạy</p>
                            </div>
                            <div>
                              <p className="opacity-70">THỜI GIAN</p>
                              <p className="font-bold">6.5 Giờ học tập</p>
                            </div>
                          </div>
                        </div>
                        <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
                      </div>

                      {/* Detailed timeline */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center px-1">
                          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">LỘ TRÌNH CHI TIẾT</h4>
                          <span className="text-[9px] font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded">Lọc theo buổi</span>
                        </div>

                        {/* Interactive Dynamic Timeline list */}
                        <div className="relative pl-3 border-l-2 border-slate-200 space-y-4">
                          
                          {/* Loop through actual bookings + mockup schedule entries */}
                          {bookings.map((booking, index) => (
                            <div key={booking.id} className="relative group">
                              <div className="absolute -left-[18px] top-1 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white transition-transform group-hover:scale-125" />
                              
                              <div className="bg-white rounded-xl p-3 shadow-xs border border-slate-200/50 hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <div className="flex items-center gap-1.5 mb-1.5">
                                      <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                                        {booking.timeSlot}
                                      </span>
                                      <span className="text-[9px] text-slate-400 font-medium">
                                        {booking.startTime} - {booking.endTime}
                                      </span>
                                    </div>
                                    <h5 className="text-xs font-bold text-slate-800">{booking.purpose}</h5>
                                    <div className="flex gap-3 mt-2 text-[10px] text-slate-500 font-semibold">
                                      <span className="flex items-center gap-0.5">
                                        <MapPin className="w-3 h-3 text-blue-600" />
                                        {booking.roomCode}
                                      </span>
                                      <span className="flex items-center gap-0.5">
                                        <UserIcon className="w-3 h-3 text-blue-600" />
                                        {booking.studentName}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}

                          {/* Static custom separators showing dynamic integration */}
                          <div className="flex items-center gap-2 py-2 pr-2 text-slate-400">
                            <span className="text-[9px] font-bold tracking-widest uppercase">Nghỉ trưa</span>
                            <div className="flex-grow border-t border-slate-200 border-dashed"></div>
                          </div>

                          <div className="relative group">
                            <div className="absolute -left-[18px] top-1 w-3.5 h-3.5 rounded-full bg-slate-400 border-2 border-white" />
                            <div className="bg-white rounded-xl p-3 shadow-xs border border-slate-200/50 opacity-80">
                              <div className="flex items-center gap-1.5 mb-1">
                                <span className="text-[9px] font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">Tiết 7-9</span>
                                <span className="text-[9px] text-slate-400">13:30 - 16:00</span>
                              </div>
                              <h5 className="text-xs font-bold text-slate-700">An toàn và Bảo mật thông tin</h5>
                              <p className="text-[9px] text-slate-500 mt-1">C3-Lab 01 • GV. Nguyễn Văn C</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : activeTab === 'dashboard' ? (
                    /* TAB: Trang chủ (Dashboard) */
                    <motion.div 
                      key="dashboard"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="space-y-4"
                    >
                      {/* Customer greeting widget */}
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Chào buổi sáng,</p>
                          <h3 className="text-base font-black text-slate-800 tracking-tight">Xin chào, Nguyễn Văn A</h3>
                        </div>
                        <img 
                          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100&h=100" 
                          alt="Student Avatar" 
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full border-2 border-white shadow-md object-cover"
                        />
                      </div>

                      {/* KPI Dashboard Bento Statistics */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-200/50 flex flex-col justify-between h-28">
                          <div className="flex items-start justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tổng số phòng</span>
                            <div className="bg-blue-100 text-blue-600 p-1.5 rounded-xl shrink-0">
                              <BookOpen className="w-4 h-4" />
                            </div>
                          </div>
                          <div>
                            <p className="text-2xl font-black text-blue-900">{totalRoomsCount}</p>
                            <p className="text-[9px] text-slate-400 font-bold">Phòng học cơ sở</p>
                          </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-200/50 flex flex-col justify-between h-28">
                          <div className="flex items-start justify-between col-span-1">
                            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Sẵn sàng</span>
                            <div className="bg-emerald-100 text-emerald-600 p-1.5 rounded-xl shrink-0">
                              <CheckCircle className="w-4 h-4" />
                            </div>
                          </div>
                          <div>
                            <p className="text-2xl font-black text-emerald-600">{emptyRoomsCount}</p>
                            <p className="text-[9px] text-slate-400 font-bold">Phòng trống khả dụng</p>
                          </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-200/50 flex flex-col justify-between h-28">
                          <div className="flex items-start justify-between">
                            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Đang học</span>
                            <div className="bg-amber-100 text-amber-600 p-1.5 rounded-xl shrink-0">
                              <Users className="w-4 h-4" />
                            </div>
                          </div>
                          <div>
                            <p className="text-2xl font-black text-amber-700">{activeRoomsCount}</p>
                            <p className="text-[9px] text-slate-400 font-bold">Lớp đang giảng dạy</p>
                          </div>
                        </div>

                        <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-200/50 flex flex-col justify-between h-28">
                          <div className="flex items-start justify-between">
                            <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">Cần xử lý</span>
                            <div className="bg-rose-100 text-rose-600 p-1.5 rounded-xl shrink-0">
                              <Wrench className="w-4 h-4" />
                            </div>
                          </div>
                          <div>
                            <p className="text-2xl font-black text-rose-600">{maintenanceRoomsCount}</p>
                            <p className="text-[9px] text-slate-400 font-bold">Phòng đang bảo trì</p>
                          </div>
                        </div>
                      </div>

                      {/* Quick Shortcut Navigation */}
                      <div className="bg-white rounded-2xl p-4 border border-slate-200/50 shadow-xs space-y-2">
                        <h4 className="text-xs font-bold text-slate-800">LỐI TẮT NHANH</h4>
                        <div className="grid grid-cols-4 gap-1">
                          <button 
                            onClick={() => setActiveTab('booking')}
                            className="flex flex-col items-center gap-1.5 p-1 hover:bg-slate-50 rounded-xl transition-all cursor-pointer group"
                          >
                            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center group-active:scale-95 transition-all">
                              <Calendar className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-semibold text-slate-600">Đặt phòng</span>
                          </button>
                          
                          <button 
                            onClick={() => setShowScheduleScreen(true)}
                            className="flex flex-col items-center gap-1.5 p-1 hover:bg-slate-50 rounded-xl transition-all cursor-pointer group"
                          >
                            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-active:scale-95 transition-all">
                              <Clock className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-semibold text-slate-600">Lịch học</span>
                          </button>

                          <button 
                            onClick={() => setActiveTab('reports')}
                            className="flex flex-col items-center gap-1.5 p-1 hover:bg-slate-50 rounded-xl transition-all cursor-pointer group"
                          >
                            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center group-active:scale-95 transition-all">
                              <Activity className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-semibold text-slate-600">Báo cáo</span>
                          </button>

                          <button 
                            onClick={() => setShowIssueForm(true)}
                            className="flex flex-col items-center gap-1.5 p-1 hover:bg-slate-50 rounded-xl transition-all cursor-pointer group"
                          >
                            <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center group-active:scale-95 transition-all">
                              <AlertTriangle className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-semibold text-slate-600">Báo hỏng</span>
                          </button>
                        </div>
                      </div>

                      {/* Notification alerts */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-bold text-slate-800 tracking-wider flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping"></span>
                            <span>THÔNG BÁO MỚI</span>
                          </h4>
                          <span className="text-[10px] font-bold text-blue-600">Xem tất cả</span>
                        </div>

                        <div className="space-y-2">
                          {notifications.map(notif => (
                            <div 
                              key={notif.id}
                              className={`bg-white p-3.5 rounded-xl border-l-4 shadow-xs flex gap-3 transition-colors ${
                                notif.type === 'warning' ? 'border-rose-500' : 'border-blue-500'
                              }`}
                            >
                              <div className={`p-2 rounded-full shrink-0 h-fit ${
                                notif.type === 'warning' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                              }`}>
                                {notif.type === 'warning' ? (
                                  <AlertTriangle className="w-4 h-4" />
                                ) : (
                                  <Info className="w-4 h-4" />
                                )}
                              </div>
                              <div className="space-y-0.5">
                                <h5 className="text-xs font-bold text-slate-800">{notif.title}</h5>
                                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{notif.description}</p>
                                <p className="text-[8px] text-slate-400 font-bold uppercase mt-1">{notif.time}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                    </motion.div>
                  ) : activeTab === 'search' ? (
                    /* TAB: Tra cứu phòng học (Search) */
                    <motion.div 
                      key="search"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="space-y-4"
                    >
                      {/* Search & Filter widgets */}
                      <div className="bg-white rounded-2xl p-4 border border-slate-200/50 shadow-xs space-y-3">
                        <div className="relative">
                          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                          <input 
                            type="text" 
                            placeholder="Nhập mã phòng (Ví dụ: A1-301)..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col gap-1">
                            <span className="text-[9px] font-bold text-slate-500">TÒA NHÀ</span>
                            <select 
                              value={searchBuilding}
                              onChange={(e) => setSearchBuilding(e.target.value)}
                              className="bg-slate-50 border border-slate-200/60 rounded-lg p-2 text-xs font-medium focus:outline-none"
                            >
                              <option>Tất cả</option>
                              <option>Tòa A</option>
                              <option>Tòa B</option>
                              <option>Tòa C</option>
                              <option>Tòa D</option>
                            </select>
                          </div>

                          <div className="flex flex-col gap-1">
                            <span className="text-[9px] font-bold text-slate-500">TRẠNG THÁI</span>
                            <select
                              value={searchStatus}
                              onChange={(e) => setSearchStatus(e.target.value)}
                              className="bg-slate-50 border border-slate-200/60 rounded-lg p-2 text-xs font-medium focus:outline-none"
                            >
                              <option>Tất cả</option>
                              <option>Trống</option>
                              <option>Đang sử dụng</option>
                              <option>Bảo trì</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Styled matching results */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center px-1">
                          <h4 className="text-xs font-bold text-slate-800">DANH SÁCH PHÒNG ({
                            rooms.filter(r => {
                              const matchQ = r.code.toLowerCase().includes(searchQuery.toLowerCase());
                              const matchB = searchBuilding === 'Tất cả' || r.building === searchBuilding;
                              const matchS = searchStatus === 'Tất cả' || r.status === searchStatus;
                              return matchQ && matchB && matchS;
                            }).length
                          })</h4>
                          <span className="text-[9px] font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded">Lọc: {searchStatus}</span>
                        </div>

                        <div className="space-y-3">
                          {rooms
                            .filter(r => {
                              const matchQ = r.code.toLowerCase().includes(searchQuery.toLowerCase());
                              const matchB = searchBuilding === 'Tất cả' || r.building === searchBuilding;
                              const matchS = searchStatus === 'Tất cả' || r.status === searchStatus;
                              return matchQ && matchB && matchS;
                            })
                            .map(room => (
                              <div 
                                key={room.id}
                                className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden"
                              >
                                <div className="flex justify-between items-start">
                                  <div>
                                    <div className="flex items-center gap-2 mb-1.5">
                                      <span className="text-sm font-black text-blue-900">{room.code}</span>
                                      
                                      <span className={`text-[8px] uppercase font-bold px-1.5 py-0.5 rounded-full ${
                                        room.status === 'Trống' 
                                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                                          : room.status === 'Đang sử dụng'
                                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                                      }`}>
                                        {room.status === 'Trống' ? 'AVAILABLE' : room.status === 'Đang sử dụng' ? 'OCCUPIED' : 'MAINTENANCE'}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-3 text-[10px] text-slate-500 font-bold">
                                      <span className="flex items-center gap-0.5">
                                        <Users className="w-3.5 h-3.5" />
                                        {room.capacity} ghế ngồi
                                      </span>
                                      <span className="flex items-center gap-0.5">
                                        <MapPin className="w-3.5 h-3.5" />
                                        {room.building}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Amenities Icons */}
                                  <div className="flex gap-1">
                                    {room.amenities.includes('Máy chiếu') && (
                                      <Video className="w-4 h-4 text-slate-400" title="Máy chiếu" />
                                    )}
                                    {room.amenities.includes('Smart TV') && (
                                      <Tv className="w-4 h-4 text-slate-400" title="Smart TV" />
                                    )}
                                    {room.amenities.includes('Loa') && (
                                      <Volume2 className="w-4 h-4 text-slate-400" title="Hệ thống âm thanh" />
                                    )}
                                    {room.amenities.includes('Wi-Fi 6') && (
                                      <Wifi className="w-4 h-4 text-slate-400" title="Wi-Fi 6" />
                                    )}
                                  </div>
                                </div>

                                <div className="mt-3 flex gap-2">
                                  {room.status === 'Trống' ? (
                                    <button 
                                      onClick={() => {
                                        setSelectedRoomId(room.id);
                                        setSelectedBuilding(room.building);
                                        setActiveTab('booking');
                                        addToast(`Đã chọn phòng ${room.code} cho form đăng ký!`, 'info');
                                      }}
                                      className="flex-grow bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs active:scale-95 transition-all cursor-pointer text-center"
                                    >
                                      Đăng ký nhanh
                                    </button>
                                  ) : room.status === 'Đang sử dụng' ? (
                                    <button 
                                      disabled
                                      className="flex-grow bg-slate-100 text-slate-400 font-bold py-2 rounded-lg text-xs cursor-not-allowed text-center"
                                    >
                                      Phòng đang bận
                                    </button>
                                  ) : (
                                    <div className="flex-grow bg-rose-50 text-rose-700 font-bold py-2 rounded-lg text-[10px] text-center border border-rose-100 italic">
                                      Dự kiến hoàn thành: {room.expectedCompletion || '18:00'}
                                    </div>
                                  )}
                                  
                                  <button 
                                    onClick={() => addToast(`Phòng ${room.code} thuộc ${room.building} - Sức chứa ${room.capacity} sinh viên. Đầy đủ máy lạnh, nước uống.`, 'info')}
                                    className="px-3 border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-center rounded-lg cursor-pointer"
                                  >
                                    <Info className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    </motion.div>
                  ) : activeTab === 'booking' ? (
                    /* TAB: Đăng ký mượn phòng (Booking Form) */
                    <motion.div 
                      key="booking"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="space-y-4"
                    >
                      {/* Read only user profile header info */}
                      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/50 space-y-3.5">
                        <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
                          <UserIcon className="w-4 h-4 text-blue-600" />
                          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">THÔNG TIN NGƯỜI MƯỢN</h4>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Họ tên</span>
                            <div className="bg-slate-50 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 border border-slate-100">
                              Nguyễn Văn A
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Mã sinh viên</span>
                            <div className="bg-slate-50 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 border border-slate-100">
                              SV2024001
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Main booking details entry */}
                      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/50 space-y-4">
                        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                          <Calendar className="w-4 h-4 text-blue-600" />
                          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">CHI TIẾT MƯỢN PHÒNG</h4>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-slate-600">Tòa nhà</label>
                            <div className="relative">
                              <select 
                                value={selectedBuilding} 
                                onChange={(e) => {
                                  setSelectedBuilding(e.target.value);
                                  // Update selected room code matching building
                                  const matchingRooms = rooms.filter(r => r.building === e.target.value && r.status === 'Trống');
                                  if (matchingRooms.length > 0) {
                                    setSelectedRoomId(matchingRooms[0].id);
                                  }
                                }}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none appearance-none"
                              >
                                <option>Tòa A</option>
                                <option>Tòa B</option>
                                <option>Tòa C</option>
                                <option>Tòa D</option>
                              </select>
                              <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-3 text-slate-500 pointer-events-none" />
                            </div>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-slate-600">Chọn phòng</label>
                            <div className="relative">
                              <select 
                                value={selectedRoomId}
                                onChange={(e) => setSelectedRoomId(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none appearance-none"
                              >
                                {rooms
                                  .filter(r => r.building === selectedBuilding)
                                  .map(r => (
                                    <option key={r.id} value={r.id}>{r.code}</option>
                                  ))}
                              </select>
                              <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-3 text-slate-500 pointer-events-none" />
                            </div>
                          </div>
                        </div>

                        {/* Capacity indicators */}
                        <div className="px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-emerald-800">
                            <Users className="w-4 h-4 shrink-0" />
                            <span className="text-xs font-bold">SỨC CHỨA TỐI ĐA:</span>
                          </div>
                          <span className="text-sm font-black text-emerald-600">{selectedRoomDetails?.capacity || 40} người</span>
                        </div>

                        {/* Date selection fields */}
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-slate-600">Ngày sử dụng</label>
                          <input 
                            type="date" 
                            value={bookingDate}
                            onChange={(e) => setBookingDate(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none"
                          />
                        </div>

                        {/* Time slots matching images */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-slate-600">Tiết bắt đầu</label>
                            <div className="relative">
                              <select 
                                value={timeStart}
                                onChange={(e) => setTimeStart(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none appearance-none"
                              >
                                <option>Tiết 1 (07:30)</option>
                                <option>Tiết 4 (10:15)</option>
                                <option>Tiết 7 (13:30)</option>
                                <option>Tiết 10 (16:15)</option>
                              </select>
                              <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-2.5 text-slate-500 pointer-events-none" />
                            </div>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-slate-600">Tiết kết thúc</label>
                            <div className="relative">
                              <select 
                                value={timeEnd}
                                onChange={(e) => setTimeEnd(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium focus:ring-1 focus:ring-blue-600 focus:outline-none appearance-none"
                              >
                                <option>Tiết 3 (10:00)</option>
                                <option>Tiết 6 (12:45)</option>
                                <option>Tiết 9 (16:00)</option>
                                <option>Tiết 12 (18:45)</option>
                              </select>
                              <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-2.5 text-slate-500 pointer-events-none" />
                            </div>
                          </div>
                        </div>

                        {/* Attendance input with validation rule matching screenshot */}
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-slate-600">Số người tham gia thực tế</label>
                          <div className="relative">
                            <input 
                              type="number" 
                              value={headcount}
                              onChange={(e) => setHeadcount(Number(e.target.value))}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none"
                            />
                            <UserIcon className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                          </div>
                          
                          {/* Real-time Validation Capacity Warning */}
                          {headcount > (selectedRoomDetails?.capacity || 40) && (
                            <motion.p 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="text-[10px] text-rose-600 font-bold mt-1 inline-flex items-center gap-1"
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Vượt quá sức chứa tối đa của phòng giảng đường!</span>
                            </motion.p>
                          )}
                        </div>

                        {/* Purpose selection */}
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-bold text-slate-600">Mục đích mượn</label>
                          <textarea 
                            value={bookingPurpose}
                            onChange={(e) => setBookingPurpose(e.target.value)}
                            rows={2}
                            placeholder="Ví dụ: Họp nhóm dự án khoa học, Ôn tập thi cuối kỳ..."
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none resize-none"
                          />
                        </div>

                        <button 
                          onClick={() => {
                            if (headcount > selectedRoomDetails.capacity) {
                              addToast('Cảnh báo: Số lượng người tham gia vượt quá sức chứa tối đa!', 'error');
                            }
                            setShowConfirmation(true);
                          }}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                        >
                          <CheckCircle className="w-4 h-4 shrink-0" />
                          Đăng ký mượn phòng
                        </button>
                      </div>

                      {/* Sticky notice */}
                      <div className="p-3 bg-slate-100 rounded-xl border border-dashed border-slate-300 flex items-start gap-2.5">
                        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[10px] font-black text-slate-800">Lưu ý quan trọng</p>
                          <p className="text-[10px] text-slate-500 font-medium leading-relaxed mt-0.5">
                            Yêu cầu mượn phòng sẽ được duyệt tự động/thủ công trong tối đa 24h làm việc. Vui lòng mang thẻ SV để nhận chìa khóa phòng.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ) : activeTab === 'reports' ? (
                    /* TAB: Thống kê & Báo cáo (Reports) */
                    <motion.div 
                      key="reports"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="space-y-4"
                    >
                      {/* Filter stats card */}
                      <div className="bg-white rounded-2xl p-4 border border-slate-200/50 shadow-xs space-y-3">
                        <h4 className="text-xs font-bold text-blue-900 leading-none">Thống kê & Hiệu suất sử dụng</h4>
                        <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">Phân tích hiệu quả vận hành cơ sở vật chất.</p>
                        
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-slate-500">TỪ NGÀY</span>
                            <input 
                              type="date" 
                              value={filterFrom}
                              onChange={(e) => setFilterFrom(e.target.value)}
                              className="border border-slate-200 rounded p-1.5 bg-slate-50 font-medium focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-slate-500">ĐẾN NGÀY</span>
                            <input 
                              type="date" 
                              value={filterTo}
                              onChange={(e) => setFilterTo(e.target.value)}
                              className="border border-slate-200 rounded p-1.5 bg-slate-50 font-medium focus:outline-none"
                            />
                          </div>
                        </div>

                        <button 
                          onClick={() => addToast(`Đã lọc thống kê từ ${filterFrom} đến ${filterTo}`, 'success')}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs leading-none cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          Áp dụng lọc dữ liệu
                        </button>
                      </div>

                      {/* Usage summary cards */}
                      <div className="space-y-2">
                        <div className="bg-white p-3 rounded-xl border border-slate-200/50 flex justify-between items-center">
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">Thời lượng đã mượn</span>
                            <span className="text-xl font-black text-blue-900">1,284 <span className="text-xs font-normal text-slate-400">giờ</span></span>
                            <div className="flex items-center gap-0.5 text-emerald-600 text-[9px] font-bold mt-0.5">
                              <TrendingUp className="w-3.5 h-3.5" />
                              <span>+12.5% so với tháng trước</span>
                            </div>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Clock className="w-4 h-4" />
                          </div>
                        </div>

                        <div className="bg-white p-3 rounded-xl border border-slate-200/50 flex justify-between items-center">
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">Hiệu suất phòng trống</span>
                            <span className="text-xl font-black text-emerald-600">78.2%</span>
                            <div className="flex items-center gap-0.5 text-emerald-600 text-[9px] font-bold mt-0.5">
                              <ArrowUp className="w-3.5 h-3.5" />
                              <span>Vận hành tối ưu ổn định</span>
                            </div>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <Activity className="w-4 h-4" />
                          </div>
                        </div>

                        <div className="bg-white p-3 rounded-xl border border-slate-200/50 flex justify-between items-center">
                          <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">Tổng số sự cố lỗi</span>
                            <span className="text-xl font-black text-rose-600">{issues.length} <span className="text-xs font-normal text-slate-400">ca</span></span>
                            <div className="flex items-center gap-0.5 text-rose-600 text-[9px] font-bold mt-0.5">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>-{issues.length} sự cố đã tiếp nhận</span>
                            </div>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                        </div>
                      </div>

                      {/* SVG Bar Chart representing custom data */}
                      <div className="bg-white rounded-2xl p-4 border border-slate-200/50 shadow-xs">
                        <h5 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider">PHÒNG MƯỢN NHIỀU NHẤT</h5>
                        
                        <div className="flex items-end justify-between gap-3 h-32 pt-2">
                          <div className="flex flex-col items-center gap-1.5 flex-1 group">
                            <div className="relative w-full bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-24">
                              <div className="bg-blue-600 w-full rounded-t-md transition-all group-hover:bg-blue-700" style={{ height: '90%' }}></div>
                            </div>
                            <span className="text-[9px] font-bold text-slate-500">R-101</span>
                          </div>

                          <div className="flex flex-col items-center gap-1.5 flex-1 group">
                            <div className="relative w-full bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-24">
                              <div className="bg-blue-600 w-full rounded-t-md transition-all group-hover:bg-blue-700" style={{ height: '75%' }}></div>
                            </div>
                            <span className="text-[9px] font-bold text-slate-500">R-204</span>
                          </div>

                          <div className="flex flex-col items-center gap-1.5 flex-1 group">
                            <div className="relative w-full bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-24">
                              <div className="bg-blue-600 w-full rounded-t-md transition-all group-hover:bg-blue-700" style={{ height: '55%' }}></div>
                            </div>
                            <span className="text-[9px] font-bold text-slate-500">L-302</span>
                          </div>

                          <div className="flex flex-col items-center gap-1.5 flex-1 group">
                            <div className="relative w-full bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-24">
                              <div className="bg-blue-600 w-full rounded-t-md transition-all group-hover:bg-blue-700" style={{ height: '80%' }}></div>
                            </div>
                            <span className="text-[9px] font-bold text-slate-500">R-105</span>
                          </div>

                          <div className="flex flex-col items-center gap-1.5 flex-1 group">
                            <div className="relative w-full bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-24">
                              <div className="bg-blue-600 w-full rounded-t-md transition-all group-hover:bg-blue-700" style={{ height: '40%' }}></div>
                            </div>
                            <span className="text-[9px] font-bold text-slate-500">B-201</span>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center">
                          <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">Phòng A1-301 là nơi học nhóm yêu thích nhất.</p>
                          <button 
                            onClick={() => addToast('Đang tải đầy đủ chi tiết báo cáo...', 'info')}
                            className="text-[10px] text-blue-600 font-bold hover:underline"
                          >
                            Chi tiết
                          </button>
                        </div>
                      </div>

                    </motion.div>
                  ) : (
                    /* TAB: Quản lý phòng học (Admin) */
                    <motion.div 
                      key="admin"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="space-y-4"
                    >
                      <div className="bg-white rounded-2xl p-4 border border-slate-200/50 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-bold text-blue-900 uppercase">Thêm & Cập nhật phòng học</h4>
                          <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">Admin Mode</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-slate-500">MÃ PHÒNG</span>
                            <input 
                              type="text"
                              placeholder="A1-305"
                              value={adminRoomCode}
                              onChange={(e) => setAdminRoomCode(e.target.value.toUpperCase())}
                              className="border border-slate-200 rounded p-1.5 bg-slate-50 font-bold focus:outline-none text-[11px]"
                            />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-slate-500">SỨC CHỨA</span>
                            <input 
                              type="number"
                              placeholder="45"
                              value={adminCapacity}
                              onChange={(e) => setAdminCapacity(parseInt(e.target.value) || 45)}
                              className="border border-slate-200 rounded p-1.5 bg-slate-50 font-bold focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-slate-500">TÒA NHÀ / KHỐI</span>
                            <select 
                              value={adminBuilding}
                              onChange={(e) => setAdminBuilding(e.target.value)}
                              className="border border-slate-200 rounded p-1.5 bg-slate-50 font-medium focus:outline-none text-[10px]"
                            >
                              <option>Tòa A</option>
                              <option>Tòa B</option>
                              <option>Tòa C</option>
                              <option>Tòa D</option>
                            </select>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-slate-500">TẦNG HỌC</span>
                            <input 
                              type="number"
                              placeholder="3"
                              value={adminFloor}
                              onChange={(e) => setAdminFloor(parseInt(e.target.value) || 1)}
                              className="border border-slate-200 rounded p-1.5 bg-slate-50 font-bold focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-0.5 text-[10px]">
                          <span className="font-bold text-slate-500">TÌNH TRẠNG VẬN HÀNH</span>
                          <select 
                            value={adminStatus}
                            onChange={(e) => setAdminStatus(e.target.value as any)}
                            className="border border-slate-200 rounded p-1 bg-slate-50 font-medium focus:outline-none text-[11px]"
                          >
                            <option value="Trống">Trống (Sẵn sàng)</option>
                            <option value="Đang sử dụng">Đang sử dụng (Giảng dạy)</option>
                            <option value="Bảo trì">Bảo trì (Sự cố kĩ thuật)</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-0.5 text-[10px]">
                          <span className="font-bold text-slate-500">THIẾT BỊ ĐÃ LẮP ĐẶT</span>
                          <input 
                            type="text"
                            placeholder="Màn hình, Máy chiếu, Wi-Fi 6..."
                            value={adminAmenities}
                            onChange={(e) => setAdminAmenities(e.target.value)}
                            className="border border-slate-200 rounded p-1.5 bg-slate-50 text-[10px] focus:outline-none"
                          />
                        </div>

                        <button 
                          onClick={handleAdminSaveRoom}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1 shadow-md"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{editingRoomId ? "Lưu thông tin phòng" : "Thêm phòng học mới"}</span>
                        </button>
                      </div>

                      {/* List Rooms for Admin CRUD */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center px-1">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DANH SÁCH QUẢN LÝ ({rooms.length} PHÒNG)</span>
                          <span className="text-[9px] text-slate-400 font-medium">Bấm cờ lê để sửa</span>
                        </div>

                        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                          {rooms.map(room => (
                            <div key={room.id} className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between items-center shadow-xs">
                              <div>
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span className="font-extrabold text-slate-850 text-xs">{room.code}</span>
                                  <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded ${
                                    room.status === 'Trống' ? 'bg-emerald-100 text-emerald-800' :
                                    room.status === 'Đang sử dụng' ? 'bg-amber-100 text-amber-800' :
                                    'bg-rose-100 text-rose-800'
                                  }`}>{room.status}</span>
                                </div>
                                <p className="text-[9px] text-slate-400 font-bold uppercase">{room.building} • Tầng {room.floor} • Sức chứa: {room.capacity}</p>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button 
                                  onClick={() => handleAdminClickEdit(room)}
                                  className="p-1 rounded-full hover:bg-slate-100 text-blue-600 transition-colors cursor-pointer"
                                  title="Chỉnh sửa"
                                >
                                  <Wrench className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => handleAdminDeleteRoom(room.id)}
                                  className="p-1 rounded-full hover:bg-slate-100 text-rose-600 transition-colors cursor-pointer"
                                  title="Xóa phòng"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Nav Bar Navigation strip for Phone Simulator */}
              <div className="bg-white border-t border-slate-200.60 py-2.5 px-2 shrink-0 flex justify-around items-center relative z-20 shadow-neutral-100 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
                <button 
                  onClick={() => {
                    setActiveTab('dashboard');
                    setShowIssueForm(false);
                    setShowScheduleScreen(false);
                  }}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-all cursor-pointer ${
                    activeTab === 'dashboard' && !showIssueForm && !showScheduleScreen ? 'text-blue-600 scale-105 font-bold' : 'text-slate-400'
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                  <span className="text-[9px] font-bold">Trang chủ</span>
                </button>

                <button 
                  onClick={() => {
                    setActiveTab('search');
                    setShowIssueForm(false);
                    setShowScheduleScreen(false);
                  }}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-all cursor-pointer ${
                    activeTab === 'search' && !showIssueForm && !showScheduleScreen ? 'text-blue-600 scale-105 font-bold' : 'text-slate-400'
                  }`}
                >
                  <Search className="w-4 h-4" />
                  <span className="text-[9px] font-bold">Tra cứu</span>
                </button>

                <button 
                  onClick={() => {
                    setActiveTab('booking');
                    setShowIssueForm(false);
                    setShowScheduleScreen(false);
                  }}
                  className={`flex flex-col items-center justify-center w-8 h-8 rounded-full transition-all cursor-pointer ${
                    activeTab === 'booking' && !showIssueForm && !showScheduleScreen 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 scale-110' 
                      : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                  }`}
                >
                  <Plus className="w-4 h-4 shrink-0" />
                </button>

                <button 
                  onClick={() => {
                    setActiveTab('reports');
                    setShowIssueForm(false);
                    setShowScheduleScreen(false);
                  }}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-all cursor-pointer ${
                    activeTab === 'reports' && !showIssueForm && !showScheduleScreen ? 'text-blue-600 scale-105 font-bold' : 'text-slate-400'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                  <span className="text-[9px] font-bold">Thống kê</span>
                </button>

                <button 
                  onClick={() => {
                    setActiveTab('admin');
                    setShowIssueForm(false);
                    setShowScheduleScreen(false);
                  }}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-all cursor-pointer ${
                    activeTab === 'admin' && !showIssueForm && !showScheduleScreen ? 'text-blue-600 scale-105 font-bold' : 'text-slate-400'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span className="text-[9px] font-bold">Quản lý</span>
                </button>
              </div>

              {/* MODAL: Booking Confirmation Overlay mirroring Screenshot 2 */}
              <AnimatePresence>
                {showConfirmation && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
                  >
                    <motion.div 
                      initial={{ scale: 0.9, y: 30 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.9, y: 30 }}
                      className="bg-white rounded-3xl p-5 shadow-2xl max-w-[320px] w-full border border-slate-200/80"
                    >
                      <h3 className="text-base font-black text-slate-800 text-center mb-4 pb-2 border-b border-slate-100">
                        Xác nhận đăng ký phòng
                      </h3>

                      <div className="space-y-2.5 mb-5 text-slate-700">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-medium">Phòng:</span>
                          <span className="font-extrabold text-blue-600">{selectedRoomDetails.code}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-medium">Ngày mượn:</span>
                          <span className="font-semibold">{bookingDate}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-medium">Thời gian:</span>
                          <span className="font-semibold">{timeStart.split(' ')[0]} - {timeEnd.split(' ')[0]}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-medium font-semibold">Mục đích:</span>
                          <span className="font-semibold max-w-[160px] truncate text-right">{bookingPurpose || "Học nhóm"}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-medium">Số người:</span>
                          <span className="font-semibold text-emerald-600 font-black">{headcount} sinh viên</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <button 
                          onClick={executeBooking}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-xs active:scale-95 transition-all shadow-md cursor-pointer text-center"
                        >
                          Xác nhận đặt phòng
                        </button>
                        <button 
                          onClick={() => setShowConfirmation(false)}
                          className="w-full border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold py-3 rounded-xl text-xs active:scale-95 transition-all cursor-pointer text-center"
                        >
                          Hủy yêu cầu
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

            {/* Hardware Home Button Bar */}
            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-700/60 rounded-full z-40"></div>
          </div>

          {/* Quick interactive user feedback instruction panel */}
          <div className="mt-4 text-center max-w-[360px] bg-slate-900 border border-slate-800 p-3.5 rounded-2xl">
            <h5 className="text-[11px] font-black uppercase text-blue-400 tracking-widest mb-1">KIỂM THỬ TRÊN MÔ PHỎNG</h5>
            <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
              Bạn có thể nhấp chọn mượn phòng, kiểm thử cảnh báo hỏng hóc hoặc vượt quá sức chứa, gửi báo cáo sự cố để cập nhật SQLite cục bộ ngay tức khắc!
            </p>
          </div>
        </div>

        {/* RIGHT COMPONENT: Android Studio Studio Code Hub Explorer / Workspace */}
        <div id="android-code" className="flex-grow bg-slate-950 border border-slate-800 rounded-3xl p-4 flex flex-col min-h-[500px]">
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <FolderTree className="w-5 h-5 text-blue-500 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide uppercase">Cấu trúc Mã Nguồn Android Kotlin</h3>
                <p className="text-xs text-slate-400">Thiết kế hệ Android Room Database, DAO, Model, ViewModel & Compose Screens</p>
              </div>
            </div>

            <div className="relative w-full md:w-56 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              <input 
                type="text" 
                placeholder="Tìm file Kotlin..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-blue-500 font-semibold"
              />
            </div>
          </div>

          <div className="flex-grow flex flex-col md:flex-row gap-4 pt-4 min-h-0">
            
            {/* File List Side-Nav Explorer */}
            <div className="md:w-60 bg-slate-900/60 border border-slate-800/80 rounded-xl p-2 shrink-0 overflow-y-auto max-h-[380px] md:max-h-full">
              <span className="text-[9px] font-bold text-slate-500 block px-2.5 py-1 uppercase tracking-wider">PROJECT FILES</span>
              
              <div className="space-y-1 mt-2">
                {androidProjectFiles
                  .filter(f => f.name.toLowerCase().includes(searchText.toLowerCase()) || f.path.toLowerCase().includes(searchText.toLowerCase()))
                  .map(file => (
                    <button
                      key={file.path}
                      onClick={() => {
                        setActiveFile(file);
                        addToast(`Đã nạp tệp: ${file.name}`, 'info');
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between group cursor-pointer ${
                        activeFile.path === file.path 
                          ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 font-bold' 
                          : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Terminal className={`w-3.5 h-3.5 shrink-0 ${activeFile.path === file.path ? 'text-blue-400' : 'text-slate-500'}`} />
                        <span className="truncate">{file.name}</span>
                      </div>
                      <span className="text-[9px] font-semibold opacity-0 group-hover:opacity-100 bg-slate-800 text-slate-400 px-1 py-0.5 rounded transition-all">Select</span>
                    </button>
                  ))}
              </div>
            </div>

            {/* Actual code display area with syntax highlights mock */}
            <div className="flex-grow flex flex-col bg-slate-900 rounded-xl border border-slate-800 overflow-hidden min-w-0">
              {/* Header inside editor */}
              <div className="bg-slate-950/60 px-4 py-2 flex items-center justify-between border-b border-slate-800 text-xs text-slate-400">
                <div className="flex items-center gap-2 font-mono">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span className="font-semibold text-slate-300 truncate">{activeFile.path}</span>
                </div>

                <button
                  onClick={() => handleCopyCode(activeFile.content)}
                  className="flex items-center gap-1 bg-slate-850 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 transition-colors cursor-pointer active:scale-95"
                >
                  <Copy className="w-3.5 h-3.5 text-blue-400" />
                  <span>{copiedFile === activeFile.name ? "Đã sao chép!" : "Sao chép mã"}</span>
                </button>
              </div>

              {/* Code window with line numbers */}
              <div className="flex-grow p-4 font-mono text-xs overflow-auto bg-slate-950 text-slate-350 select-text leading-relaxed custom-scrollbar">
                <pre className="text-left whitespace-pre block">
                  <code className="block">
                    {/* Simplified kotlin styled mockup rendering code content with keyword styles */}
                    {activeFile.content.split('\n').map((line, idx) => {
                      // Apply basic visual highlight coloring for terminal look
                      let highlighted = line;
                      const keywords = [
                        'package', 'import', 'data class', 'class', 'interface', '@Entity', 
                        'val', 'fun', 'suspend', 'var', 'private', 'abstract', 'override',
                        'return', 'if', 'for', 'in', 'lateinit', 'companion object', 'abstract class'
                      ];
                      
                      return (
                        <div key={idx} className="flex hover:bg-slate-900/35 px-1 py-0.2">
                          <span className="w-8 select-none text-slate-600 text-right pr-4 tracking-normal font-mono text-[10px]">{idx + 1}</span>
                          <span className="text-slate-300 flex-grow font-sans font-medium whitespace-pre">
                            {line}
                          </span>
                        </div>
                      );
                    })}
                  </code>
                </pre>
              </div>
            </div>

          </div>

          <div className="mt-4 p-4 bg-slate-900/40 border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Chương trình cơ sở dữ liệu Room hỗ trợ lưu trữ Offline và kích hoạt Thread an toàn sử dụng Kotlin Coroutine Flows.</span>
            </div>
            
            <a 
              href="/android/README.md"
              target="_blank"
              onClick={(e) => {
                e.preventDefault();
                addToast("Xem README.md chi tiết trong thư mục /android", "info");
              }}
              className="text-xs text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1.5"
            >
              <span>Xem tài liệu hỗ trợ Database</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>

      </div>

      {/* Footer system details */}
      <footer className="bg-slate-950 border-t border-slate-800 py-4 px-6 text-center text-xs text-slate-500 tracking-normal leading-normal shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <p>© 2026 Smart Classroom Manager System. Thiết kế theo phong cách Google Corporate Modern.</p>
          <div className="flex gap-4">
            <span className="font-semibold text-slate-400">Hỗ trợ SQLite</span>
            <span className="font-semibold text-slate-400">Jetpack Compose UI/UX</span>
            <span className="font-semibold text-slate-400">Kotlin Clean Architecture</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
