using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SpamPigeon.Database.Migrations
{
    /// <inheritdoc />
    public partial class RemoveEditedAtFromPrivateChatMessageFile : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "EditedAt",
                table: "PrivateChatMessageFiles");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "EditedAt",
                table: "PrivateChatMessageFiles",
                type: "timestamp with time zone",
                nullable: true);
        }
    }
}
