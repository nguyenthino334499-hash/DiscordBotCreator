import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Purchases table - lưu thông tin người mua gamepass
export const purchases = pgTable("purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guildId: text("guild_id").notNull(),
  discordId: text("discord_id").notNull(),
  discordUsername: text("discord_username").notNull(),
  robloxUsername: text("roblox_username").notNull(),
  robloxUserId: text("roblox_user_id").notNull(),
  gamepassId: text("gamepass_id").notNull(),
  purchasedAt: timestamp("purchased_at").notNull().defaultNow(),
  modelSent: boolean("model_sent").notNull().default(false),
  roleSent: boolean("role_sent").notNull().default(false),
});

// Whitelists table - lưu danh sách người được whitelist
export const whitelists = pgTable("whitelists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guildId: text("guild_id").notNull(),
  purchaseId: varchar("purchase_id").notNull().references(() => purchases.id, { onDelete: "cascade" }),
  whitelistedDiscordId: text("whitelisted_discord_id").notNull(),
  whitelistedDiscordUsername: text("whitelisted_discord_username").notNull(),
  addedAt: timestamp("added_at").notNull().defaultNow(),
});

// Gamepasses table - lưu danh sách gamepass
export const gamepasses = pgTable("gamepasses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guildId: text("guild_id").notNull(),
  gamepassId: text("gamepass_id").notNull(),
  gamepassName: text("gamepass_name").notNull(),
  purchaseRoleId: text("purchase_role_id").notNull(),
  modelFileUrl: text("model_file_url"),
  maxWhitelistSlots: integer("max_whitelist_slots").notNull().default(2),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Bot configuration - cấu hình bot
export const botConfig = pgTable("bot_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guildId: text("guild_id").notNull().unique(),
  purchaseRoleId: text("purchase_role_id").notNull(),
  maxWhitelistSlots: integer("max_whitelist_slots").notNull().default(2),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Insert schemas
export const insertPurchaseSchema = createInsertSchema(purchases).omit({
  id: true,
  purchasedAt: true,
  modelSent: true,
  roleSent: true,
});

export const insertWhitelistSchema = createInsertSchema(whitelists).omit({
  id: true,
  addedAt: true,
});

export const insertGamepassSchema = createInsertSchema(gamepasses).omit({
  id: true,
  createdAt: true,
});

export const insertBotConfigSchema = createInsertSchema(botConfig).omit({
  id: true,
  updatedAt: true,
});

// Types
export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;
export type Purchase = typeof purchases.$inferSelect;

export type InsertWhitelist = z.infer<typeof insertWhitelistSchema>;
export type Whitelist = typeof whitelists.$inferSelect;

export type InsertGamepass = z.infer<typeof insertGamepassSchema>;
export type Gamepass = typeof gamepasses.$inferSelect;

export type InsertBotConfig = z.infer<typeof insertBotConfigSchema>;
export type BotConfig = typeof botConfig.$inferSelect;
