package com.example.btl_cuoiky.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.btl_cuoiky.database.RoomDao
import com.example.btl_cuoiky.model.BookingEntity
import com.example.btl_cuoiky.model.IssueReportEntity
import com.example.btl_cuoiky.model.RoomEntity
import com.example.btl_cuoiky.model.UserEntity
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

/**
 * Lớp ClassroomViewModel quản lý trạng thái luồng (Flow State) và xử lý toàn bộ logic
 * chức năng (backend di động) của ứng dụng Smart Classroom, đồng bộ dữ liệu chuẩn với SQLite
 */
class ClassroomViewModel(private val dao: RoomDao) : ViewModel() {

    // --- CÁC ĐƯỜNG DẪN LUỒNG DỮ LIỆU ĐỒNG BỘ THỜI GIAN THỰC ---
    
    // Luồng dữ liệu danh sách phòng học
    val allRooms: StateFlow<List<RoomEntity>> = dao.getAllRoomsFlow()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // Luồng dữ liệu danh sách đặt lịch mượn phòng
    val allBookings: StateFlow<List<BookingEntity>> = dao.getAllBookingsFlow()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // Luồng số liệu tổng quan phòng học cho Dashboard
    val totalRoomCount: StateFlow<Int> = dao.getRoomCount()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    val availableRoomCount: StateFlow<Int> = dao.getAvailableCount()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    // Luồng thông tin cá nhân của người mượn
    private val _currentUser = MutableStateFlow<UserEntity?>(null)
    val currentUser: StateFlow<UserEntity?> = _currentUser.asStateFlow()

    init {
        loadUserSession()
    }

    private fun loadUserSession() {
        viewModelScope.launch {
            // Lấy thông tin tài khoản mặc định phục vụ kiểm thử
            val user = dao.getUserById("2023605485")
            _currentUser.value = user
        }
    }

    // --- LOGIC CHỨC NĂNG NGHIỆP VỤ ---

    /**
     * Chức năng: Đăng ký mượn phòng học mới
     * Xử lý: Thêm một bản ghi vào bảng 'bookings' và tự động cập nhật lại
     * trạng thái phòng học sang "Đang sử dụng" trong cơ sở dữ liệu.
     */
    fun registerRoomBooking(
        roomCode: String,
        date: String,
        timeSlot: String,
        startTime: String,
        endTime: String,
        purpose: String,
        studentName: String,
        studentId: String,
        headcount: Int,
        onSuccess: () -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            // Kiểm tra ràng buộc sức chứa của phòng
            val targetRoom = allRooms.value.find { it.code == roomCode }
            if (targetRoom != null && headcount > targetRoom.capacity) {
                onError("Số lượng người tham gia ($headcount) vượt quá sức chứa tối đa của phòng (${targetRoom.capacity} người)!")
                return@launch
            }

            val newBooking = BookingEntity(
                roomCode = roomCode,
                date = date,
                timeSlot = timeSlot,
                startTime = startTime,
                endTime = endTime,
                purpose = purpose,
                studentName = studentName,
                studentId = studentId,
                headcount = headcount
            )

            // Lưu trữ booking mới vào SQLite thông qua DAO
            val resultId = dao.insertBooking(newBooking)
            if (resultId > 0) {
                // Cập nhật trạng thái phòng học đích thành "Đang sử dụng"
                targetRoom?.let { room ->
                    dao.updateRoom(room.copy(status = "Đang sử dụng"))
                }
                onSuccess()
            } else {
                onError("Không thể lưu đăng ký mượn phòng, vui lòng thử lại sau!")
            }
        }
    }

    /**
     * Chức năng: Gửi báo cáo hư hại, sự cố thiết bị tại phòng học
     * Xử lý: Ghi nhận sự cố vào SQLite và tự động đổi trạng thái phòng học sang bảo trì "Bảo trì".
     */
    fun submitFacilityIssue(
        building: String,
        roomCode: String,
        type: String,
        priority: String,
        description: String,
        onSuccess: () -> Unit
    ) {
        viewModelScope.launch {
            val issueReport = IssueReportEntity(
                building = building,
                roomCode = roomCode,
                type = type,
                priority = priority,
                description = description
            )

            // Ghi nhận sự cố vào Db
            dao.insertIssue(issueReport)

            // Tự động chuyển đổi phòng đó sang trạng thái bảo trì
            allRooms.value.find { it.code == roomCode }?.let { room ->
                dao.updateRoom(room.copy(status = "Bảo trì", expectedCompletion = "Đang xử lý"))
            }

            onSuccess()
        }
    }

    /**
     * Chức năng: Thêm phòng học mới (Quản lý phòng học)
     */
    fun addRoom(room: RoomEntity, onSuccess: () -> Unit) {
        viewModelScope.launch {
            val result = dao.insertRoom(room)
            if (result > 0) {
                onSuccess()
            }
        }
    }

    /**
     * Chức năng: Cập nhật phòng học (Quản lý phòng học)
     */
    fun updateRoom(room: RoomEntity, onSuccess: () -> Unit) {
        viewModelScope.launch {
            dao.updateRoom(room)
            onSuccess()
        }
    }

    /**
     * Chức năng: Xóa phòng học (Quản lý phòng học)
     */
    fun deleteRoom(room: RoomEntity, onSuccess: () -> Unit) {
        viewModelScope.launch {
            dao.deleteRoom(room)
            onSuccess()
        }
    }
}
