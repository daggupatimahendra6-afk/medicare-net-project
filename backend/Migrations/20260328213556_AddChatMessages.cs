using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace MedicareIntelligence.Migrations
{
    /// <inheritdoc />
    public partial class AddChatMessages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ChatMessages",
                columns: table => new
                {
                    MessageId = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<int>(type: "integer", nullable: false),
                    Role = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Message = table.Column<string>(type: "text", nullable: false),
                    SessionId = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    Timestamp = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChatMessages", x => x.MessageId);
                    table.ForeignKey(
                        name: "FK_ChatMessages_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "UserId",
                        onDelete: ReferentialAction.Cascade);
                });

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

            migrationBuilder.CreateIndex(
                name: "IX_ChatMessages_UserId",
                table: "ChatMessages",
                column: "UserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ChatMessages");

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

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 8,
                column: "PasswordHash",
                value: "$2a$11$vCaB6hVBMCmbSAeRs0cR6.zkgnh3g5d6N8izLayEoCX/dL/wQaDCm");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 9,
                column: "PasswordHash",
                value: "$2a$11$5cyu6/BMj5uD6ruS7TTeDexGq4zUlj8y/cx0r4tDG.IMhXQnpA2m2");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 10,
                column: "PasswordHash",
                value: "$2a$11$ZTUe83ApDk5TkoqZtawuHuzfAE49U.wHQFVDBhSWt1Bekks4kCaRa");
        }
    }
}
