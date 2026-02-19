package dto

import "time"

// ==================== AUTH ====================
type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
}

type LoginResponse struct {
	Token     string    `json:"token"`
	UserID    uint      `json:"user_id"`
	Email     string    `json:"email"`
	FullName  string    `json:"full_name"`
	Role      string    `json:"role"`
	MajorID   *uint     `json:"major_id,omitempty"`
	ExpiresAt time.Time `json:"expires_at"`
}

// ==================== PROFILE ====================
type ProfileResponse struct {
	ID           uint      `json:"id"`
	Email        string    `json:"email"`
	Username     string    `json:"username"`
	FullName     string    `json:"full_name"`
	NIS          string    `json:"nis,omitempty"`
	Role         string    `json:"role"`
	MajorID      *uint     `json:"major_id,omitempty"`
	MajorName    string    `json:"major_name,omitempty"` // TAMBAHKAN INI
	SignatureURL string    `json:"signature_url,omitempty"`
	PhotoURL     string    `json:"photo_url,omitempty"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type UpdateProfileRequest struct {
	FullName string `json:"full_name,omitempty"`
	Password string `json:"password,omitempty"`
}

// ==================== ATTENDANCE ====================
type AttendanceResponse struct {
	ID        uint   `json:"id"`
	UserID    uint   `json:"user_id"`
	FullName  string `json:"full_name,omitempty"`
	MajorName string `json:"major_name,omitempty"`
	Date      string `json:"date"`

	// Morning - Always include in response
	MorningCheckIn  string `json:"morning_check_in"`
	MorningStatus   string `json:"morning_status"`
	MorningPhotoURL string `json:"morning_photo_url"`

	// Afternoon - Always include in response
	AfternoonCheckIn  string `json:"afternoon_check_in"`
	AfternoonStatus   string `json:"afternoon_status"`
	AfternoonPhotoURL string `json:"afternoon_photo_url"`

	Notes     string    `json:"notes,omitempty"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type AttendanceCreateRequest struct {
	Date     string `json:"date" binding:"required"`
	PhotoURL string `json:"photo_url,omitempty"`
	Notes    string `json:"notes,omitempty"`
}

type AttendanceUpdateRequest struct {
	PhotoURL string `json:"photo_url,omitempty"`
	Notes    string `json:"notes,omitempty"`
}

// ==================== DAILY REPORT ====================
type DailyReportResponse struct {
	ID         uint      `json:"id"`
	UserID     uint      `json:"user_id"`
	Date       string    `json:"date"`
	Activities string    `json:"activities"`
	Activity   string    `json:"activity,omitempty"`
	FullName   string    `json:"full_name,omitempty"`
	PhotoURL   string    `json:"photo_url,omitempty"`
	Status     string    `json:"status"`
	Grade      string    `json:"grade,omitempty"`
	MajorID    *uint     `json:"major_id,omitempty"`
	ReviewedBy *uint     `json:"reviewed_by,omitempty"`
	ReviewedAt *string   `json:"reviewed_at,omitempty"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type DailyReportCreateRequest struct {
	Date       string `json:"date" binding:"required"`
	Activities string `json:"activities" binding:"required"`
}

type DailyReportUpdateRequest struct {
	Activities string `json:"activities" binding:"required"`
}

type DailyReportGradeResponse struct {
	ID            uint      `json:"id"`
	DailyReportID uint      `json:"daily_report_id"`
	Grade         string    `json:"grade"`
	Notes         string    `json:"notes,omitempty"`
	GradedBy      uint      `json:"graded_by"`
	SignatureURL  string    `json:"signature_url,omitempty"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type GradeDailyReportRequest struct {
	Grade        string `json:"grade" binding:"required"`
	Notes        string `json:"notes,omitempty"`
	SignatureURL string `json:"signature_url,omitempty"`
}

// ==================== WEEKLY REPORT ====================
type WeeklyReportResponse struct {
	ID         uint      `json:"id"`
	UserID     uint      `json:"user_id"`
	WeekNumber int       `json:"week_number"`
	StartDate  string    `json:"start_date"`
	EndDate    string    `json:"end_date"`
	Activities string    `json:"activities"`
	Status     string    `json:"status"`
	ReviewedBy *uint     `json:"reviewed_by,omitempty"`
	ReviewedAt *string   `json:"reviewed_at,omitempty"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type WeeklyReportCreateRequest struct {
	WeekNumber int    `json:"week_number" binding:"required"`
	StartDate  string `json:"start_date" binding:"required"`
	EndDate    string `json:"end_date" binding:"required"`
	Activities string `json:"activities" binding:"required"`
}

type WeeklyReportUpdateRequest struct {
	Activities string `json:"activities" binding:"required"`
}

type UpdateWeeklyReportStatusRequest struct {
	Status string `json:"status" binding:"required,oneof=approved rejected"`
}

// ==================== SCHEDULE ====================
type ScheduleOverviewResponse struct {
	ID          uint                  `json:"id"`
	MajorID     uint                  `json:"major_id"`
	StartDate   string                `json:"start_date"`
	EndDate     string                `json:"end_date"`
	Title       string                `json:"title"`
	Description string                `json:"description,omitempty"`
	Days        []ScheduleDayResponse `json:"days"`
	CreatedBy   uint                  `json:"created_by"`
	CreatedAt   time.Time             `json:"created_at"`
	UpdatedAt   time.Time             `json:"updated_at"`
}

type ScheduleDayResponse struct {
	ID             uint      `json:"id"`
	DayName        string    `json:"day_name"`
	Date           string    `json:"date"`
	WorkStartTime  string    `json:"work_start_time"`
	WorkEndTime    string    `json:"work_end_time"`
	BreakStartTime string    `json:"break_start_time"`
	BreakEndTime   string    `json:"break_end_time"`
	Activity       string    `json:"activity,omitempty"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type CreateScheduleRequest struct {
	MajorID     uint                       `json:"major_id" binding:"required"`
	Title       string                     `json:"title" binding:"required"`
	StartDate   string                     `json:"start_date" binding:"required"`
	EndDate     string                     `json:"end_date" binding:"required"`
	Description string                     `json:"description,omitempty"`
	Days        []CreateScheduleDayRequest `json:"days" binding:"required,len=5"`
}

type CreateScheduleDayRequest struct {
	DayName        string `json:"day_name" binding:"required"`
	Date           string `json:"date" binding:"required"`
	WorkStartTime  string `json:"work_start_time"`
	WorkEndTime    string `json:"work_end_time"`
	BreakStartTime string `json:"break_start_time"`
	BreakEndTime   string `json:"break_end_time"`
	Activity       string `json:"activity"`
}

type UpdateScheduleDayRequest struct {
	ID             *uint   `json:"id,omitempty"`
	DayName        *string `json:"day_name,omitempty"`
	Date           *string `json:"date,omitempty"`
	WorkStartTime  *string `json:"work_start_time,omitempty"`
	WorkEndTime    *string `json:"work_end_time,omitempty"`
	BreakStartTime *string `json:"break_start_time,omitempty"`
	BreakEndTime   *string `json:"break_end_time,omitempty"`
	Activity       *string `json:"activity,omitempty"`
}

type UpdateScheduleRequest struct {
	MajorID     *uint                      `json:"major_id,omitempty"`
	Title       *string                    `json:"title,omitempty"`
	StartDate   *string                    `json:"start_date,omitempty"`
	EndDate     *string                    `json:"end_date,omitempty"`
	Description *string                    `json:"description,omitempty"`
	Days        []UpdateScheduleDayRequest `json:"days,omitempty"`
}

type DailyScheduleResponse struct {
	ID                  uint      `json:"id"`
	Day                 string    `json:"day"`
	Date                string    `json:"date"`
	StartTime           string    `json:"start_time"`
	EndTime             string    `json:"end_time"`
	ActivityType        string    `json:"activity_type"`
	ActivityDescription string    `json:"activity_description"`
	CreatedBy           uint      `json:"created_by"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}

type CreateDailyScheduleRequest struct {
	Day                 string `json:"day" binding:"required"`
	Date                string `json:"date" binding:"required"`
	StartTime           string `json:"start_time" binding:"required"`
	EndTime             string `json:"end_time" binding:"required"`
	ActivityType        string `json:"activity_type" binding:"required"`
	ActivityDescription string `json:"activity_description" binding:"required"`
}

// ==================== MAJOR ====================
type MajorResponse struct {
	ID          uint      `json:"id"`
	Name        string    `json:"name"`
	Description string    `json:"description,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type CreateMajorRequest struct {
	Name        string `json:"name" binding:"required"`
	Description string `json:"description,omitempty"`
}

type UpdateMajorRequest struct {
	Name        string `json:"name,omitempty"`
	Description string `json:"description,omitempty"`
}

// ==================== STUDENT ====================
type StudentResponse struct {
	ID        uint      `json:"id"`
	Email     string    `json:"email"`
	Username  string    `json:"username"`
	FullName  string    `json:"full_name"`
	NIS       string    `json:"nis,omitempty"`
	Role      string    `json:"role"`
	MajorID   *uint     `json:"major_id,omitempty"`
	MajorName string    `json:"major_name,omitempty"`
	CreatedAt time.Time `json:"created_at"`
}

type CreateStudentRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	FullName string `json:"full_name" binding:"required"`
	MajorID  *uint  `json:"major_id,omitempty"`
}

type UpdateStudentRequest struct {
	Email    string `json:"email,omitempty" binding:"omitempty,email"`
	Password string `json:"password,omitempty" binding:"omitempty,min=6"`
	FullName string `json:"full_name,omitempty"`
	MajorID  *uint  `json:"major_id,omitempty"`
	NIS      string `json:"nis,omitempty"`
}

// ==================== PROGRESS ====================
type ProgressResponse struct {
	ID                     uint      `json:"id"`
	UserID                 uint      `json:"user_id"`
	TotalDays              int       `json:"total_days"`
	CompletedDays          int       `json:"completed_days"`
	AttendanceCount        int       `json:"attendance_count"`
	DailyReportCount       int       `json:"daily_report_count"`
	DailyReportGradedCount int       `json:"daily_report_graded_count"` // GANTI
	ProgressPercentage     float64   `json:"progress_percentage"`
	LastUpdated            string    `json:"last_updated"`
	CreatedAt              time.Time `json:"created_at"`
}

// ==================== SIMPLE RESPONSES ====================
type SimpleUserResponse struct {
	ID       uint   `json:"id"`
	Email    string `json:"email"`
	FullName string `json:"full_name"`
	Role     string `json:"role"`
}

type SimpleMajorResponse struct {
	ID   uint   `json:"id"`
	Name string `json:"name"`
}

// ==================== SUCCESS RESPONSE ====================
type SuccessResponse struct {
	Success bool        `json:"success"`
	Message string      `json:"message,omitempty"`
	Data    interface{} `json:"data,omitempty"`
	Count   int         `json:"count,omitempty"`
}

// Helper function untuk success response
func NewSuccessResponse(data interface{}, message ...string) SuccessResponse {
	msg := ""
	if len(message) > 0 {
		msg = message[0]
	}

	// Jika data adalah slice, tambah count
	switch v := data.(type) {
	case []interface{}:
		return SuccessResponse{
			Success: true,
			Message: msg,
			Data:    v,
			Count:   len(v),
		}
	default:
		return SuccessResponse{
			Success: true,
			Message: msg,
			Data:    data,
		}
	}
}
