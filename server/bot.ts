import { Client, GatewayIntentBits, Collection, REST, Routes } from "discord.js";
import { storage } from "./storage";
import { verifyCommand, handleVerify } from "./commands/verify";
import { whitelistCommand, handleWhitelist } from "./commands/whitelist";
import { setupCommand, handleSetup } from "./commands/setup";
import { statsCommand, handleStats } from "./commands/stats";
import { addGamepassCommand, handleAddGamepass } from "./commands/addgamepass";

// Extend Client type to include commands
declare module "discord.js" {
  export interface Client {
    commands: Collection<string, any>;
  }
}

export class DiscordBot {
  private client: Client;
  private token: string;
  private clientId: string;

  constructor(token: string, clientId: string) {
    this.token = token;
    this.clientId = clientId;
    
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
      ],
    });

    this.client.commands = new Collection();
    this.setupCommands();
    this.setupEventHandlers();
  }

  private setupCommands() {
    const commands = [verifyCommand, whitelistCommand, setupCommand, statsCommand, addGamepassCommand];
    
    for (const command of commands) {
      this.client.commands.set(command.name, command);
    }
  }

  private setupEventHandlers() {
    this.client.once("ready", () => {
      console.log(`✅ Discord bot đã online! Logged in as ${this.client.user?.tag}`);
      console.log(`📊 Bot đang hoạt động trong ${this.client.guilds.cache.size} servers`);
    });

    this.client.on("interactionCreate", async (interaction) => {
      if (!interaction.isChatInputCommand()) return;

      const { commandName } = interaction;

      try {
        switch (commandName) {
          case "verify":
            await handleVerify(interaction, storage);
            break;
          case "whitelist":
            await handleWhitelist(interaction, storage);
            break;
          case "setup":
            await handleSetup(interaction, storage);
            break;
          case "stats":
            await handleStats(interaction, storage);
            break;
          case "addgamepass":
            await handleAddGamepass(interaction, storage);
            break;
          default:
            await interaction.reply({
              content: "❌ Lệnh không tồn tại!",
              ephemeral: true,
            });
        }
      } catch (error) {
        console.error(`Error handling command ${commandName}:`, error);
        const reply = {
          content: "❌ Đã xảy ra lỗi khi thực thi lệnh!",
          ephemeral: true,
        };
        
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(reply);
        } else {
          await interaction.reply(reply);
        }
      }
    });
  }

  async registerCommands(guildId?: string) {
    const commands = [
      verifyCommand.toJSON(),
      whitelistCommand.toJSON(),
      setupCommand.toJSON(),
      statsCommand.toJSON(),
      addGamepassCommand.toJSON(),
    ];

    const rest = new REST().setToken(this.token);

    try {
      console.log("🔄 Bắt đầu đăng ký slash commands...");

      if (guildId) {
        // Register guild-specific commands (faster for development)
        await rest.put(Routes.applicationGuildCommands(this.clientId, guildId), {
          body: commands,
        });
        console.log(`✅ Đã đăng ký commands cho guild ${guildId}`);
      } else {
        // Register global commands (takes up to 1 hour to propagate)
        await rest.put(Routes.applicationCommands(this.clientId), {
          body: commands,
        });
        console.log("✅ Đã đăng ký global commands");
      }
    } catch (error) {
      console.error("❌ Lỗi khi đăng ký commands:", error);
      throw error;
    }
  }

  async start() {
    try {
      await this.client.login(this.token);
    } catch (error) {
      console.error("❌ Không thể khởi động bot:", error);
      throw error;
    }
  }

  getClient() {
    return this.client;
  }

  async stop() {
    await this.client.destroy();
    console.log("Bot đã tắt");
  }
}

// Initialize and start bot
export async function startBot() {
  const token = process.env.DISCORD_BOT_TOKEN;
  const clientId = process.env.DISCORD_CLIENT_ID;
  const guildId = process.env.DISCORD_GUILD_ID; // Optional for dev

  if (!token || !clientId) {
    console.error("❌ Thiếu DISCORD_BOT_TOKEN hoặc DISCORD_CLIENT_ID trong environment variables!");
    console.log("ℹ️  Vui lòng thiết lập các biến môi trường sau:");
    console.log("   - DISCORD_BOT_TOKEN: Token của Discord bot");
    console.log("   - DISCORD_CLIENT_ID: Client ID của Discord application");
    console.log("   - DISCORD_GUILD_ID (optional): Guild ID để test commands nhanh hơn");
    return null;
  }

  const bot = new DiscordBot(token, clientId);
  
  // Register commands
  await bot.registerCommands(guildId);
  
  // Start bot
  await bot.start();
  
  return bot;
}
