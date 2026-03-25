import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, Tractor, Calendar, Star, CheckCircle2, Clock, XCircle } from "lucide-react";
import { equipmentService } from "../services/equipmentService";
import { bookingService } from "../services/bookingService";
import { useAuth } from "../hooks/useAuth";
import { useLocation } from "../hooks/useLocation";
import { useLanguage } from "../contexts/LanguageContext";
import { Equipment, Booking } from "../types";
import { formatCurrency, cn } from "../lib/utils";
import { format } from "date-fns";
import { toast } from "react-hot-toast";

export function FarmerDashboard() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const { location, loading: locationLoading } = useLocation();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searchType, setSearchType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"search" | "bookings">("search");

  useEffect(() => {
    if (location) {
      loadEquipment();
    }
  }, [location, searchType]);

  useEffect(() => {
    if (profile?.uid) {
      loadBookings();
    }
  }, [profile?.uid]);

  const loadEquipment = async () => {
    if (!location) return;
    try {
      const results = await equipmentService.searchEquipment(location, searchType);
      setEquipment(results);
    } catch (error) {
      console.error("Error loading equipment:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    if (!profile?.uid) return;
    try {
      const results = await bookingService.getFarmerBookings(profile.uid);
      setBookings(results);
    } catch (error) {
      console.error("Error loading bookings:", error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t.farmer.title}</h1>
          <p className="text-gray-500">{t.farmer.subtitle}</p>
        </div>
        
        <div className="flex bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
          <button
            onClick={() => setActiveTab("search")}
            className={cn(
              "px-6 py-2 rounded-lg text-sm font-semibold transition-all",
              activeTab === "search" ? "bg-green-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700"
            )}
          >
            {t.farmer.findTab}
          </button>
          <button
            onClick={() => setActiveTab("bookings")}
            className={cn(
              "px-6 py-2 rounded-lg text-sm font-semibold transition-all",
              activeTab === "bookings" ? "bg-green-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700"
            )}
          >
            {t.farmer.bookingsTab}
          </button>
        </div>
      </div>

      {activeTab === "search" ? (
        <div className="space-y-8">
          {/* Search Filters */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-wrap items-center gap-4">
            <div className="flex-grow relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder={t.farmer.searchPlaceholder}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            
            <select
              value={searchType}
              onChange={(e) => setSearchType(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none bg-white min-w-[150px]"
            >
              <option value="all">{t.farmer.allTypes}</option>
              <option value="tractor">Tractor</option>
              <option value="harvester">Harvester</option>
              <option value="rotavator">Rotavator</option>
              <option value="sprayer">Sprayer</option>
            </select>

            <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-4 py-3 rounded-xl border border-gray-200">
              <MapPin className="h-4 w-4 text-green-600" />
              {locationLoading ? t.farmer.locationDetecting : location ? t.farmer.locationDetected : t.farmer.locationRequired}
            </div>
          </div>

          {/* Equipment Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 bg-gray-100 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : equipment.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {equipment.map((item) => (
                <Link
                  key={item.id}
                  to={`/equipment/${item.id}`}
                  className="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={item.imageUrl || `https://picsum.photos/seed/${item.type}/800/600`}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-green-700 uppercase tracking-wider">
                        {item.type}
                      </span>
                      {item.verified && (
                        <span className="bg-blue-600 px-3 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" /> {t.farmer.verifiedLabel}
                        </span>
                      )}
                      {item.createdAt && (new Date().getTime() - new Date(item.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000) && (
                        <span className="bg-orange-500 px-3 py-1 rounded-full text-xs font-bold text-white">
                          {t.farmer.newLabel}
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-4 right-4 bg-green-600 text-white px-3 py-1 rounded-lg font-bold">
                      {formatCurrency(item.price)}/{t.common[`per${item.priceUnit.charAt(0).toUpperCase() + item.priceUnit.slice(1)}` as keyof typeof t.common]}
                    </div>
                  </div>
                  
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{item.name}</h3>
                      <div className="flex items-center gap-1 text-yellow-500 font-bold">
                        <Star className="h-4 w-4 fill-current" />
                        <span>{item.rating || t.farmer.newLabel}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                      <MapPin className="h-4 w-4" />
                      <span>{item.distance?.toFixed(1)} km away</span>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="text-xs text-gray-400">
                        Owner: <span className="font-medium text-gray-700">{item.ownerName}</span>
                      </div>
                      <span className="text-green-600 font-bold text-sm group-hover:translate-x-1 transition-transform">
                        {t.farmer.bookNow} →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
              <Tractor className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900">{t.farmer.noEquipment}</h3>
              <p className="text-gray-500">Try changing your search filters or location</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.length > 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Equipment</th>
                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Total Price</th>
                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{booking.equipmentName}</div>
                        <div className="text-xs text-gray-500">Owner: {booking.ownerId.substring(0, 8)}...</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{format(new Date(booking.date), "PPP")}</div>
                        <div className="text-xs text-gray-500">{booking.time || "Full day"}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                          booking.status === "pending" && "bg-yellow-100 text-yellow-700",
                          booking.status === "accepted" && "bg-green-100 text-green-700",
                          booking.status === "rejected" && "bg-red-100 text-red-700",
                          booking.status === "completed" && "bg-blue-100 text-blue-700",
                          booking.status === "cancelled" && "bg-gray-100 text-gray-700"
                        )}>
                          {booking.status === "pending" && <Clock className="h-3 w-3" />}
                          {booking.status === "accepted" && <CheckCircle2 className="h-3 w-3" />}
                          {booking.status === "rejected" && <XCircle className="h-3 w-3" />}
                          {t.common[booking.status as keyof typeof t.common]}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900">
                        {formatCurrency(booking.totalPrice)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "text-xs font-bold",
                          booking.paymentStatus === "paid" ? "text-green-600" : "text-yellow-600"
                        )}>
                          {t.common[booking.paymentStatus as keyof typeof t.common]?.toUpperCase() || booking.paymentStatus.toUpperCase()} ({booking.paymentMethod})
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
              <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900">{t.farmer.noBookings}</h3>
              <p className="text-gray-500">Start by searching for equipment to rent</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
