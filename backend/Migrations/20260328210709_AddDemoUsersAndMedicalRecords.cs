using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace MedicareIntelligence.Migrations
{
    /// <inheritdoc />
    public partial class AddDemoUsersAndMedicalRecords : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "MedicalRecords",
                keyColumn: "RecordId",
                keyValue: 1,
                columns: new[] { "LabResults", "Treatment" },
                values: new object[] { "ECG: Normal sinus rhythm. BP: 150/90 mmHg. Lipid panel: LDL 140 mg/dL.", "Amlodipine 5mg once daily. Reduce sodium intake. Regular 30-min walks." });

            migrationBuilder.InsertData(
                table: "MedicalRecords",
                columns: new[] { "RecordId", "AppointmentId", "Diagnosis", "DoctorId", "LabResults", "PatientId", "RecordDate", "Treatment" },
                values: new object[,]
                {
                    { 2, 2, "Migraine with Aura", 2, "Neurological exam: normal reflexes. Visual fields: intact. MRI pending.", 2, new DateTime(2024, 6, 12, 0, 0, 0, 0, DateTimeKind.Utc), "Topiramate 50mg twice daily. Avoid bright lights and stress triggers. MRI brain scheduled." },
                    { 3, 3, "Medial Knee Osteoarthritis", 3, "X-ray right knee: Grade II osteoarthritis, medial compartment. CRP: 8 mg/L (elevated).", 3, new DateTime(2024, 6, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Ibuprofen 400mg thrice daily after meals. Physiotherapy twice a week. X-ray shows joint space narrowing." }
                });

            migrationBuilder.UpdateData(
                table: "Prescriptions",
                keyColumn: "PrescriptionId",
                keyValue: 1,
                column: "Instructions",
                value: "Take in the morning after breakfast.");

            migrationBuilder.InsertData(
                table: "Prescriptions",
                columns: new[] { "PrescriptionId", "AppointmentId", "CreatedAt", "Dosage", "Duration", "Frequency", "Instructions", "Medication" },
                values: new object[,]
                {
                    { 2, 2, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "1 capsule", "14 days", "Twice daily", "Take with plenty of water. Avoid alcohol.", "Topiramate 50mg" },
                    { 3, 3, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "1 tablet", "7 days", "Three times daily", "Take after meals. Rest affected joint.", "Ibuprofen 400mg" }
                });

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$nrdGok5hXUXDq6OyA/K9vunEUHDMqFgSJP2LArx4.Gecn2c7edUFq");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$/zb4sjAN4Lx.9i4449MOmuzpcFKt.FWQwT3XVxA1GKPhQIaXmr5w6");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 3,
                column: "PasswordHash",
                value: "$2a$11$ZcCfodrWJuS3bWvUTe9Wnu4T4iZaBQMieZy4W/1ujfsE0p6kdrqY2");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 4,
                column: "PasswordHash",
                value: "$2a$11$VKPk0edpuQj2MfjQmIQKBuqEMiGUxunIKArxRnGu9AqGZuORfLB7G");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 5,
                column: "PasswordHash",
                value: "$2a$11$p53z3nH1mIrQqLw9yu7tqeHjVqqlJ.SPjXslZNy860I3uGJBq/WF2");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 6,
                column: "PasswordHash",
                value: "$2a$11$fm6kh/FB0ub93AD7QezIz.LyL9p48LZUKDf5Bd5biQ9IAcPK3ty/C");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 7,
                column: "PasswordHash",
                value: "$2a$11$5WX9/zH1eXkUSvKQJZZkA.hXwNr6E8jX/bA75QKMSRdoyo.HeOkA2");

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "UserId", "CreatedAt", "Email", "Name", "PasswordHash", "Role" },
                values: new object[,]
                {
                    { 8, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "demo@healthapp.com", "Rahul Sharma", "$2a$11$vCaB6hVBMCmbSAeRs0cR6.zkgnh3g5d6N8izLayEoCX/dL/wQaDCm", "Patient" },
                    { 9, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "doctor@healthapp.com", "Dr. Kaveri Nair", "$2a$11$5cyu6/BMj5uD6ruS7TTeDexGq4zUlj8y/cx0r4tDG.IMhXQnpA2m2", "Doctor" },
                    { 10, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "admin@healthapp.com", "Sanjay Admin", "$2a$11$ZTUe83ApDk5TkoqZtawuHuzfAE49U.wHQFVDBhSWt1Bekks4kCaRa", "Admin" }
                });

            migrationBuilder.InsertData(
                table: "Doctors",
                columns: new[] { "DoctorId", "Bio", "ConsultantFee", "ExperienceYears", "IsAvailable", "Name", "Qualification", "Specialization", "UserId" },
                values: new object[] { 6, "Experienced in primary care and general medicine.", 700m, 9, true, "Dr. Kaveri Nair", "MBBS, MD", "General Medicine", 9 });

            migrationBuilder.InsertData(
                table: "Patients",
                columns: new[] { "PatientId", "BloodGroup", "ContactNo", "DateOfBirth", "MedicalHistory", "Name", "UserId" },
                values: new object[] { 4, "B+", "9876543210", new DateTime(1992, 4, 15, 0, 0, 0, 0, DateTimeKind.Utc), "No known allergies. Mild seasonal asthma.", "Rahul Sharma", 8 });

            migrationBuilder.InsertData(
                table: "MedicalRecords",
                columns: new[] { "RecordId", "AppointmentId", "Diagnosis", "DoctorId", "LabResults", "PatientId", "RecordDate", "Treatment" },
                values: new object[] { 4, null, "Gastroesophageal Reflux Disease (GERD)", 6, "Endoscopy: mild esophageal erythema. H. pylori: negative. Biopsy: no dysplasia.", 4, new DateTime(2025, 12, 20, 0, 0, 0, 0, DateTimeKind.Utc), "Pantoprazole 40mg before breakfast. Avoid spicy food, caffeine, late meals. Elevate head of bed." });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "MedicalRecords",
                keyColumn: "RecordId",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "MedicalRecords",
                keyColumn: "RecordId",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "MedicalRecords",
                keyColumn: "RecordId",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "Prescriptions",
                keyColumn: "PrescriptionId",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Prescriptions",
                keyColumn: "PrescriptionId",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 10);

            migrationBuilder.DeleteData(
                table: "Doctors",
                keyColumn: "DoctorId",
                keyValue: 6);

            migrationBuilder.DeleteData(
                table: "Patients",
                keyColumn: "PatientId",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 8);

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 9);

            migrationBuilder.UpdateData(
                table: "MedicalRecords",
                keyColumn: "RecordId",
                keyValue: 1,
                columns: new[] { "LabResults", "Treatment" },
                values: new object[] { "ECG: Normal sinus rhythm. BP: 150/90 mmHg", "Amlodipine 5mg, lifestyle modifications" });

            migrationBuilder.UpdateData(
                table: "Prescriptions",
                keyColumn: "PrescriptionId",
                keyValue: 1,
                column: "Instructions",
                value: "Take in the morning after breakfast");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$Q.hjBYP7FjVhWBuZs8cGHe9nW7skcyZ9P7oclMvDxs8KJUNVvKQXu");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$lKdo38iV3SwrMheEDdGnEeubzC/PecCiEjMbVa/xjqyi5RUSbXgoS");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 3,
                column: "PasswordHash",
                value: "$2a$11$DE/2rwegXqUZn/lr8cpI5.XCI6cPUDv/nuyr.ijLp9Brxr7lPHZGS");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 4,
                column: "PasswordHash",
                value: "$2a$11$aXataV4A5T75FoKPCGTH/eoFohlJ1hInGCZdOKzilIq0c./sO5NeW");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 5,
                column: "PasswordHash",
                value: "$2a$11$q0foB7/zWJgSllEtnfabC.aU1f9LsySPqKj4.3Q43EihqaXGUhoPW");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 6,
                column: "PasswordHash",
                value: "$2a$11$mqj.1AzIzD8oKhXRgcUx4Oqlbij.zwmU0z1lkrO0N99Wfn/wQHwKS");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 7,
                column: "PasswordHash",
                value: "$2a$11$Sgu3axPV9HYYEiKzoQ6wYejSPQ0AUaQleFLpyiw1yqsoYX4LkJ2Ea");
        }
    }
}
