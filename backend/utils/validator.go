package utils

import (
    "time"
    "regexp"
    "strings"
    "unicode"
)

type Validator struct{}

func NewValidator() *Validator {
    return &Validator{}
}

func (v *Validator) ValidateDate(dateStr string) (time.Time, error) {
    layouts := []string{
        "2006-01-02",
        "02/01/2006",
        "2006-01-02T15:04:05Z",
    }
    
    for _, layout := range layouts {
        if t, err := time.Parse(layout, dateStr); err == nil {
            return t, nil
        }
    }
    
    return time.Time{}, &ValidationError{Field: "date", Message: "Invalid date format. Use YYYY-MM-DD"}
}

func (v *Validator) ValidateTime(timeStr string) (string, error) {
    matched, _ := regexp.MatchString(`^([01]?[0-9]|2[0-3]):[0-5][0-9]$`, timeStr)
    if !matched {
        return "", &ValidationError{Field: "time", Message: "Invalid time format. Use HH:MM (24-hour format)"}
    }
    return timeStr, nil
}

func (v *Validator) ValidateDay(day string) error {
    days := []string{"senin", "selasa", "rabu", "kamis", "jumat", "sabtu", "minggu"}
    dayLower := strings.ToLower(day)
    
    for _, d := range days {
        if d == dayLower {
            return nil
        }
    }
    
    return &ValidationError{Field: "day", Message: "Invalid day. Must be one of: senin, selasa, rabu, kamis, jumat, sabtu, minggu"}
}

func (v *Validator) ValidateGrade(grade string) error {
    grades := []string{"C", "B", "A", "A+"}
    
    for _, g := range grades {
        if g == grade {
            return nil
        }
    }
    
    return &ValidationError{Field: "grade", Message: "Invalid grade. Must be one of: C, B, A, A+"}
}

func (v *Validator) ValidateStatus(status string) error {
    statuses := []string{"pending", "approved", "rejected"}
    
    for _, s := range statuses {
        if s == status {
            return nil
        }
    }
    
    return &ValidationError{Field: "status", Message: "Invalid status. Must be one of: pending, approved, rejected"}
}

func (v *Validator) ValidateActivityType(activityType string) error {
    types := []string{"sekolah", "perusahaan"}
    
    for _, t := range types {
        if t == activityType {
            return nil
        }
    }
    
    return &ValidationError{Field: "activity_type", Message: "Invalid activity type. Must be one of: sekolah, perusahaan"}
}

func (v *Validator) SanitizeString(input string) string {
    return strings.TrimSpace(input)
}

func (v *Validator) ValidateName(name string) error {
    name = strings.TrimSpace(name)
    if len(name) < 2 || len(name) > 100 {
        return &ValidationError{Field: "name", Message: "Name must be between 2 and 100 characters"}
    }
    
    // Check for special characters
    for _, char := range name {
        if !unicode.IsLetter(char) && !unicode.IsSpace(char) && char != '-' && char != '\'' {
            return &ValidationError{Field: "name", Message: "Name contains invalid characters"}
        }
    }
    
    return nil
}

func (v *Validator) ValidateWeekNumber(week int) error {
    if week < 1 || week > 52 {
        return &ValidationError{Field: "week_number", Message: "Week number must be between 1 and 52"}
    }
    return nil
}

type ValidationError struct {
    Field   string `json:"field"`
    Message string `json:"message"`
}

func (e *ValidationError) Error() string {
    return e.Message
}