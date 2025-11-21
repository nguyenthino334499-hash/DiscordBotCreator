import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { IStorage } from "../storage";

export const statsCommand = new SlashCommandBuilder()
  .setName("stats")
  .setDescription("Xem thống kê bot (Chỉ Admin)")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption((option) =>
    option
      .setName("gamepass_name")
      .setDescription("Tên gamepass (để trống để xem tất cả)")
      .setRequired(false)
  );

export async function handleStats(
  interaction: ChatInputCommandInteraction,
  storage: IStorage
) {
  await interaction.deferReply({ ephemeral: true });

  const guildId = interaction.guildId!;
  const gamepassFilter = interaction.options.getString("gamepass_name");
  const gamepasses = await storage.getGamepassesByGuild(guildId);

  if (gamepasses.length === 0) {
    await interaction.editReply({
      content: "❌ Chưa có gamepass nào! Sử dụng `/addgamepass` để thêm gamepass.",
    });
    return;
  }

  const guildPurchases = await storage.getAllPurchases(guildId);

  // Filter by gamepass name if specified
  let filteredGamepasses = gamepasses;
  if (gamepassFilter) {
    filteredGamepasses = gamepasses.filter((gp) =>
      gp.gamepassName.toLowerCase().includes(gamepassFilter.toLowerCase())
    );
  }

  // Build stats for each gamepass
  const fields: Array<{ name: string; value: string; inline: boolean }> = [];

  for (const gamepass of filteredGamepasses) {
    const purchases = guildPurchases.filter((p) => p.gamepassId === gamepass.gamepassId);
    const totalPurchases = purchases.length;
    const modelsSent = purchases.filter((p) => p.modelSent).length;
    const rolesSent = purchases.filter((p) => p.roleSent).length;

    let totalWhitelists = 0;
    for (const purchase of purchases) {
      const count = await storage.getWhitelistCount(purchase.id);
      totalWhitelists += count;
    }

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentPurchases = purchases.filter((p) => p.purchasedAt >= sevenDaysAgo).length;

    fields.push(
      { name: `📌 ${gamepass.gamepassName}`, value: `ID: ${gamepass.gamepassId}`, inline: false },
      { name: "💰 Tổng mua hàng", value: totalPurchases.toString(), inline: true },
      { name: "📦 Models gửi", value: modelsSent.toString(), inline: true },
      { name: "🏷️ Roles gán", value: rolesSent.toString(), inline: true },
      { name: "👥 Whitelist", value: totalWhitelists.toString(), inline: true },
      { name: "📈 7 ngày", value: recentPurchases.toString(), inline: true },
      { name: "📊 Max slots", value: gamepass.maxWhitelistSlots.toString(), inline: true }
    );
  }

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("📊 Thống kê Bot - Multi-Gamepass")
    .addFields(...fields)
    .setFooter({ text: `Tổng ${filteredGamepasses.length} gamepass` })
    .setTimestamp();

  await interaction.editReply({
    embeds: [embed],
  });
}
