package com.classroom.smart.database

import androidx.room.*
import com.classroom.smart.model.User
import com.classroom.smart.model.RoomEntity
import com.classroom.smart.model.BookingEntity
import com.classroom.smart.model.IssueReportEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface RoomDao {
    @Query("SELECT * FROM rooms")
    fun getAllRoomsFlow(): Flow<List<RoomEntity>>

    @Query("SELECT * FROM rooms WHERE building = :building AND status = :status")
    suspend fun getRoomsByFilter(building: String, status: String): List<RoomEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRooms(rooms: List<RoomEntity>)

    @Update
    suspend fun updateRoom(room: RoomEntity)

    @Query("SELECT COUNT(*) FROM rooms")
    fun getRoomCount(): Flow<Int>

    @Query("SELECT COUNT(*) FROM rooms WHERE status = 'Trống'")
    fun getAvailableCount(): Flow<Int>

    @Query("SELECT * FROM bookings ORDER BY date DESC")
    fun getAllBookingsFlow(): Flow<List<BookingEntity>>

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertBooking(booking: BookingEntity): Long

    @Delete
    suspend fun deleteBooking(booking: BookingEntity)

    @Query("SELECT * FROM issues ORDER BY timestamp DESC")
    fun getAllIssuesFlow(): Flow<List<IssueReportEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertIssue(issue: IssueReportEntity): Long
}
