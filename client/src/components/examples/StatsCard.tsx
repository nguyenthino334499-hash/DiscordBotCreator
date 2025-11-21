import { StatsCard } from "../StatsCard";
import { ShoppingCart, Users, Activity } from "lucide-react";

export default function StatsCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
      <StatsCard
        title="Tổng số mua hàng"
        value="247"
        description="Tổng số gamepass đã bán"
        icon={ShoppingCart}
        trend={{ value: 12.5, isPositive: true }}
      />
      <StatsCard
        title="Whitelist đang hoạt động"
        value="482"
        description="Số người dùng được whitelist"
        icon={Users}
        trend={{ value: 8.2, isPositive: true }}
      />
      <StatsCard
        title="Hoạt động gần đây"
        value="34"
        description="Trong 24 giờ qua"
        icon={Activity}
      />
    </div>
  );
}
