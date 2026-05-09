using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MedicareIntelligence.Migrations
{
    /// <inheritdoc />
    public partial class UpdateAdminNameSrushti : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$smAXHIcFQZTA19KMlCaxH.QI73uvGj8YVmDObktv1pZ9qG4xKahWi");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$/t9gaebCk0q/SKZ762rz4ur1uGbOJvJ5xFYJff4oToEjONbaxVwT.");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 3,
                column: "PasswordHash",
                value: "$2a$11$uO336/00mmvTG3iZhDGVw.ZWFVwYQpmBT4IqPyL3gZWOQwMfzTr.q");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 4,
                column: "PasswordHash",
                value: "$2a$11$n9ps2GLTmYtzFVOqUaHX.OsstzFP6GubBn2NRvuQaIXln6Ufap4b6");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 5,
                column: "PasswordHash",
                value: "$2a$11$nVMtsQr8UxNQzqq8G8GIMOn60Jt2p9zaOS5DTbTm59oTHn19R8m.W");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 6,
                column: "PasswordHash",
                value: "$2a$11$sGDtsBkQ8qBR1/afqRqZWedU5/3J07CGi5PirhXf9WZ3AioFE0V6S");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 7,
                column: "PasswordHash",
                value: "$2a$11$rLDkzNRHuMMnIi5CZ/x8.uyqHowJjKl4.iLt9W/sxoQb0xj4E3sDO");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 8,
                column: "PasswordHash",
                value: "$2a$11$PNxLzq2MIIxg/Ni5jwbH2OntFpfUmFX3P.3jOp.0WBqAubuGFK6ly");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 9,
                column: "PasswordHash",
                value: "$2a$11$Cl0YlLblJoEROKmJyzyFhOV8mWYMLzt.ZDnoxa5grIpCe19xHGGmq");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserId",
                keyValue: 10,
                column: "PasswordHash",
                value: "$2a$11$Q7lfmuj6/hF31lUypEV5He13c1Jfb54PXB.1DG3KNAWHhX7Eh0.tq");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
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
                column: "PasswordHash",
                value: "$2a$11$yx29PqsjiRt008RdHCX8reM4Ufg2DyL9JsJVzD/cdZujUclXTNfkm");
        }
    }
}
