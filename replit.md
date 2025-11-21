# Discord Roblox Whitelist Bot

## Overview

This is a Discord bot application that automates Roblox gamepass verification and whitelist management. Users can verify their gamepass purchases, receive model files via Discord DM, and whitelist other users (up to 2 by default). The system includes a web dashboard for administrators to manage purchases, whitelists, and bot configuration.

The application consists of:
- A Discord bot built with discord.js that handles slash commands
- A Node.js/Express backend API
- A React frontend dashboard with Vite
- PostgreSQL database for persistent storage

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript
- Vite for build tooling and development server
- Wouter for client-side routing
- TanStack Query (React Query) for data fetching and caching
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling

**Design System:**
- Material Design principles with Discord-inspired aesthetics
- Typography: Inter for UI elements, JetBrains Mono for monospace (IDs, tokens)
- Color scheme supports both light and dark modes
- Component library includes tables, cards, badges, forms, and navigation elements

**Key Components:**
- `AppSidebar`: Navigation component with menu items for Dashboard, Purchases, Whitelist Manager, Activity, and Settings
- `PurchaseTable`: Displays purchase history with status badges and action buttons
- `StatsCard`: Dashboard statistics cards with trend indicators

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js framework
- TypeScript for type safety
- discord.js v14 for Discord bot functionality
- Drizzle ORM for database interactions
- Neon serverless PostgreSQL driver with WebSocket support

**Bot Commands:**
1. `/verify <roblox_username>` - Verifies gamepass purchase via Roblox API
2. `/whitelist add/remove/list` - Manages user whitelist slots
3. `/setup` - Admin-only configuration (gamepass ID, role, model file URL, max slots)
4. `/stats` - Admin-only statistics dashboard

**Command Handling:**
Each command follows a pattern:
- Command definition with SlashCommandBuilder
- Handler function that interacts with storage layer
- Interaction responses with embeds for rich formatting
- Permission checks for admin commands

**Roblox Integration:**
- `getRobloxUserByUsername()`: Fetches Roblox user data from username
- `checkGamepassOwnership()`: Verifies if user owns specified gamepass
- Uses Roblox public APIs for verification

### Data Storage Solutions

**Database Schema (PostgreSQL via Drizzle ORM):**

1. **purchases table:**
   - Stores verified gamepass purchases
   - Fields: id, guildId, discordId, discordUsername, robloxUsername, robloxUserId, gamepassId, purchasedAt, modelSent, roleSent
   - Tracks whether model file and Discord role have been sent

2. **whitelists table:**
   - Stores whitelist relationships
   - Fields: id, guildId, purchaseId (FK), whitelistedDiscordId, whitelistedDiscordUsername, addedAt
   - Cascade delete when purchase is removed

3. **bot_config table:**
   - Per-guild configuration
   - Fields: id, guildId (unique), gamepassId, purchaseRoleId, modelFileUrl, maxWhitelistSlots, updatedAt
   - Default maxWhitelistSlots: 2

**Storage Interface:**
- `IStorage` interface defines all data operations
- `MemStorage` implementation for in-memory storage (development/testing)
- Database operations use Drizzle ORM queries
- Support for PostgreSQL via Neon serverless driver

### Authentication and Authorization

**Discord OAuth:**
- Bot uses Discord token authentication for API access
- Guild member intents required for role management
- Slash commands use Discord's built-in permission system

**Permission Levels:**
- Regular users: Can verify purchases and manage their own whitelists
- Administrators: Can run `/setup` and `/stats` commands via `PermissionFlagsBits.Administrator`
- Bot checks permissions before executing admin commands

### External Dependencies

**Discord API:**
- discord.js v14 library for bot functionality
- Gateway intents: Guilds, GuildMembers
- Slash command registration via REST API
- Direct messaging for sending model files
- Role management for purchased users

**Roblox API:**
- `https://users.roblox.com/v1/usernames/users` - User lookup by username
- Gamepass ownership verification endpoints
- Public API, no authentication required

**Database:**
- Neon serverless PostgreSQL (via `@neondatabase/serverless`)
- WebSocket connections for serverless compatibility
- Environment variable: `DATABASE_URL`
- Drizzle ORM for schema management and queries

**UI Component Libraries:**
- Radix UI primitives for accessible components (dialogs, dropdowns, tooltips, etc.)
- shadcn/ui component system
- Lucide React for icons
- class-variance-authority for component variants

**Build and Development Tools:**
- Vite for frontend bundling and HMR
- esbuild for production backend bundling
- tsx for TypeScript execution in development
- Replit-specific plugins for development environment integration

**Session Management:**
- connect-pg-simple for PostgreSQL-backed sessions
- Express session middleware