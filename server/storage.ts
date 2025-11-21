import {
  type Purchase,
  type InsertPurchase,
  type Whitelist,
  type InsertWhitelist,
  type BotConfig,
  type InsertBotConfig,
  type Gamepass,
  type InsertGamepass,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Purchase operations
  getPurchase(id: string): Promise<Purchase | undefined>;
  getPurchaseByDiscordId(guildId: string, discordId: string): Promise<Purchase | undefined>;
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  updatePurchase(id: string, updates: Partial<Purchase>): Promise<Purchase | undefined>;
  getAllPurchases(guildId: string): Promise<Purchase[]>;

  // Whitelist operations
  getWhitelistsByPurchaseId(purchaseId: string): Promise<Whitelist[]>;
  getWhitelistCount(purchaseId: string): Promise<number>;
  addWhitelist(whitelist: InsertWhitelist): Promise<Whitelist>;
  removeWhitelist(id: string): Promise<boolean>;
  isWhitelisted(guildId: string, discordId: string): Promise<boolean>;

  // Gamepass operations
  getGamepassById(id: string): Promise<Gamepass | undefined>;
  getGamepassesByGuild(guildId: string): Promise<Gamepass[]>;
  createGamepass(gamepass: InsertGamepass): Promise<Gamepass>;
  deleteGamepass(id: string): Promise<boolean>;

  // Bot config operations
  getBotConfig(guildId: string): Promise<BotConfig | undefined>;
  createOrUpdateBotConfig(config: InsertBotConfig): Promise<BotConfig>;
}

export class MemStorage implements IStorage {
  private purchases: Map<string, Purchase>;
  private whitelists: Map<string, Whitelist>;
  private botConfigs: Map<string, BotConfig>;
  private gamepasses: Map<string, Gamepass>;

  constructor() {
    this.purchases = new Map();
    this.whitelists = new Map();
    this.botConfigs = new Map();
    this.gamepasses = new Map();
  }

  async getPurchase(id: string): Promise<Purchase | undefined> {
    return this.purchases.get(id);
  }

  async getPurchaseByDiscordId(guildId: string, discordId: string): Promise<Purchase | undefined> {
    return Array.from(this.purchases.values()).find(
      (purchase) => purchase.guildId === guildId && purchase.discordId === discordId,
    );
  }

  async createPurchase(insertPurchase: InsertPurchase): Promise<Purchase> {
    const id = randomUUID();
    const purchase: Purchase = {
      id,
      ...insertPurchase,
      purchasedAt: new Date(),
      modelSent: false,
      roleSent: false,
    };
    this.purchases.set(id, purchase);
    return purchase;
  }

  async updatePurchase(id: string, updates: Partial<Purchase>): Promise<Purchase | undefined> {
    const purchase = this.purchases.get(id);
    if (!purchase) return undefined;
    
    const updated = { ...purchase, ...updates };
    this.purchases.set(id, updated);
    return updated;
  }

  async getAllPurchases(guildId: string): Promise<Purchase[]> {
    return Array.from(this.purchases.values()).filter(
      (purchase) => purchase.guildId === guildId
    );
  }

  async getWhitelistsByPurchaseId(purchaseId: string): Promise<Whitelist[]> {
    return Array.from(this.whitelists.values()).filter(
      (whitelist) => whitelist.purchaseId === purchaseId,
    );
  }

  async getWhitelistCount(purchaseId: string): Promise<number> {
    return (await this.getWhitelistsByPurchaseId(purchaseId)).length;
  }

  async addWhitelist(insertWhitelist: InsertWhitelist): Promise<Whitelist> {
    const id = randomUUID();
    const whitelist: Whitelist = {
      id,
      ...insertWhitelist,
      addedAt: new Date(),
    };
    this.whitelists.set(id, whitelist);
    return whitelist;
  }

  async removeWhitelist(id: string): Promise<boolean> {
    return this.whitelists.delete(id);
  }

  async isWhitelisted(guildId: string, discordId: string): Promise<boolean> {
    return Array.from(this.whitelists.values()).some(
      (whitelist) => whitelist.guildId === guildId && whitelist.whitelistedDiscordId === discordId,
    );
  }

  async getBotConfig(guildId: string): Promise<BotConfig | undefined> {
    return this.botConfigs.get(guildId);
  }

  async createOrUpdateBotConfig(insertConfig: InsertBotConfig): Promise<BotConfig> {
    const existing = this.botConfigs.get(insertConfig.guildId);
    const config: BotConfig = {
      id: existing?.id || randomUUID(),
      ...insertConfig,
      updatedAt: new Date(),
    };
    this.botConfigs.set(insertConfig.guildId, config);
    return config;
  }

  async getGamepassById(id: string): Promise<Gamepass | undefined> {
    return this.gamepasses.get(id);
  }

  async getGamepassesByGuild(guildId: string): Promise<Gamepass[]> {
    return Array.from(this.gamepasses.values()).filter(
      (gp) => gp.guildId === guildId
    );
  }

  async createGamepass(insertGamepass: InsertGamepass): Promise<Gamepass> {
    const id = randomUUID();
    const gamepass: Gamepass = {
      id,
      ...insertGamepass,
      createdAt: new Date(),
    };
    this.gamepasses.set(id, gamepass);
    return gamepass;
  }

  async deleteGamepass(id: string): Promise<boolean> {
    return this.gamepasses.delete(id);
  }
}

export const storage = new MemStorage();
