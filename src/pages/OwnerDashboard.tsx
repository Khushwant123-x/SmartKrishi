import React, { useState, useEffect } from "react";
import { Plus, Tractor, Calendar, CheckCircle2, XCircle, Clock, DollarSign, Trash2, Edit2 } from "lucide-react";
import { equipmentService } from "../services/equipmentService";
import { bookingService } from "../services/bookingService";
import { useAuth } from "../hooks/useAuth";
import { useLocation } from "../hooks/useLocation";
import { useLanguage } from "../contexts/LanguageContext";
import { Equipment, Booking } from "../types";
import { formatCurrency, cn } from "../lib/utils";
import { format } from "date-fns";
import { toast } from "react-hot-toast";

export function OwnerDashboard() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const { location } = useLocation();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"equipment" | "requests">("equipment");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEquipment, setNewEquipment] = useState({
    name: "",
    type: "tractor",
    price: 0,
    priceUnit: "hour",
    condition: "Good",
  });

  useEffect(() => {
    if (profile?.uid) {
      loadData();
    }
  }, [profile?.uid]);

  const loadData = async () => {
    if (!profile?.uid) return;
    try {
      const [eqResults, bkResults] = await Promise.all([
        equipmentService.getOwnerEquipment(profile.uid),
        bookingService.getOwnerBookings(profile.uid)
      ]);
      setEquipment(eqResults);
      setBookings(bkResults);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid || !location) {
      toast.error("Location or profile missing");
      return;
    }

    try {
      await equipmentService.addEquipment({
        ...newEquipment,
        ownerId: profile.uid,
        ownerName: profile.name,
        location: location,
        availability: true,
        type: newEquipment.type as any,
        priceUnit: newEquipment.priceUnit as any,
      });
      toast.success("Equipment added successfully!");
      setShowAddModal(false);
      loadData();
    } catch (error) {
      toast.error("Failed to add equipment");
    }
  };

  const handleStatusUpdate = async (bookingId: string, status: Booking["status"]) => {
    try {
      await bookingService.updateBookingStatus(bookingId, status);
      toast.success(`Booking ${status}`);
      loadData();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDeleteEquipment = async () => {
    if (!deleteId) return;
    try {
      await equipmentService.deleteEquipment(deleteId);
      toast.success("Equipment deleted");
      setDeleteId(null);
      loadData();
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  const totalEarnings = bookings
    .filter(b => b.status === "completed" || b.paymentStatus === "paid")
    .reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t.owner.title}</h1>
          <p className="text-gray-500">{t.owner.subtitle}</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-green-50 px-6 py-3 rounded-2xl border border-green-100 flex items-center gap-3">
            <div className="h-10 w-10 bg-green-600 rounded-xl flex items-center justify-center text-white">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs text-green-700 font-bold uppercase tracking-wider">{t.owner.totalEarnings}</div>
              <div className="text-xl font-black text-green-900">{formatCurrency(totalEarnings)}</div>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-green-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-green-700 transition-all shadow-lg shadow-green-200"
          >
            <Plus className="h-5 w-5" /> {t.owner.addEquipment}
          </button>
        </div>
      </div>

      <div className="flex bg-white p-1 rounded-xl border border-gray-200 shadow-sm mb-8 w-fit">
        <button
          onClick={() => setActiveTab("equipment")}
          className={cn(
            "px-6 py-2 rounded-lg text-sm font-semibold transition-all",
            activeTab === "equipment" ? "bg-green-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700"
          )}
        >
          {t.owner.myEquipmentTab}
        </button>
        <button
          onClick={() => setActiveTab("requests")}
          className={cn(
            "px-6 py-2 rounded-lg text-sm font-semibold transition-all",
            activeTab === "requests" ? "bg-green-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700"
          )}
        >
          {t.owner.requestsTab}
        </button>
      </div>

      {activeTab === "equipment" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {equipment.length > 0 ? (
            equipment.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                <div className="relative h-40">
                  <img
                    src={item.imageUrl || `https://picsum.photos/seed/${item.type}/800/600`}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    {item.createdAt && (new Date().getTime() - new Date(item.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000) && (
                      <span className="bg-orange-500 px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider">
                        New
                      </span>
                    )}
                  </div>
                  <div className="absolute top-3 right-3 flex gap-2">
                    <button className="p-2 bg-white/90 backdrop-blur-sm rounded-lg text-gray-600 hover:text-green-600">
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => setDeleteId(item.id)}
                      className="p-2 bg-white/90 backdrop-blur-sm rounded-lg text-gray-600 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                    <span className={cn(
                      "px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider",
                      item.availability ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    )}>
                      {item.availability ? t.common.available : t.common.busy}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Price: <span className="font-bold text-gray-900">{formatCurrency(item.price)}/{t.common[`per${item.priceUnit.charAt(0).toUpperCase() + item.priceUnit.slice(1)}` as keyof typeof t.common]}</span></span>
                    <span className="text-gray-500">Rating: <span className="font-bold text-yellow-600">★ {item.rating || t.farmer.newLabel}</span></span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
              <Tractor className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900">{t.owner.noEquipment}</h3>
              <p className="text-gray-500">Add your first machine to start earning</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.length > 0 ? (
            bookings.map((booking) => (
              <div key={booking.id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                    <Calendar className="h-8 w-8" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-gray-900">{booking.equipmentName}</div>
                    <div className="text-sm text-gray-500">Farmer: <span className="font-medium text-gray-700">{booking.farmerName}</span></div>
                    <div className="text-xs text-gray-400 mt-1">{format(new Date(booking.date), "PPP")} • {booking.time || "Full day"}</div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <div className="text-xl font-black text-gray-900">{formatCurrency(booking.totalPrice)}</div>
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    booking.status === "pending" && "bg-yellow-100 text-yellow-700",
                    booking.status === "accepted" && "bg-green-100 text-green-700",
                    booking.status === "rejected" && "bg-red-100 text-red-700",
                    booking.status === "completed" && "bg-blue-100 text-blue-700"
                  )}>
                    {t.common[booking.status as keyof typeof t.common]}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {booking.status === "pending" && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(booking.id, "accepted")}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-700 transition-all"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(booking.id, "rejected")}
                        className="bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-50 transition-all"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {booking.status === "accepted" && (
                    <button
                      onClick={() => handleStatusUpdate(booking.id, "completed")}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition-all"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
              <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900">{t.owner.noRequests}</h3>
              <p className="text-gray-500">New booking requests will appear here</p>
            </div>
          )}
        </div>
      )}

      {/* Add Equipment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">{t.owner.addModalTitle}</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleAddEquipment} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">{t.owner.equipmentName}</label>
                <input
                  type="text"
                  required
                  value={newEquipment.name}
                  onChange={(e) => setNewEquipment({ ...newEquipment, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                  placeholder="e.g. John Deere 5050D"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t.owner.type}</label>
                  <select
                    value={newEquipment.type}
                    onChange={(e) => setNewEquipment({ ...newEquipment, type: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none bg-white"
                  >
                    <option value="tractor">Tractor</option>
                    <option value="harvester">Harvester</option>
                    <option value="rotavator">Rotavator</option>
                    <option value="sprayer">Sprayer</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">{t.owner.priceUnit}</label>
                  <select
                    value={newEquipment.priceUnit}
                    onChange={(e) => setNewEquipment({ ...newEquipment, priceUnit: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none bg-white"
                  >
                    <option value="hour">Per Hour</option>
                    <option value="day">Per Day</option>
                    <option value="acre">Per Acre</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">{t.owner.price}</label>
                <input
                  type="number"
                  required
                  value={newEquipment.price}
                  onChange={(e) => setNewEquipment({ ...newEquipment, price: Number(e.target.value) })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                  placeholder="500"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">{t.owner.condition}</label>
                <input
                  type="text"
                  required
                  value={newEquipment.condition}
                  onChange={(e) => setNewEquipment({ ...newEquipment, condition: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                  placeholder="e.g. Excellent, Well maintained"
                />
              </div>
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-green-600 text-white py-4 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100"
                >
                  {t.owner.listButton}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
            <div className="text-center mb-6">
              <div className="h-16 w-16 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 mx-auto mb-4">
                <Trash2 className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Are you sure?</h2>
              <p className="text-gray-500 mt-2">This action cannot be undone. This equipment will be permanently removed.</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteEquipment}
                className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-100"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
