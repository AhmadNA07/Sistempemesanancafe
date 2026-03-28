import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ShoppingCart, Plus, Minus, ArrowLeft } from "lucide-react";
import { projectId, publicAnonKey } from "/utils/supabase/info";

interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
}

interface CartItem extends MenuItem {
  quantity: number;
}

export function CustomerPage() {
  const navigate = useNavigate();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [tableNumber, setTableNumber] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [loadingMenu, setLoadingMenu] = useState(true);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      setLoadingMenu(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c2fce98e/menu`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );
      const data = await response.json();
      if (data.menu) {
        setMenu(data.menu);
      }
    } catch (error) {
      console.error("Error fetching menu:", error);
    } finally {
      setLoadingMenu(false);
    }
  };

  const addToCart = (item: MenuItem) => {
    const existingItem = cart.find((c) => c.id === item.id);
    if (existingItem) {
      setCart(
        cart.map((c) =>
          c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        )
      );
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(
      cart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const getTotalPrice = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const handleCheckout = async () => {
    if (!tableNumber || cart.length === 0) {
      alert("Mohon pilih nomor meja dan tambahkan item ke keranjang");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c2fce98e/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            tableNumber: parseInt(tableNumber),
            items: cart.map((item) => ({
              menuId: item.id,
              name: item.name,
              quantity: item.quantity,
              price: item.price,
            })),
            total: getTotalPrice(),
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        navigate(`/success/${data.order.id}`);
      } else {
        alert("Gagal membuat pesanan: " + (data.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Error creating order:", error);
      alert("Gagal membuat pesanan");
    } finally {
      setLoading(false);
    }
  };

  const filteredMenu =
    selectedCategory === "all"
      ? menu
      : menu.filter((item) => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-orange-600 text-white py-6 sticky top-0 z-10 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate("/")}
                className="p-2 hover:bg-orange-700 rounded-lg transition"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h1 className="text-3xl font-bold">Cafe Madna</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="font-semibold">Nomor Meja:</label>
                <input
                  type="number"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="No"
                  className="w-20 px-3 py-2 rounded-lg text-gray-800 font-semibold"
                  min="1"
                />
              </div>
              <div className="relative">
                <ShoppingCart className="w-8 h-8" />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Category Filter */}
        <div className="mb-8 flex gap-4 justify-center flex-wrap">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              selectedCategory === "all"
                ? "bg-orange-600 text-white"
                : "bg-white text-gray-700 hover:bg-orange-100"
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => setSelectedCategory("food")}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              selectedCategory === "food"
                ? "bg-orange-600 text-white"
                : "bg-white text-gray-700 hover:bg-orange-100"
            }`}
          >
            Makanan
          </button>
          <button
            onClick={() => setSelectedCategory("drink")}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              selectedCategory === "drink"
                ? "bg-orange-600 text-white"
                : "bg-white text-gray-700 hover:bg-orange-100"
            }`}
          >
            Minuman
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Menu Items */}
          <div className="lg:col-span-2">
            {loadingMenu ? (
              <div className="text-center py-12">
                <div className="animate-spin w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full mx-auto"></div>
                <p className="mt-4 text-gray-600">Memuat menu...</p>
              </div>
            ) : filteredMenu.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <p className="text-gray-600 text-lg">
                  Belum ada menu tersedia. Hubungi admin untuk menambahkan menu.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredMenu.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl shadow-md hover:shadow-xl transition overflow-hidden"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-gray-800">
                          {item.name}
                        </h3>
                        <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm font-semibold">
                          {item.category === "food" ? "Makanan" : "Minuman"}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-gray-600 mb-4">{item.description}</p>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-2xl font-bold text-orange-600">
                          Rp {item.price.toLocaleString("id-ID")}
                        </span>
                        <button
                          onClick={() => addToCart(item)}
                          className="bg-orange-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-orange-700 transition flex items-center gap-2"
                        >
                          <Plus className="w-5 h-5" />
                          Tambah
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">
                Keranjang
              </h2>

              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Keranjang kosong
                </p>
              ) : (
                <>
                  <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between items-center border-b pb-4"
                      >
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800">
                            {item.name}
                          </h4>
                          <p className="text-orange-600 font-semibold">
                            Rp {item.price.toLocaleString("id-ID")}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-bold w-8 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center hover:bg-orange-700 transition"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4 mb-6">
                    <div className="flex justify-between items-center text-xl font-bold">
                      <span>Total:</span>
                      <span className="text-orange-600">
                        Rp {getTotalPrice().toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleCheckout}
                    disabled={loading || !tableNumber}
                    className="w-full bg-orange-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-orange-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {loading ? "Memproses..." : "Pesan Sekarang"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
