using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace SpamPigeon.Database.Migrations
{
    /// <inheritdoc />
    public partial class AddNestAndRelatedEntities : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Nests",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: true),
                    OwnerId = table.Column<long>(type: "bigint", nullable: false),
                    ImageData = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    JoinCode = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Nests", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Nests_Users_OwnerId",
                        column: x => x.OwnerId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "NestTextChannels",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    NestId = table.Column<long>(type: "bigint", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_NestTextChannels", x => x.Id);
                    table.ForeignKey(
                        name: "FK_NestTextChannels_Nests_NestId",
                        column: x => x.NestId,
                        principalTable: "Nests",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "NestUsers",
                columns: table => new
                {
                    NestId = table.Column<long>(type: "bigint", nullable: false),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    JoinedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_NestUsers", x => new { x.NestId, x.UserId });
                    table.ForeignKey(
                        name: "FK_NestUsers_Nests_NestId",
                        column: x => x.NestId,
                        principalTable: "Nests",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_NestUsers_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "NestTextChannelMessages",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ChannelId = table.Column<long>(type: "bigint", nullable: false),
                    AuthorId = table.Column<long>(type: "bigint", nullable: false),
                    Content = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    EditedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    ReplyToMessageId = table.Column<long>(type: "bigint", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_NestTextChannelMessages", x => x.Id);
                    table.ForeignKey(
                        name: "FK_NestTextChannelMessages_NestTextChannelMessages_ReplyToMess~",
                        column: x => x.ReplyToMessageId,
                        principalTable: "NestTextChannelMessages",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_NestTextChannelMessages_NestTextChannels_ChannelId",
                        column: x => x.ChannelId,
                        principalTable: "NestTextChannels",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_NestTextChannelMessages_Users_AuthorId",
                        column: x => x.AuthorId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Nests_OwnerId",
                table: "Nests",
                column: "OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_NestTextChannelMessages_AuthorId",
                table: "NestTextChannelMessages",
                column: "AuthorId");

            migrationBuilder.CreateIndex(
                name: "IX_NestTextChannelMessages_ChannelId",
                table: "NestTextChannelMessages",
                column: "ChannelId");

            migrationBuilder.CreateIndex(
                name: "IX_NestTextChannelMessages_ReplyToMessageId",
                table: "NestTextChannelMessages",
                column: "ReplyToMessageId");

            migrationBuilder.CreateIndex(
                name: "IX_NestTextChannels_NestId",
                table: "NestTextChannels",
                column: "NestId");

            migrationBuilder.CreateIndex(
                name: "IX_NestUsers_UserId",
                table: "NestUsers",
                column: "UserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "NestTextChannelMessages");

            migrationBuilder.DropTable(
                name: "NestUsers");

            migrationBuilder.DropTable(
                name: "NestTextChannels");

            migrationBuilder.DropTable(
                name: "Nests");
        }
    }
}
