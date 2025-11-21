import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Eye } from "lucide-react";

interface Purchase {
  id: string;
  username: string;
  discordId: string;
  avatar?: string;
  purchaseDate: string;
  status: "completed" | "pending" | "failed";
}

interface PurchaseTableProps {
  purchases: Purchase[];
  onSendModel?: (id: string) => void;
  onViewDetails?: (id: string) => void;
}

export function PurchaseTable({ purchases, onSendModel, onViewDetails }: PurchaseTableProps) {
  const getStatusBadge = (status: Purchase["status"]) => {
    switch (status) {
      case "completed":
        return <Badge variant="default" className="bg-green-600 hover:bg-green-700">Hoàn thành</Badge>;
      case "pending":
        return <Badge variant="secondary">Đang xử lý</Badge>;
      case "failed":
        return <Badge variant="destructive">Thất bại</Badge>;
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Người dùng</TableHead>
            <TableHead>Discord ID</TableHead>
            <TableHead>Ngày mua</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="text-right">Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {purchases.map((purchase) => (
            <TableRow key={purchase.id} data-testid={`row-purchase-${purchase.id}`}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={purchase.avatar} />
                    <AvatarFallback>{purchase.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium" data-testid={`text-username-${purchase.id}`}>{purchase.username}</span>
                </div>
              </TableCell>
              <TableCell className="font-mono text-sm text-muted-foreground">
                {purchase.discordId}
              </TableCell>
              <TableCell>{purchase.purchaseDate}</TableCell>
              <TableCell>{getStatusBadge(purchase.status)}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onSendModel?.(purchase.id)}
                    data-testid={`button-send-model-${purchase.id}`}
                  >
                    <Send className="h-3 w-3 mr-1" />
                    Gửi Model
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onViewDetails?.(purchase.id)}
                    data-testid={`button-view-details-${purchase.id}`}
                  >
                    <Eye className="h-3 w-3" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
