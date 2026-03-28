import { Link } from "react-router";
import { UtensilsCrossed, Users, Settings } from "lucide-react";

export function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-orange-600 mb-4">Cafe Madna</h1>
          <p className="text-xl text-gray-600">Sistem Pemesanan Digital</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Customer */}
          <Link
            to="/customer"
            className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all hover:-translate-y-2 duration-300"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mb-6">
                <UtensilsCrossed className="w-12 h-12 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">Pesan Menu</h2>
              <p className="text-gray-600">
                Pesan makanan dan minuman favorit Anda dengan mudah
              </p>
            </div>
          </Link>

          {/* Kasir */}
          <Link
            to="/kasir"
            className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all hover:-translate-y-2 duration-300"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                <Users className="w-12 h-12 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">Kasir</h2>
              <p className="text-gray-600">
                Kelola pesanan pelanggan dan update status pesanan
              </p>
            </div>
          </Link>

          {/* Admin */}
          <Link
            to="/admin"
            className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all hover:-translate-y-2 duration-300"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                <Settings className="w-12 h-12 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">Admin</h2>
              <p className="text-gray-600">
                Kelola menu makanan dan minuman
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
