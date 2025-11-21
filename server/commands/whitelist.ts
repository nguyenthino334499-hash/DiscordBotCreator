import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  EmbedBuilder,
  User as DiscordUser,
} from "discord.js";
import { IStorage } from "../storage";

export const whitelistCommand = new SlashCommandBuilder()
  .setName("whitelist")
  .setDescription("Quản lý danh sách whitelist của bạn")
  .addSubcommand((subcommand) =>
    subcommand
      .setName("add")
      .setDescription("Thêm người dùng vào whitelist")
      .addUserOption((option) =>
        option
          .setName("user")
          .setDescription("Người dùng Discord muốn whitelist")
          .setRequired(true)
      )
  )
  .addSubcommand((subcommand) =>
    subcommand
      .setName("remove")
      .setDescription("Xóa người dùng khỏi whitelist")
      .addUserOption((option) =>
        option
          .setName("user")
          .setDescription("Người dùng muốn xóa")
          .setRequired(true)
      )
  )
  .addSubcommand((subcommand) =>
    subcommand.setName("list").setDescription("Xem danh sách whitelist của bạn")
  );

export async function handleWhitelist(
  interaction: ChatInputCommandInteraction,
  storage: IStorage
) {
  await interaction.deferReply({ ephemeral: true });

  const subcommand = interaction.options.getSubcommand();
  const discordId = interaction.user.id;
  const guildId = interaction.guildId!;

  // Check if user has purchased in this guild
  const purchase = await storage.getPurchaseByDiscordId(guildId, discordId);
  
  if (!purchase) {
    await interaction.editReply({
      content: "❌ Bạn chưa mua gamepass trong server này! Sử dụng `/verify` để xác minh trước.",
    });
    return;
  }

  // Get bot config
  const config = await storage.getBotConfig(interaction.guildId!);
  
  if (!config) {
    await interaction.editReply({
      content: "❌ Bot chưa được cấu hình!",
    });
    return;
  }

  switch (subcommand) {
    case "add":
      await handleWhitelistAdd(interaction, storage, purchase.id, config.maxWhitelistSlots);
      break;
    case "remove":
      await handleWhitelistRemove(interaction, storage, purchase.id);
      break;
    case "list":
      await handleWhitelistList(interaction, storage, purchase.id, config.maxWhitelistSlots);
      break;
  }
}

async function handleWhitelistAdd(
  interaction: ChatInputCommandInteraction,
  storage: IStorage,
  purchaseId: string,
  maxSlots: number
) {
  const targetUser = interaction.options.getUser("user", true);

  // Check if trying to whitelist themselves
  if (targetUser.id === interaction.user.id) {
    await interaction.editReply({
      content: "❌ Bạn không thể whitelist chính mình!",
    });
    return;
  }

  // Check current whitelist count
  const currentCount = await storage.getWhitelistCount(purchaseId);
  
  if (currentCount >= maxSlots) {
    await interaction.editReply({
      content: `❌ Bạn đã sử dụng hết ${maxSlots} slots whitelist!`,
    });
    return;
  }

  // Check if user is already whitelisted by this purchase
  const existingWhitelists = await storage.getWhitelistsByPurchaseId(purchaseId);
  const alreadyWhitelisted = existingWhitelists.some(
    (w) => w.whitelistedDiscordId === targetUser.id
  );

  if (alreadyWhitelisted) {
    await interaction.editReply({
      content: `❌ ${targetUser.username} đã được whitelist rồi!`,
    });
    return;
  }

  // Add to whitelist
  await storage.addWhitelist({
    guildId: interaction.guildId!,
    purchaseId,
    whitelistedDiscordId: targetUser.id,
    whitelistedDiscordUsername: targetUser.username,
  });

  // Try to send DM to whitelisted user
  try {
    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setTitle("🎉 Bạn đã được whitelist!")
      .setDescription(
        `${interaction.user.username} đã thêm bạn vào whitelist của họ!`
      )
      .setTimestamp();

    await targetUser.send({ embeds: [embed] });
  } catch (error) {
    console.log("Could not send DM to whitelisted user");
  }

  const successEmbed = new EmbedBuilder()
    .setColor(0x57f287)
    .setTitle("✅ Đã thêm vào whitelist!")
    .setDescription(
      `**Người dùng:** ${targetUser.username}\n` +
      `**Slots:** ${currentCount + 1}/${maxSlots}`
    )
    .setTimestamp();

  await interaction.editReply({
    embeds: [successEmbed],
  });
}

async function handleWhitelistRemove(
  interaction: ChatInputCommandInteraction,
  storage: IStorage,
  purchaseId: string
) {
  const targetUser = interaction.options.getUser("user", true);

  // Get current whitelists
  const whitelists = await storage.getWhitelistsByPurchaseId(purchaseId);
  const whitelistEntry = whitelists.find(
    (w) => w.whitelistedDiscordId === targetUser.id
  );

  if (!whitelistEntry) {
    await interaction.editReply({
      content: `❌ ${targetUser.username} không có trong whitelist của bạn!`,
    });
    return;
  }

  // Remove from whitelist
  await storage.removeWhitelist(whitelistEntry.id);

  const successEmbed = new EmbedBuilder()
    .setColor(0xfaa61a)
    .setTitle("🗑️ Đã xóa khỏi whitelist!")
    .setDescription(`**Người dùng:** ${targetUser.username}`)
    .setTimestamp();

  await interaction.editReply({
    embeds: [successEmbed],
  });
}

async function handleWhitelistList(
  interaction: ChatInputCommandInteraction,
  storage: IStorage,
  purchaseId: string,
  maxSlots: number
) {
  const whitelists = await storage.getWhitelistsByPurchaseId(purchaseId);

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle("📋 Danh sách Whitelist của bạn")
    .setDescription(
      whitelists.length === 0
        ? "Danh sách trống. Sử dụng `/whitelist add` để thêm người dùng."
        : whitelists
            .map(
              (w, index) =>
                `${index + 1}. <@${w.whitelistedDiscordId}> (${w.whitelistedDiscordUsername})`
            )
            .join("\n")
    )
    .setFooter({ text: `Slots: ${whitelists.length}/${maxSlots}` })
    .setTimestamp();

  await interaction.editReply({
    embeds: [embed],
  });
}
