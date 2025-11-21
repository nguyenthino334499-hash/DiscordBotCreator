import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { Client } from "discord.js";

export async function registerRoutes(app: Express, discordClient: Client): Promise<Server> {
  // Webhook endpoint for automatic purchase notifications from Roblox game
  app.post("/api/webhook/purchase", async (req, res) => {
    try {
      const { guildId, discordId, robloxUsername, gamepassId, modelFileUrl } = req.body;

      if (!guildId || !discordId || !robloxUsername || !gamepassId) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Check if user already verified
      const existingPurchase = await storage.getPurchaseByDiscordId(guildId, discordId);
      if (existingPurchase) {
        return res.status(400).json({ error: "User already verified" });
      }

      // Get bot config
      const config = await storage.getBotConfig(guildId);
      if (!config) {
        return res.status(400).json({ error: "Bot not configured for this guild" });
      }

      // Create purchase record
      const purchase = await storage.createPurchase({
        guildId,
        discordId,
        discordUsername: "auto-verified",
        robloxUsername,
        robloxUserId: Math.random().toString(),
        gamepassId: config.gamepassId,
      });

      // Try to assign role
      try {
        const guild = discordClient.guilds.cache.get(guildId);
        if (guild) {
          const member = await guild.members.fetch(discordId);
          await member.roles.add(config.purchaseRoleId);
          await storage.updatePurchase(purchase.id, { roleSent: true });
        }
      } catch (error) {
        console.error("Error assigning role:", error);
      }

      // Send DM to user
      try {
        const user = await discordClient.users.fetch(discordId);
        const { EmbedBuilder } = await import("discord.js");
        const embed = new EmbedBuilder()
          .setColor(0x57f287)
          .setTitle("✅ Bạn đã mua hàng thành công!")
          .setDescription(
            `🎊 **Xác nhận mua:** ${robloxUsername}\n\n` +
            `✅ **Trạng thái:** Bạn đã được nhận role trong server\n` +
            `🎮 **Tài khoản Roblox:** ${robloxUsername}\n` +
            `🎁 **Whitelist:** Bạn có thể thêm ${config.maxWhitelistSlots} người khác\n\n` +
            `📦 **File model của bạn đây:**`
          )
          .setTimestamp();

        if (modelFileUrl || config.modelFileUrl) {
          await user.send({
            embeds: [embed],
            content: modelFileUrl || config.modelFileUrl,
          });
          await storage.updatePurchase(purchase.id, { modelSent: true });
        } else {
          await user.send({ embeds: [embed] });
        }
      } catch (error) {
        console.error("Error sending DM:", error);
      }

      res.json({ success: true, purchaseId: purchase.id });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
