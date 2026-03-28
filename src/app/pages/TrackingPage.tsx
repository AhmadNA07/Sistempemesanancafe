import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router";
import { ArrowLeft, CheckCircle, Clock, ChefHat, Package, Bell } from "lucide-react";
import { projectId, publicAnonKey } from "/utils/supabase/info";
import { NotificationSound } from "../components/NotificationSound";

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

export function TrackingPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [previousStatus, setPreviousStatus] = useState<string>("");
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [playSound, setPlaySound] = useState(false);

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 2000); // Check every 2 seconds
    return () => clearInterval(interval);
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c2fce98e/orders/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );
      const data = await response.json();
      if (data.order) {
        const newOrder = data.order;
        
        // Check if status changed to "ready"
        if (previousStatus && previousStatus !== "ready" && newOrder.status === "ready") {
          triggerNotification();
        }
        
        setPreviousStatus(newOrder.status);
        setOrder(newOrder);
      }
    } catch (error) {
      console.error("Error fetching order:", error);
    } finally {
      setLoading(false);
    }
  };

  const triggerNotification = () => {
    if (!notificationEnabled) return;

    // Play sound
    setPlaySound(true);

    // Vibrate phone (pattern: vibrate 300ms, pause 200ms, vibrate 300ms, pause 200ms, vibrate 500ms)
    if ("vibrate" in navigator) {
      navigator.vibrate([300, 200, 300, 200, 500]);
    }

    // Show browser notification if permitted
    if (Notification.permission === "granted") {
      new Notification("Pesanan Siap! 🎉", {
        body: `Pesanan nomor antrian ${order?.queueNumber} sudah siap disajikan!`,
        icon: "/favicon.ico",
        vibrate: [300, 200, 300, 200, 500],
        tag: "order-ready",
        requireInteraction: true,
      });
    }
  };

  const enableNotifications = async () => {
    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }

    // Play a test sound to enable audio (requires user interaction)
    setPlaySound(true);

    // Test vibration
    if ("vibrate" in navigator) {
      navigator.vibrate(200);
    }

    setNotificationEnabled(true);
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
        return {
          text: "Menunggu Konfirmasi",
          color: "bg-yellow-500",
          icon: <Clock className="w-8 h-8" />,
          description: "Pesanan Anda sedang menunggu konfirmasi dari kasir",
        };
      case "preparing":
        return {
          text: "Sedang Diproses",
          color: "bg-blue-500",
          icon: <ChefHat className="w-8 h-8" />,
          description: "Pesanan Anda sedang diproses di dapur",
        };
      case "ready":
        return {
          text: "Siap Disajikan! 🎉",
          color: "bg-green-500",
          icon: <Package className="w-8 h-8" />,
          description: "Pesanan Anda sudah siap! Silakan ambil di kasir",
        };
      case "completed":
        return {
          text: "Selesai",
          color: "bg-gray-500",
          icon: <CheckCircle className="w-8 h-8" />,
          description: "Pesanan telah selesai",
        };
      default:
        return {
          text: status,
          color: "bg-gray-500",
          icon: <Clock className="w-8 h-8" />,
          description: "",
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">Pesanan tidak ditemukan</p>
          <Link
            to="/customer"
            className="text-orange-600 hover:underline font-semibold"
          >
            Kembali ke halaman pemesanan
          </Link>
        </div>
      </div>
    );
  }

  const statusInfo = getStatusInfo(order.status);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <div className="bg-orange-600 text-white py-6 sticky top-0 z-10 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="p-2 hover:bg-orange-700 rounded-lg transition"
            >
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold">Lacak Pesanan</h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Enable Notifications Button */}
          {!notificationEnabled && order.status !== "completed" && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border-2 border-orange-300">
              <div className="flex items-start gap-4">
                <Bell className="w-8 h-8 text-orange-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-800 mb-2">
                    Aktifkan Notifikasi
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Dapatkan pemberitahuan dengan suara dan getaran saat pesanan Anda siap!
                  </p>
                  <button
                    onClick={enableNotifications}
                    className="bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-700 transition"
                  >
                    Aktifkan Notifikasi
                  </button>
                </div>
              </div>
            </div>
          )}

          {notificationEnabled && (
            <div className="bg-green-50 border border-green-300 rounded-lg p-4 mb-6 flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <p className="text-green-800 font-semibold">
                Notifikasi aktif - Anda akan diberi tahu saat pesanan siap!
              </p>
            </div>
          )}

          {/* Queue Number Card */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
            <div className="text-center border-b pb-6 mb-6">
              <p className="text-gray-600 text-lg mb-2">Nomor Antrian Anda</p>
              <div className="text-8xl font-bold text-orange-600 mb-2">
                {order.queueNumber}
              </div>
              <p className="text-gray-600">
                Meja <span className="font-bold text-xl">{order.tableNumber}</span>
              </p>
            </div>

            {/* Status Progress */}
            <div className="mb-6">
              <div className={`${statusInfo.color} text-white rounded-xl p-6 text-center ${
                order.status === "ready" ? "animate-pulse" : ""
              }`}>
                <div className="flex justify-center mb-3">
                  {statusInfo.icon}
                </div>
                <h2 className="text-2xl font-bold mb-2">{statusInfo.text}</h2>
                <p className="text-white/90">{statusInfo.description}</p>
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-4 mb-6">
              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    order.status === "pending" ||
                    order.status === "preparing" ||
                    order.status === "ready" ||
                    order.status === "completed"
                      ? "bg-green-500 text-white"
                      : "bg-gray-300 text-gray-500"
                  }`}
                >
                  ✓
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">Pesanan Diterima</p>
                  <p className="text-sm text-gray-600">Pesanan telah masuk ke sistem</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    order.status === "preparing" ||
                    order.status === "ready" ||
                    order.status === "completed"
                      ? "bg-green-500 text-white"
                      : "bg-gray-300 text-gray-500"
                  }`}
                >
                  {order.status === "preparing" ||
                  order.status === "ready" ||
                  order.status === "completed"
                    ? "✓"
                    : "2"}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">Sedang Diproses</p>
                  <p className="text-sm text-gray-600">Dapur sedang menyiapkan pesanan</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    order.status === "ready" || order.status === "completed"
                      ? "bg-green-500 text-white"
                      : "bg-gray-300 text-gray-500"
                  }`}
                >
                  {order.status === "ready" || order.status === "completed" ? "✓" : "3"}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">Siap Disajikan</p>
                  <p className="text-sm text-gray-600">Pesanan siap untuk diambil</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    order.status === "completed"
                      ? "bg-green-500 text-white"
                      : "bg-gray-300 text-gray-500"
                  }`}
                >
                  {order.status === "completed" ? "✓" : "4"}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">Selesai</p>
                  <p className="text-sm text-gray-600">Pesanan telah selesai</p>
                </div>
              </div>
            </div>

            {/* Order Details */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                Detail Pesanan
              </h3>
              <div className="space-y-2">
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
              <div className="border-t mt-4 pt-4 flex justify-between font-bold">
                <span>Total:</span>
                <span className="text-orange-600 text-lg">
                  Rp {order.total.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>

          {/* Auto Refresh Info */}
          <div className="text-center text-sm text-gray-600">
            <p>Halaman ini akan otomatis diperbarui setiap 2 detik</p>
          </div>
        </div>
      </div>

      {/* Notification Sound */}
      {playSound && <NotificationSound />}
    </div>
  );
}