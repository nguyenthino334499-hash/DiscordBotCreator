import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { IStorage } from "../storage";

export const statsCommand = new SlashCommandBuilder()
  .setName("stats")
  .setDescription("Xem thống kê bot (Chỉ Admin)")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function handleStats(
  interaction: ChatInputCommandInteraction,
  storage: IStorage
) {
  await interaction.deferReply({ ephemeral: true });

  const config = await storage.getBotConfig(interaction.guildId!);
  
  if (!config) {
    await interaction.editReply({
      content: "❌ Bot chưa được cấu hình! Sử dụng `/setup` để cấu hình.",
    });
    return;
  }

  const guildId = interaction.guildId!;
  const purchases = await storage.getAllPurchases(guildId);
  const totalPurchases = purchases.length;
  
  // Count whitelists across all purchases in this guild
  let totalWhitelists = 0;
  for (const purchase of purchases) {
    const count = await storage.getWhitelistCount(purchase.id);
    totalWhitelists += count;
  }

  const modelsSent = purchases.filter((p) => p.modelSent).length;
  const rolesSent = purchases.filter((p) => p.roleSent).length;

  // Recent purchases (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentPurchases = purchases.filter(
    (p) => p.purchasedAt >= sevenDaysAgo
  ).length;

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("📊 Thống kê Bot")
    .addFields(
      { name: "💰 Tổng số mua hàng", value: totalPurchases.toString(), inline: true },
      { name: "📦 Models đã gửi", value: modelsSent.toString(), inline: true },
      { name: "🏷️ Roles đã gán", value: rolesSent.toString(), inline: true },
      { name: "👥 Tổng whitelist", value: totalWhitelists.toString(), inline: true },
      { name: "📈 Mua trong 7 ngày", value: recentPurchases.toString(), inline: true },
      { name: "⚙️ Gamepass ID", value: config.gamepassId, inline: true }
    )
    .setFooter({ text: `Max whitelist slots: ${config.maxWhitelistSlots}` })
    .setTimestamp();

  await interaction.editReply({
    embeds: [embed],
  });
}
