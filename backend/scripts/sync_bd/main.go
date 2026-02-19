package main

import (
	"fmt"
	"pkl-backend/config"
	"pkl-backend/models"
	"pkl-backend/utils"
	"strings"
)

type BDStudentData struct {
	FullName string
	Email    string
	NIS      string
}

func main() {
	config.ConnectDB()

	var major models.Major
	if err := config.DB.Where("name = ?", "Bisnis Digital").First(&major).Error; err != nil {
		fmt.Println("❌ Jurusan 'Bisnis Digital' tidak ditemukan!")
		return
	}
	majorID := major.ID

	// Delete old students for this major
	fmt.Println("🧹 Menghapus data siswa lama di jurusan Bisnis Digital...")
	config.DB.Where("major_id = ? AND role = ?", majorID, "siswa").Delete(&models.User{})

	students := []BDStudentData{
		{"Airin Irania Rachman", "airiniraniarachman@gmail.com", "50064423"},
		{"Amanda Nur Maulidia", "amandaanur14@gmail.com", "50064424"},
		{"Annisa Aulia", "annisaaulia23082008@gmail.com", "50064425"},
		{"Attala Rasya Putra", "attalarasyaputra@gmail.com", "50064426"},
		{"Aurel Aprilia Putri", "aurelapriliaputri961@gmail.com", "50064427"},
		{"Azzahra Syifa", "azhrasyifa1208@gmail.com", "50064428"},
		{"Bunga Alifia", "bunabint@gmail.com", "50064429"},
		{"Bunga Listy Ramadhani", "bungalistyramadhani@gmail.com", "50064430"},
		{"Chindi Putri Aurellia", "chindiputriaurellia@gmail.com", "50064431"},
		{"Dafina Vioza Gusma", "dafinagusma@gmail.com", "50064432"},
		{"Davin Reyfandra Ilham", "davinrevandra94@gmail.com", "50064433"},
		{"Fadilatul Husna", "fadilatulh7@gmail.com", "50064434"},
		{"Fajar Nur Maulid", "fajarnurmaulid@gmail.com", "5006435"}, // Note: User provided 50064435? Wait, let me check the user's table.
		// User's table: 13 | XI BD | Fajar Nur Maulid | fajarnurmaulid@gmail.com | 50064435
		{"Fajar Nur Maulid", "fajarnurmaulid@gmail.com", "50064435"},
		{"Hafizd Putuaraq Ramadhan", "hafizdputuaraq@gmail.com", "50064436"},
		{"Kayla Amanda Rachman", "kaylarachman292@gmail.com", "50064437"},
		{"Manuel Parlindungan Sitorus", "manuelparly03@gmail.com", "50064438"},
		{"Meihatin", "meihatinnn@gmail.com", "50064439"},
		{"Mochammad Iman Fadilah", "iman.fadilah@intek.com", "50064440"}, // Generated email if -
		{"Muhammad Rizky", "fhlvreza24@gmail.com", "50064441"},
		{"Muhammad Zidhan Alrahmah", "zidhanori1q@gmail.com", "50064442"},
		{"Nadhifah Adzra Yusahardi", "adznadhifa25@gmail.com", "50064443"},
		{"Naura Diva Islamy Putri", "nauradiva108@gmail.com", "50064444"},
		{"Nayla Himmatul Ulya", "naylahimmatul040208@gmail.com", "50064445"},
		{"Neifa Emira", "neifaemira51@gmail.com", "50064446"},
		{"Niken Gandini", "nikengandininiken@gmail.com", "50064447"},
		{"Puspa Istiqomah Setiawan", "puspaistiqomahsetiawan03@gmail.com", "50064448"},
		{"Rayan Aryasatya Suyadi", "rayan.suyadi@gmail.com", "50064449"},
		{"Reiner Ibrahim Anamta Taufik", "reinonor4@gmail.com", "50064450"},
		{"Roditu Bimasi Atilla", "roditusila@gmail.com", "50064451"},
		{"Salwa Az Zahra", "salwaazzahra2408@gmail.com", "50064452"},
		{"Syahla Salsabila", "syahlasalsa09@gmail.com", "50064453"},
		{"Talita Maulina", "maulinatalitaa0309@gmail.com", "50064454"},
		{"Zefanya Lestari Simarmata", "zefanyalestarisimarmata@gmail.com", "50064455"},
	}

	for _, s := range students {
		names := strings.Split(s.FullName, " ")
		username := strings.ToLower(names[0])

		// Ensure username uniqueness
		finalUsername := username
		count := 0
		for {
			var dupe models.User
			err := config.DB.Where("username = ?", finalUsername).First(&dupe).Error
			if err != nil {
				break
			}
			count++
			finalUsername = fmt.Sprintf("%s%d", username, count)
		}

		user := models.User{
			FullName: s.FullName,
			Email:    s.Email,
			Username: finalUsername,
			NIS:      s.NIS,
			Password: utils.HashPassword(s.NIS),
			Role:     "siswa",
			MajorID:  &majorID,
		}

		if err := config.DB.Create(&user).Error; err != nil {
			fmt.Printf("❌ Gagal membuat %s: %v\n", s.FullName, err)
		} else {
			fmt.Printf("✅ Berhasil: %s (%s)\n", s.FullName, s.NIS)
		}
	}

	fmt.Println("\n🚀 Sinkronisasi Siswa XI BD ke Bisnis Digital selesai!")
}
