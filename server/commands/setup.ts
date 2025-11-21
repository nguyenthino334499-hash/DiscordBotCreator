import { SlashCommandBuilder, ChatInputCommandInteraction, PermissionFlagsBits, EmbedBuilder } from "discord.js";
import { IStorage } from "../storage";

export const setupCommand = new SlashCommandBuilder()
  .setName("setup")
  .setDescription("Cấu hình bot (Chỉ Admin)")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption((option) =>
    option
      .setName("gamepass_id")
      .setDescription("Roblox Gamepass ID")
      .setRequired(true)
  )
  .addRoleOption((option) =>
    option
      .setName("purchase_role")
      .setDescription("Role sẽ được gán cho người mua")
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName("model_file_url")
      .setDescription("Link tải file model (optional)")
      .setRequired(false)
  )
  .addIntegerOption((option) =>
    option
      .setName("max_whitelist_slots")
      .setDescription("Số lượng whitelist slots tối đa (mặc định: 2)")
      .setRequired(false)
      .setMinValue(1)
      .setMaxValue(10)
  );

export async function handleSetup(
  interaction: ChatInputCommandInteraction,
  storage: IStorage
) {
  await interaction.deferReply({ ephemeral: true });

  const gamepassId = interaction.options.getString("gamepass_id", true);
  const purchaseRole = interaction.options.getRole("purchase_role", true);
  const modelFileUrl = interaction.options.getString("model_file_url");
  const maxWhitelistSlots = interaction.options.getInteger("max_whitelist_slots") || 2;

  // Create or update bot config
  await storage.createOrUpdateBotConfig({
    guildId: interaction.guildId!,
    gamepassId,
    purchaseRoleId: purchaseRole.id,
    modelFileUrl: modelFileUrl || undefined,
    maxWhitelistSlots,
  });

  const embed = new EmbedBuilder()
    .setColor(0x57f287)
    .setTitle("✅ Bot đã được cấu hình!")
    .addFields(
      { name: "Gamepass ID", value: gamepassId, inline: true },
      { name: "Purchase Role", value: `<@&${purchaseRole.id}>`, inline: true },
      { name: "Max Whitelist Slots", value: maxWhitelistSlots.toString(), inline: true },
      {
        name: "Model File",
        value: modelFileUrl || "Chưa thiết lập",
        inline: false,
      }
    )
    .setFooter({ text: "Người dùng giờ có thể sử dụng /verify để xác minh" })
    .setTimestamp();

  await interaction.editReply({
    embeds: [embed],
  });
}
