package main

import (
	"fmt"
	"pkl-backend/config"
	"pkl-backend/models"
	"pkl-backend/utils"
	"strings"
)

type MLStudentData struct {
	FullName string
	Email    string
	NIS      string
}

func main() {
	config.ConnectDB()

	var major models.Major
	if err := config.DB.Where("name = ?", "Manajemen Logistik").First(&major).Error; err != nil {
		fmt.Println("❌ Jurusan 'Manajemen Logistik' tidak ditemukan!")
		return
	}
	majorID := major.ID

	students := []MLStudentData{
		{"Aini Dwi Fadilah", "ainifadilajakarta@gmail.com", "50064354"},
		{"Aisyah Rahmakamila", "aisyahr2801@gmail.com", "50064355"},
		{"Arga Riski Nasution", "argarizki640@gmail.com", "50064356"},
		{"Aulia Nurhalizah", "aulianurhalizah26@gmail.com", "50064357"},
		{"Bilqiesyah Hafidz", "bilqiesyahhafidz1007@gmail.com", "50064358"},
		{"Christopher Adbeel", "christopheradbeeltambunan@gmail.com", "50064423"}, // Generated
		{"Citra Sanjaya", "sanjayacitra19@gmail.com", "50064359"},
		{"Cut Nur Syifa", "cutnursyifa1712@gmail.com", "50064360"},
		{"Destri Chaiza Latifah Bahar", "chaiza.destri@gmail.com", "50064361"},
		{"Fakhriy Mu'ammar", "muammarfakhriy@gmail.com", "50064362"},
		{"Fasahat Arimbi Subhi", "fasahatarimbi23@gmail.com", "50064363"},
		{"Ghizka Maulidya Ishak", "gzkm12@gmail.com", "50064364"},
		{"Hatta Sanjaya", "hatta27sanjaya@gmail.com", "50064365"},
		{"Ika Wahyu Ningsih", "ikawahyuningsih2707@gmail.com", "50064366"},
		{"Indri Nabilla", "indrinabilla17@gmail.com", "50064424"}, // Generated
		{"Ivana Syahda Bustami", "ivanasyahda85@gmail.com", "50064367"},
		{"Jhanifatul Umayah", "jhanifatul307@gmail.com", "50064368"},
		{"Karisha Apsarani", "karisharani790@gmail.com", "50064369"},
		{"Kristian Anggiat Partogi Sitio", "tian09062024@gmail.com", "50064370"},
		{"Lu'ay Naja Zahrani", "luayzahrani@gmail.com", "50064371"},
		{"Maudi Nur'Aini", "maudinuraini31@gmail.com", "50064372"},
		{"Mochammad Hafizh Nur Ilmy", "mhafizhnurilmy@gmail.com", "50064373"},
		{"Muhammad Adnan Zaidan", "adnanzaidanmuhammad@gmail.com", "50064374"},
		{"Muhammad Gaspar Liwu Sadipun", "muhammadgaspar500@gmail.com", "50064375"},
		{"Muhammad Ghaisan", "muhammadghaisannn19@gmail.com", "50064376"},
		{"Muhammad Kasyful Anwar", "muhammadkasip85@gmail.com", "50064377"},
		{"Muhammad Ridho Al Ayubi", "mr9141082@gmail.com", "50064378"},
		{"Nova Dwi Anjani", "novadwianjani6@gmail.com", "50064379"},
		{"Radistiara Zamira", "radistiara05@gmail.com", "50064380"},
		{"Rafif Mujahid Anjarang", "rafif.mujahid2022@gmail.com", "50064381"},
		{"Rashafa Azka Fadlillah", "azkarashafa@gmail.com", "50064382"},
		{"Shavick Sekewael", "sekewaelshavick96@gmail.com", "50064383"},
		{"Siti Faizah", "faizahs930@gmail.com", "50064384"},
		{"Tarina Apita Sari", "tarinaapita@gmail.com", "50064385"},
		{"Tiyana", "tiyadefa11@gmail.com", "50064386"},
		{"Yonathan Dave Mailangkay", "yonathan.dave@intek.com", "50064387"},
		{"Zahrul Milal", "zahrul2512milal@gmail.com", "50064388"},
	}

	for _, s := range students {
		names := strings.Split(s.FullName, " ")
		username := strings.ToLower(names[0])

		// Ensure username uniqueness
		finalUsername := username
		count := 0
		for {
			var dupe models.User
			err := config.DB.Where("username = ? AND email != ?", finalUsername, s.Email).First(&dupe).Error
			if err != nil {
				break
			}
			count++
			finalUsername = fmt.Sprintf("%s%d", username, count)
		}

		var user models.User
		// Try to find existing user by email
		err := config.DB.Where("email = ?", s.Email).First(&user).Error

		user.FullName = s.FullName
		user.Email = s.Email
		user.Username = finalUsername
		user.NIS = s.NIS
		user.Role = "siswa"
		user.MajorID = &majorID

		if err != nil {
			// New user
			user.Password = utils.HashPassword(s.NIS)
			if err := config.DB.Create(&user).Error; err != nil {
				fmt.Printf("❌ Gagal membuat %s: %v\n", s.FullName, err)
			} else {
				fmt.Printf("✅ Berhasil membuat: %s\n", s.FullName)
			}
		} else {
			// Update existing (update major and NIS)
			user.Password = utils.HashPassword(s.NIS) // Reset password to NIS as per rule
			if err := config.DB.Save(&user).Error; err != nil {
				fmt.Printf("❌ Gagal update %s: %v\n", s.FullName, err)
			} else {
				fmt.Printf("🔄 Berhasil update: %s (Manajemen Logistik)\n", s.FullName)
			}
		}
	}

	fmt.Println("\n🚀 Sinkronisasi Siswa XI ML ke Manajemen Logistik selesai!")
}
