import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { IStorage } from "../storage";

export const addGamepassCommand = new SlashCommandBuilder()
  .setName("addgamepass")
  .setDescription("Thêm gamepass mới để bán (Chỉ Admin)")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption((option) =>
    option
      .setName("gamepass_id")
      .setDescription("Roblox Gamepass ID")
      .setRequired(true)
  )
  .addStringOption((option) =>
    option
      .setName("gamepass_name")
      .setDescription("Tên gamepass")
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

export async function handleAddGamepass(
  interaction: ChatInputCommandInteraction,
  storage: IStorage
) {
  await interaction.deferReply({ ephemeral: true });

  const gamepassId = interaction.options.getString("gamepass_id", true);
  const gamepassName = interaction.options.getString("gamepass_name", true);
  const purchaseRole = interaction.options.getRole("purchase_role", true);
  const modelFileUrl = interaction.options.getString("model_file_url");
  const maxWhitelistSlots = interaction.options.getInteger("max_whitelist_slots") || 2;

  // Create gamepass
  const gamepass = await storage.createGamepass({
    guildId: interaction.guildId!,
    gamepassId,
    gamepassName,
    purchaseRoleId: purchaseRole.id,
    modelFileUrl: modelFileUrl || undefined,
    maxWhitelistSlots,
  });

  const embed = new EmbedBuilder()
    .setColor(0x57f287)
    .setTitle("✅ Gamepass đã được thêm!")
    .addFields(
      { name: "Gamepass ID", value: gamepassId, inline: true },
      { name: "Gamepass Name", value: gamepassName, inline: true },
      { name: "Purchase Role", value: `<@&${purchaseRole.id}>`, inline: true },
      { name: "Max Whitelist Slots", value: maxWhitelistSlots.toString(), inline: true },
      {
        name: "Model File",
        value: modelFileUrl || "Chưa thiết lập",
        inline: false,
      }
    )
    .setFooter({ text: "Gamepass này giờ sẵn sàng để bán" })
    .setTimestamp();

  await interaction.editReply({
    embeds: [embed],
  });
}
