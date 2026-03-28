import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { CheckCircle, ArrowLeft } from "lucide-react";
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

export function SuccessPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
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
        setOrder(data.order);
      }
    } catch (error) {
      console.error("Error fetching order:", error);
    } finally {
      setLoading(false);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Success Animation */}
          <div className="text-center mb-8">
            <div className="inline-block animate-bounce">
              <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-4" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Pesanan Berhasil!
            </h1>
            <p className="text-gray-600 text-lg">
              Terima kasih telah memesan di Cafe Madna
            </p>
          </div>

          {/* Queue Number Card */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
            <div className="text-center border-b pb-6 mb-6">
              <p className="text-gray-600 text-lg mb-2">Nomor Antrian Anda</p>
              <div className="text-8xl font-bold text-orange-600 mb-2">
                {order.queueNumber}
              </div>
              <p className="text-gray-600">
                Meja <span className="font-bold text-xl">{order.tableNumber}</span>
              </p>
            </div>

            {/* Order Details */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Detail Pesanan
              </h3>
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 border-b"
                  >
                    <div>
                      <p className="font-semibold text-gray-800">{item.name}</p>
                      <p className="text-sm text-gray-600">
                        {item.quantity} x Rp {item.price.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <p className="font-bold text-orange-600">
                      Rp {(item.quantity * item.price).toLocaleString("id-ID")}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-gray-800">Total:</span>
                <span className="text-2xl font-bold text-orange-600">
                  Rp {order.total.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            {/* Status */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-center font-semibold text-yellow-800">
                Status: {order.status === "pending" ? "Menunggu Konfirmasi" : order.status}
              </p>
            </div>

            {/* Instructions */}
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <p className="text-sm text-gray-700 text-center">
                Harap perhatikan nomor antrian Anda di layar.
                <br />
                Pesanan akan segera diproses oleh dapur kami.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <Link
              to={`/tracking/${orderId}`}
              className="flex-1 bg-green-600 text-white py-4 rounded-lg font-bold text-center hover:bg-green-700 transition flex items-center justify-center gap-2"
            >
              Lacak Pesanan
            </Link>
            <Link
              to="/customer"
              className="flex-1 bg-orange-600 text-white py-4 rounded-lg font-bold text-center hover:bg-orange-700 transition flex items-center justify-center gap-2"
            >
              Pesan Lagi
            </Link>
          </div>

          <Link
            to="/"
            className="mt-4 block bg-white text-gray-800 py-4 rounded-lg font-bold text-center hover:bg-gray-100 transition flex items-center justify-center gap-2 border-2 border-gray-300"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}