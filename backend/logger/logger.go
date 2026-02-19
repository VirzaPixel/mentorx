package logger

import (
    "fmt"
    "os"
    "strings"
    "time"

    "github.com/gin-gonic/gin"
    "github.com/sirupsen/logrus"
    "gopkg.in/natefinch/lumberjack.v2"
)

// Log adalah instance global logger
var Log *logrus.Logger

func init() {
    Log = logrus.New()
    
    // Set format log
    Log.SetFormatter(&logrus.TextFormatter{
        DisableTimestamp: true,
        DisableColors:    true,
    })
    
    // HANYA output ke file
    setupLogWriter()
    
    // Set level log
    Log.SetLevel(logrus.InfoLevel)
}

// setupLogWriter mengatur output log HANYA ke file
func setupLogWriter() {
    os.MkdirAll("logs", 0755)
    
    fileWriter := &lumberjack.Logger{
        Filename:   "logs/pkl-backend.log",
        MaxSize:    10,
        MaxBackups: 5,
        MaxAge:     30,
        Compress:   true,
    }
    
    Log.SetOutput(fileWriter)
}

// GinLoggerMiddleware untuk logging request HTTP PERSIS seperti contoh (tanpa warna)
func GinLoggerMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        start := time.Now()
        
        // Process request
        c.Next()
        
        latency := time.Since(start)
        method := c.Request.Method
        path := c.Request.URL.Path
        status := c.Writer.Status()
        clientIP := c.ClientIP()
        
        // Skip logging for certain paths
        if path == "/favicon.ico" {
            return
        }
        
        // Format timestamp PERSIS: 2026/01/31 - 15:44:01
        timestamp := time.Now().Format("2006/01/02 - 15:04:05")
        
        // Format latency PERSIS seperti contoh
        latencyStr := formatLatencyExactly(latency)
        
        // Print log PERSIS SAMA dengan contoh Anda:
        // [GIN] 2026/01/31 - 15:44:01 | 204 |       515.3µs |  192.168.100.82 | OPTIONS  "/auth/login"
        fmt.Printf("[GIN] %s | %d | %s |  %s | %-7s \"%s\"\n",
            timestamp,
            status,
            latencyStr,
            clientIP,
            method,
            path,
        )
        
        // Log ke file juga
        Log.WithFields(logrus.Fields{
            "timestamp": timestamp,
            "status":    status,
            "latency":   latency.String(),
            "client_ip": clientIP,
            "method":    method,
            "path":      path,
        }).Info("HTTP Request")
    }
}

// formatLatencyExactly menghasilkan format PERSIS seperti contoh
func formatLatencyExactly(d time.Duration) string {
    if d == 0 {
        return "            0s"  // 12 spasi sebelum "0s"
    }
    
    nanos := d.Nanoseconds()
    
    if nanos < 1000 { // < 1µs (sangat kecil, hampir tidak mungkin)
        return fmt.Sprintf("%12dns", nanos)
    }
    
    // Konversi ke mikrodetik
    micros := float64(d.Microseconds())
    
    if micros < 1000 {
        // Format: 515.3µs (1 desimal, rata kanan)
        return fmt.Sprintf("%12.1fµs", micros)
    } else if micros < 1000000 {
        // Format: 5.8911ms (4 desimal)
        ms := micros / 1000.0
        return fmt.Sprintf("%12.4fms", ms)
    } else {
        // Format untuk detik
        s := micros / 1000000.0
        return fmt.Sprintf("%12.6fs", s)
    }
}

// Helper functions untuk log aplikasi (SIMPLE tanpa warna)
func Info(msg string) {
    fmt.Printf("[INFO] %s\n", msg)
    Log.Info(msg)
}

func Success(msg string) {
    fmt.Printf("[SUCCESS] %s\n", msg)
    Log.Info(msg)
}

func Warn(msg string) {
    fmt.Printf("[WARN] %s\n", msg)
    Log.Warn(msg)
}

func Error(msg string, err ...interface{}) {
    if len(err) > 0 {
        fmt.Printf("[ERROR] %s: %v\n", msg, err[0])
        Log.WithError(err[0].(error)).Error(msg)
    } else {
        fmt.Printf("[ERROR] %s\n", msg)
        Log.Error(msg)
    }
}

func Fatal(msg string, err ...interface{}) {
    if len(err) > 0 {
        fmt.Printf("[FATAL] %s: %v\n", msg, err[0])
        Log.WithError(err[0].(error)).Fatal(msg)
    } else {
        fmt.Printf("[FATAL] %s\n", msg)
        Log.Fatal(msg)
    }
}

func ServerInfo(host, port string) {
    fmt.Println("\n" + strings.Repeat("=", 50))
    fmt.Printf("PKL Backend Server\n")
    fmt.Println(strings.Repeat("=", 50))
    fmt.Printf("Host: %s\n", host)
    fmt.Printf("Port: %s\n", port)
    fmt.Printf("URL:  http://%s:%s\n", host, port)
    fmt.Println(strings.Repeat("=", 50))
    fmt.Println("Server is running...")
    fmt.Println("Press Ctrl+C to stop")
    fmt.Println(strings.Repeat("=", 50) + "\n")
}

// Setup log directory
func SetupLogDirectory() error {
    return os.MkdirAll("logs", 0755)
}

// GetLogFilePath mendapatkan path file log
func GetLogFilePath() string {
    return "logs/pkl-backend.log"
}

// Debug log
func Debug(msg string, fields ...interface{}) {
    // Tidak tampil di console
    Log.Debug(msg)
}