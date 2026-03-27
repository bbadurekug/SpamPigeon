using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace SpamPigeon.Database.Migrations
{
    /// <inheritdoc />
    public partial class AddNestTextChannelMessageFile : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "ImageData",
                table: "Users",
                newName: "LogoPath");

            migrationBuilder.RenameColumn(
                name: "ImageData",
                table: "Nests",
                newName: "LogoPath");

            migrationBuilder.CreateTable(
                name: "NestTextChannelMessageFiles",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    MessageId = table.Column<long>(type: "bigint", nullable: false),
                    FilePath = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_NestTextChannelMessageFiles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_NestTextChannelMessageFiles_NestTextChannelMessages_Message~",
                        column: x => x.MessageId,
                        principalTable: "NestTextChannelMessages",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_NestTextChannelMessageFiles_MessageId",
                table: "NestTextChannelMessageFiles",
                column: "MessageId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "NestTextChannelMessageFiles");

            migrationBuilder.RenameColumn(
                name: "LogoPath",
                table: "Users",
                newName: "ImageData");

            migrationBuilder.RenameColumn(
                name: "LogoPath",
                table: "Nests",
                newName: "ImageData");
        }
    }
}
