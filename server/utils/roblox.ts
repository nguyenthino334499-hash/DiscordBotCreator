import axios from "axios";

export interface RobloxUser {
  id: number;
  name: string;
  displayName: string;
}

export interface GamepassInfo {
  id: number;
  name: string;
  displayName: string;
  productId: number;
}

/**
 * Lấy thông tin user Roblox từ username
 */
export async function getRobloxUserByUsername(username: string): Promise<RobloxUser | null> {
  try {
    const response = await axios.post(
      "https://users.roblox.com/v1/usernames/users",
      {
        usernames: [username],
        excludeBannedUsers: true,
      }
    );

    const users = response.data.data;
    if (users && users.length > 0) {
      return {
        id: users[0].id,
        name: users[0].name,
        displayName: users[0].displayName,
      };
    }

    return null;
  } catch (error) {
    console.error("Error fetching Roblox user:", error);
    return null;
  }
}

/**
 * Kiểm tra xem user có sở hữu gamepass không
 */
export async function checkGamepassOwnership(
  userId: number,
  gamepassId: string
): Promise<boolean> {
  try {
    // Roblox Inventory API
    const response = await axios.get(
      `https://inventory.roblox.com/v1/users/${userId}/items/GamePass/${gamepassId}`,
      {
        headers: {
          "User-Agent": "Roblox/WinInet",
        },
      }
    );

    // If the API returns data, user owns the gamepass
    return response.data && response.data.data && response.data.data.length > 0;
  } catch (error: any) {
    // 400 error usually means user doesn't own the gamepass
    if (error.response?.status === 400) {
      return false;
    }
    
    console.error("Error checking gamepass ownership:", error);
    return false;
  }
}

/**
 * Lấy thông tin gamepass
 */
export async function getGamepassInfo(gamepassId: string): Promise<GamepassInfo | null> {
  try {
    const response = await axios.get(
      `https://apis.roblox.com/game-passes/v1/game-passes/${gamepassId}/product-info`
    );

    if (response.data) {
      return {
        id: parseInt(gamepassId),
        name: response.data.Name,
        displayName: response.data.DisplayName || response.data.Name,
        productId: response.data.ProductId,
      };
    }

    return null;
  } catch (error) {
    console.error("Error fetching gamepass info:", error);
    return null;
  }
}

/**
 * Kiểm tra user có đã mua gamepass bằng cách check qua API marketplace
 */
export async function verifyGamepassPurchase(
  robloxUsername: string,
  gamepassId: string
): Promise<{ success: boolean; userId?: number; message: string }> {
  // Get user info
  const user = await getRobloxUserByUsername(robloxUsername);
  
  if (!user) {
    return {
      success: false,
      message: "❌ Không tìm thấy người dùng Roblox với username này!",
    };
  }

  // Check if user owns the gamepass
  const ownsGamepass = await checkGamepassOwnership(user.id, gamepassId);

  if (ownsGamepass) {
    return {
      success: true,
      userId: user.id,
      message: `✅ Xác nhận thành công! ${user.displayName} đã sở hữu gamepass.`,
    };
  } else {
    return {
      success: false,
      userId: user.id,
      message: `❌ Người dùng ${user.displayName} chưa mua gamepass này!`,
    };
  }
}
