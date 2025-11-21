import { PurchaseTable } from "../PurchaseTable";

export default function PurchaseTableExample() {
  const mockPurchases = [
    {
      id: "1",
      username: "PlayerOne",
      discordId: "123456789012345678",
      purchaseDate: "21/11/2025",
      status: "completed" as const,
    },
    {
      id: "2",
      username: "GamerPro",
      discordId: "234567890123456789",
      purchaseDate: "20/11/2025",
      status: "pending" as const,
    },
    {
      id: "3",
      username: "RobloxFan",
      discordId: "345678901234567890",
      purchaseDate: "19/11/2025",
      status: "completed" as const,
    },
  ];

  const handleSendModel = (id: string) => {
    console.log("Send model to purchase:", id);
  };

  const handleViewDetails = (id: string) => {
    console.log("View details for purchase:", id);
  };

  return (
    <div className="p-6">
      <PurchaseTable
        purchases={mockPurchases}
        onSendModel={handleSendModel}
        onViewDetails={handleViewDetails}
      />
    </div>
  );
}
