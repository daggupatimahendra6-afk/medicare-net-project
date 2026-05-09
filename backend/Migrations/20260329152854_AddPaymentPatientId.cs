using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MedicareIntelligence.Migrations
{
    /// <inheritdoc />
    public partial class AddPaymentPatientId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "PatientId",
                table: "Payments",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.UpdateData(
                table: "Payments",
                keyColumn: "PaymentId",
                keyValue: 1,
                column: "PatientId",
                value: 1);

            migrationBuilder.UpdateData(
                table: "Payments",
                keyColumn: "PaymentId",
                keyValue: 2,
                column: "PatientId",
                value: 2);

            migrationBuilder.InsertData(
                table: "Payments",
                columns: new[] { "PaymentId", "Amount", "AppointmentId", "Method", "PatientId", "PaymentDate", "Status", "TransactionId" },
                values: new object[] { 3, 1000m, 3, "Cash", 3, new DateTime(2024, 6, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Completed", "TXN20240615003" });

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$16Palf84tJGXMDa2ll.nMO9j3slVRgYigSYi.XsMHUqbaq9.QyEDy");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$aA0ZOG6F.uk/K6wt8AIowO0ohIM3ARaAfQ1lga17i61rCNIGVoiuO");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 3,
                column: "PasswordHash",
                value: "$2a$11$zvT3hOI3ImwhTwXc0SAPUeGgvZcDWpUUraCXWJh2a/DfrPCp5Syc.");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 4,
                column: "PasswordHash",
                value: "$2a$11$N3d0n0WIMHbOAVVVYcjv9.6MHfUAn/Q2tn6l2uXMrLRG/vl9FYhgq");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 5,
                column: "PasswordHash",
                value: "$2a$11$Jlfpt1oSUIFtpiOE/vpVaOsRn8R60sf1HrkT8KdJzJQuwZjfWptEW");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 6,
                column: "PasswordHash",
                value: "$2a$11$g6drR.LQx.NdoqRBMx7tZe15oiUYvVK/Dff3U9HIyclZjUa2JwZQ.");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 7,
                column: "PasswordHash",
                value: "$2a$11$tUk2nMlSXGAMtRVPs1oTYu2OMX1qbzr5lqBrLQ9eFhS8Dc6xR2QIy");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 8,
                column: "PasswordHash",
                value: "$2a$11$T9V.HwrRc5wbpVa6I61BYOEyCVDCeTjB9UxPB8n3/e0hhFKcwJFSi");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 9,
                column: "PasswordHash",
                value: "$2a$11$Echd/ukUmly00hY6li03GO/3jvbzDx52.zQztQWqV/SZSt/mh/Dse");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 10,
                column: "PasswordHash",
                value: "$2a$11$fpBXuaS86lZN5dC98uSBPu0sBctgboruf.Q3o8Dw1GAGKcAq1hbx6");

            migrationBuilder.CreateIndex(
                name: "IX_Payments_PatientId",
                table: "Payments",
                column: "PatientId");

            migrationBuilder.AddForeignKey(
                name: "FK_Payments_Patients_PatientId",
                table: "Payments",
                column: "PatientId",
                principalTable: "Patients",
                principalColumn: "PatientId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Payments_Patients_PatientId",
                table: "Payments");

            migrationBuilder.DropIndex(
                name: "IX_Payments_PatientId",
                table: "Payments");

            migrationBuilder.DeleteData(
                table: "Payments",
                keyColumn: "PaymentId",
                keyValue: 3);

            migrationBuilder.DropColumn(
                name: "PatientId",
                table: "Payments");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$P7cbldve72EiWFgZZVrCCu5d8iqqr8Wi6w0Kt6z4L24GmCyHk9.62");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$YwzcCgxCJ6Vyf5uQ6UfXr.VRRTf9LSYi1JtMVCryBDMfFNRc/408q");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 3,
                column: "PasswordHash",
                value: "$2a$11$H4uXOpoZqoIr.2tPyVj/LumTDPAo1mQIPTb.laKkqrjlku4hoEiAa");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 4,
                column: "PasswordHash",
                value: "$2a$11$msBBcrt4urdckvJ/fozh..HQBcX0Bva6ZLidgojs03ENcVBNfy3ju");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 5,
                column: "PasswordHash",
                value: "$2a$11$PBc6.ltEZElXFaoFQoY.7OJ2VL7sBzQhwCF7uoNyNbh5lMfWcakqO");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 6,
                column: "PasswordHash",
                value: "$2a$11$95pGrdnbrqc4SodfNr7q0eKSC.Gnq2/TgUOld9LtmjSv2JQJJYajy");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 7,
                column: "PasswordHash",
                value: "$2a$11$Aq0.qUOCadwXwhhvwsCKb.xaDJSZtTM2yU2ajYehbRlZHkKmumryq");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 8,
                column: "PasswordHash",
                value: "$2a$11$tT4RXeQPHfVVbMJB5Ofe9OhjkFB1raVj/lD9uOFtc0LCUZUCBgySS");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 9,
                column: "PasswordHash",
                value: "$2a$11$b.PYFY/OnPGtBvPqCNFb3e5Y0FsTC9r4vO0vunIbtcYjkXjWDByIy");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 10,
                column: "PasswordHash",
                value: "$2a$11$t0AbuZXEZYEBJL6zp.z78uBcEQs15M/tFIY4rdfSHSuXzC2pYUYba");
        }
    }
}
