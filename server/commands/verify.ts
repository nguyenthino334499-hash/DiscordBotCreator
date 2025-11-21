import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { IStorage } from "../storage";
import { verifyGamepassPurchase } from "../utils/roblox";

export const verifyCommand = new SlashCommandBuilder()
  .setName("verify")
  .setDescription("Xác minh bạn đã mua gamepass trên Roblox")
  .addStringOption((option) =>
    option
      .setName("roblox_username")
      .setDescription("Username Roblox của bạn")
      .setRequired(true)
  );

export async function handleVerify(
  interaction: ChatInputCommandInteraction,
  storage: IStorage
) {
  await interaction.deferReply({ ephemeral: true });

  const robloxUsername = interaction.options.getString("roblox_username", true);
  const discordId = interaction.user.id;
  const discordUsername = interaction.user.username;

  // Get bot config for this guild
  const config = await storage.getBotConfig(interaction.guildId!);
  
  if (!config) {
    await interaction.editReply({
      content: "❌ Bot chưa được cấu hình! Vui lòng liên hệ admin để setup bot.",
    });
    return;
  }

  // Check if user already verified in this guild
  const existingPurchase = await storage.getPurchaseByDiscordId(interaction.guildId!, discordId);
  
  if (existingPurchase) {
    await interaction.editReply({
      content: "✅ Bạn đã được verify trong server này rồi! Sử dụng `/whitelist` để quản lý danh sách whitelist của bạn.",
    });
    return;
  }

  // Verify gamepass purchase
  const result = await verifyGamepassPurchase(robloxUsername, config.gamepassId);

  if (!result.success) {
    await interaction.editReply({
      content: result.message,
    });
    return;
  }

  // Create purchase record
  const purchase = await storage.createPurchase({
    guildId: interaction.guildId!,
    discordId,
    discordUsername,
    robloxUsername,
    robloxUserId: result.userId!.toString(),
    gamepassId: config.gamepassId,
  });

  // Try to assign role
  try {
    const member = await interaction.guild!.members.fetch(discordId);
    await member.roles.add(config.purchaseRoleId);
    await storage.updatePurchase(purchase.id, { roleSent: true });
  } catch (error) {
    console.error("Error assigning role:", error);
  }

  // Try to send model file via DM
  let modelSent = false;
  if (config.modelFileUrl) {
    try {
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle("🎉 Xác minh thành công!")
        .setDescription(
          `Cảm ơn bạn đã mua gamepass! Đây là file model của bạn.\n\n` +
          `**Roblox:** ${robloxUsername}\n` +
          `**Whitelist slots:** Bạn có thể whitelist ${config.maxWhitelistSlots} người khác bằng lệnh \`/whitelist add\``
        )
        .setTimestamp();

      await interaction.user.send({
        embeds: [embed],
        content: config.modelFileUrl,
      });

      modelSent = true;
      await storage.updatePurchase(purchase.id, { modelSent: true });
    } catch (error) {
      console.error("Error sending DM:", error);
    }
  }

  // Success response
  const successEmbed = new EmbedBuilder()
    .setColor(0x57f287)
    .setTitle("✅ Xác minh thành công!")
    .setDescription(
      `**Roblox:** ${robloxUsername}\n` +
      `**Role:** Đã gán\n` +
      `**Model file:** ${modelSent ? "Đã gửi qua DM" : "Chưa cấu hình"}\n` +
      `**Whitelist:** Bạn có thể thêm ${config.maxWhitelistSlots} người dùng khác`
    )
    .setFooter({ text: "Sử dụng /whitelist để quản lý whitelist" })
    .setTimestamp();

  await interaction.editReply({
    embeds: [successEmbed],
  });
}
