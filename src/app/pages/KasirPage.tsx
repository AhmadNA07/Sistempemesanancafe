import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, Clock, CheckCircle, ChefHat, Package, ExternalLink } from "lucide-react";
import { projectId, publicAnonKey } from "/utils/supabase/info";

interface Order {
  id: string;
  queueNumber: number;
  tableNumber: number;
  items: Array<{
    menuId: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  status: string;
  timestamp: string;
}

export function KasirPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 3000); // Auto refresh setiap 3 detik
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c2fce98e/orders`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );
      const data = await response.json();
      if (data.orders) {
        setOrders(data.orders);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c2fce98e/orders/${orderId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();
      if (data.success) {
        fetchOrders();
      } else {
        alert("Gagal update status: " + (data.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Error updating order:", error);
      alert("Gagal update status");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "preparing":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "ready":
        return "bg-green-100 text-green-800 border-green-300";
      case "completed":
        return "bg-gray-100 text-gray-800 border-gray-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-5 h-5" />;
      case "preparing":
        return <ChefHat className="w-5 h-5" />;
      case "ready":
        return <Package className="w-5 h-5" />;
      case "completed":
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Menunggu";
      case "preparing":
        return "Sedang Diproses";
      case "ready":
        return "Siap Disajikan";
      case "completed":
        return "Selesai";
      default:
        return status;
    }
  };

  const filteredOrders =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const activeOrders = orders.filter((o) => o.status !== "completed");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-600 text-white py-6 sticky top-0 z-10 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="p-2 hover:bg-blue-700 rounded-lg transition"
              >
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <h1 className="text-3xl font-bold">Dashboard Kasir</h1>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">Pesanan Aktif</p>
              <p className="text-3xl font-bold">{activeOrders.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filter */}
        <div className="mb-8 flex gap-4 justify-center flex-wrap">
          <button
            onClick={() => setFilter("all")}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              filter === "all"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 hover:bg-blue-100"
            }`}
          >
            Semua ({orders.length})
          </button>
          <button
            onClick={() => setFilter("pending")}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              filter === "pending"
                ? "bg-yellow-500 text-white"
                : "bg-white text-gray-700 hover:bg-yellow-100"
            }`}
          >
            Menunggu ({orders.filter((o) => o.status === "pending").length})
          </button>
          <button
            onClick={() => setFilter("preparing")}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              filter === "preparing"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 hover:bg-blue-100"
            }`}
          >
            Diproses ({orders.filter((o) => o.status === "preparing").length})
          </button>
          <button
            onClick={() => setFilter("ready")}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              filter === "ready"
                ? "bg-green-600 text-white"
                : "bg-white text-gray-700 hover:bg-green-100"
            }`}
          >
            Siap ({orders.filter((o) => o.status === "ready").length})
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              filter === "completed"
                ? "bg-gray-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            Selesai ({orders.filter((o) => o.status === "completed").length})
          </button>
        </div>

        {/* Orders Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat pesanan...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 text-lg">
              Tidak ada pesanan {filter !== "all" && `dengan status ${getStatusText(filter)}`}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition overflow-hidden"
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm opacity-90">Antrian</p>
                      <p className="text-5xl font-bold">{order.queueNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm opacity-90">Meja</p>
                      <p className="text-3xl font-bold">{order.tableNumber}</p>
                    </div>
                  </div>
                  <p className="text-sm opacity-75">
                    {new Date(order.timestamp).toLocaleString("id-ID")}
                  </p>
                </div>

                {/* Items */}
                <div className="p-6">
                  <h4 className="font-bold text-gray-800 mb-3">Pesanan:</h4>
                  <div className="space-y-2 mb-4">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-gray-700">
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-semibold text-gray-800">
                          Rp {(item.quantity * item.price).toLocaleString("id-ID")}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-3 mb-4">
                    <div className="flex justify-between font-bold">
                      <span>Total:</span>
                      <span className="text-orange-600 text-lg">
                        Rp {order.total.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div
                    className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg border-2 mb-4 font-semibold ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {getStatusIcon(order.status)}
                    {getStatusText(order.status)}
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    {order.status === "pending" && (
                      <button
                        onClick={() => updateOrderStatus(order.id, "preparing")}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                      >
                        Mulai Proses
                      </button>
                    )}
                    {order.status === "preparing" && (
                      <button
                        onClick={() => updateOrderStatus(order.id, "ready")}
                        className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition"
                      >
                        Tandai Siap
                      </button>
                    )}
                    {order.status === "ready" && (
                      <button
                        onClick={() => updateOrderStatus(order.id, "completed")}
                        className="w-full bg-gray-600 text-white py-2 rounded-lg font-semibold hover:bg-gray-700 transition"
                      >
                        Selesai
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}