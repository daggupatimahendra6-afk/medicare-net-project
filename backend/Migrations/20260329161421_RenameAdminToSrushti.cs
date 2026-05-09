using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MedicareIntelligence.Migrations
{
    /// <inheritdoc />
    public partial class RenameAdminToSrushti : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$xm/ppgdrpMqDmhKaZgdOluIJNTv442LDxuWgzdM9e6rFLJYAAyGa6");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$uwUKLCATOijg8dwMZgUAU.lYW/yq1wygL08sP3Z8PXd5TDy/SCB3.");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 3,
                column: "PasswordHash",
                value: "$2a$11$cVdi2shZraKQhIcQbThyEe7ux7QLO4A8J6i0WemAyjennaCJf4Csq");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 4,
                column: "PasswordHash",
                value: "$2a$11$Afj49xsWzJmpeldWPQ8Y1uC2mZ8PxirmPEbCO8qAuI1yzWWyAQVqu");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 5,
                column: "PasswordHash",
                value: "$2a$11$YlrAgvU8x6hRGNnrP8RFKOBZj46VLKvgsHrUp5d7zYCg2b225ePyq");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 6,
                column: "PasswordHash",
                value: "$2a$11$9A5U609SQhmjO3zCfhLuMeOgW2ZMPN64vphXJAk0iM87f0eoykYPK");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 7,
                column: "PasswordHash",
                value: "$2a$11$VLmssnygLTf1ou86HpwJUeKrvMvvnCvxovBd1ZOnDaL1YYUKo5GtW");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 8,
                column: "PasswordHash",
                value: "$2a$11$0K7eGACmHaHJXSfDbwMKs.frt3c2O/kYFmcwBNhgAAsgCbkze75fO");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 9,
                column: "PasswordHash",
                value: "$2a$11$uT6P3kGVr1ajq9m/8ymkK.chiNfUzYj90eUxPMsJe2pmPrghPZbiO");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 10,
                columns: new[] { "Name", "PasswordHash" },
                values: new object[] { "Srushti", "$2a$11$yx29PqsjiRt008RdHCX8reM4Ufg2DyL9JsJVzD/cdZujUclXTNfkm" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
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
                columns: new[] { "Name", "PasswordHash" },
                values: new object[] { "Sanjay Admin", "$2a$11$fpBXuaS86lZN5dC98uSBPu0sBctgboruf.Q3o8Dw1GAGKcAq1hbx6" });
        }
    }
}
