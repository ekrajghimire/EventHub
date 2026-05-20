import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Ticket,
  CheckCircle,
  Mail,
  Phone,
  User,
  Edit,
  Trash2,
  Share2,
  Printer,
} from "lucide-react";
import { format } from "date-fns";
import { projectId, publicAnonKey } from "../../../utils/supabase/info";
import { toast } from "sonner";
import { EventMarketing } from "./EventMarketing";
import { BadgePrinting } from "./BadgePrinting";

interface Event {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  location: string;
  capacity: number;
  price: number;
  ticketsSold: number;
  attendeesCheckedIn: number;
  category: string;
}

interface Registration {
  id: string;
  eventId: string;
  name: string;
  email: string;
  phone: string;
  ticketType: string;
  registeredAt: string;
  checkedIn: boolean;
  checkedInAt: string | null;
}

interface RegistrationFormData {
  name: string;
  email: string;
  phone: string;
  ticketType: string;
}

interface EventDetailsProps {
  eventId: string;
  onBack: () => void;
}

export function EventDetails({ eventId, onBack }: EventDetailsProps) {
  const [event, setEvent] = useState<Event | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "registrations" | "marketing" | "badges">("details");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<RegistrationFormData>();

  useEffect(() => {
    fetchEventData();
  }, [eventId]);

  const fetchEventData = async () => {
    try {
      const [eventResponse, registrationsResponse] = await Promise.all([
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-755a28eb/events/${eventId}`,
          {
            headers: { Authorization: `Bearer ${publicAnonKey}` },
          }
        ),
        fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-755a28eb/events/${eventId}/registrations`,
          {
            headers: { Authorization: `Bearer ${publicAnonKey}` },
          }
        ),
      ]);

      const eventData = await eventResponse.json();
      const registrationsData = await registrationsResponse.json();

      if (eventData.success) {
        setEvent(eventData.event);
      }

      if (registrationsData.success) {
        setRegistrations(registrationsData.registrations.filter(Boolean));
      }
    } catch (error) {
      console.error("Error fetching event data:", error);
      toast.error("Failed to load event data");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (data: RegistrationFormData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-755a28eb/events/${eventId}/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (result.success) {
        toast.success("Registration successful!");
        reset();
        setShowRegisterForm(false);
        fetchEventData();
      } else {
        toast.error(`Registration failed: ${result.error}`);
      }
    } catch (error) {
      console.error("Error during registration:", error);
      toast.error("An error occurred during registration");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCheckIn = async (registrationId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-755a28eb/registrations/${registrationId}/checkin`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      const result = await response.json();

      if (result.success) {
        toast.success("Attendee checked in successfully!");
        fetchEventData();
      } else {
        toast.error(`Check-in failed: ${result.error}`);
      }
    } catch (error) {
      console.error("Error during check-in:", error);
      toast.error("An error occurred during check-in");
    }
  };

  const handleDeleteEvent = async () => {
    if (!confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-755a28eb/events/${eventId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      const result = await response.json();

      if (result.success) {
        toast.success("Event deleted successfully");
        onBack();
      } else {
        toast.error(`Failed to delete event: ${result.error}`);
      }
    } catch (error) {
      console.error("Error deleting event:", error);
      toast.error("An error occurred while deleting the event");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Event not found</p>
        <button onClick={onBack} className="mt-4 text-indigo-600 hover:text-indigo-700">
          ← Back to Events
        </button>
      </div>
    );
  }

  const checkedInCount = registrations.filter((r) => r.checkedIn).length;
  const checkedInPercentage = registrations.length > 0
    ? Math.round((checkedInCount / registrations.length) * 100)
    : 0;

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Events
      </button>

      {/* Event Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{event.name}</h1>
            <span className="inline-block px-3 py-1 text-sm font-medium bg-indigo-100 text-indigo-700 rounded">
              {event.category}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDeleteEvent}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Event"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        <p className="text-gray-700 mb-6">{event.description}</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Date & Time</p>
              <p className="font-medium text-gray-900">
                {format(new Date(event.date), "MMM dd, yyyy")}
              </p>
              <p className="text-sm text-gray-600">{event.time}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Location</p>
              <p className="font-medium text-gray-900">{event.location}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Ticket className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Tickets Sold</p>
              <p className="font-medium text-gray-900">
                {event.ticketsSold} / {event.capacity || "∞"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Checked In</p>
              <p className="font-medium text-gray-900">
                {event.attendeesCheckedIn} ({checkedInPercentage}%)
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setShowRegisterForm(!showRegisterForm)}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            {showRegisterForm ? "Cancel Registration" : "Register Attendee"}
          </button>
          <div className="text-2xl font-bold text-gray-900">
            {event.price === 0 ? "Free Event" : `$${event.price} per ticket`}
          </div>
        </div>
      </div>

      {/* Registration Form */}
      {showRegisterForm && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Register Attendee</h3>
          <form onSubmit={handleSubmit(handleRegister)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-1" />
                  Full Name *
                </label>
                <input
                  type="text"
                  {...register("name", { required: "Name is required" })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="John Doe"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email *
                </label>
                <input
                  type="email"
                  {...register("email", { required: "Email is required" })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="john@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-1" />
                  Phone *
                </label>
                <input
                  type="tel"
                  {...register("phone", { required: "Phone is required" })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="(123) 456-7890"
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Ticket className="w-4 h-4 inline mr-1" />
                  Ticket Type *
                </label>
                <select
                  {...register("ticketType", { required: "Ticket type is required" })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Select type</option>
                  <option value="General Admission">General Admission</option>
                  <option value="VIP">VIP</option>
                  <option value="Student">Student</option>
                  <option value="Early Bird">Early Bird</option>
                </select>
                {errors.ticketType && (
                  <p className="mt-1 text-sm text-red-600">{errors.ticketType.message}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Registering..." : "Complete Registration"}
            </button>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <div className="flex gap-1 p-2">
            <button
              onClick={() => setActiveTab("details")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === "details"
                  ? "bg-indigo-100 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Event Details
            </button>
            <button
              onClick={() => setActiveTab("registrations")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === "registrations"
                  ? "bg-indigo-100 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Registrations ({registrations.length})
            </button>
            <button
              onClick={() => setActiveTab("marketing")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeTab === "marketing"
                  ? "bg-indigo-100 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Share2 className="w-4 h-4" />
              Marketing
            </button>
            <button
              onClick={() => setActiveTab("badges")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeTab === "badges"
                  ? "bg-indigo-100 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Printer className="w-4 h-4" />
              Badges
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === "details" && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">About This Event</h3>
              <p className="text-gray-700 mb-6">{event.description}</p>

              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Capacity</span>
                  <span className="font-medium text-gray-900">
                    {event.capacity || "Unlimited"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Price</span>
                  <span className="font-medium text-gray-900">
                    {event.price === 0 ? "Free" : `$${event.price}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Available Tickets</span>
                  <span className="font-medium text-gray-900">
                    {event.capacity ? event.capacity - event.ticketsSold : "Unlimited"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "registrations" && (
            <div>
              {registrations.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No registrations yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {registrations.map((registration) => (
                    <div
                      key={registration.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            registration.checkedIn ? "bg-green-100" : "bg-gray-100"
                          }`}>
                            {registration.checkedIn ? (
                              <CheckCircle className="w-6 h-6 text-green-600" />
                            ) : (
                              <User className="w-6 h-6 text-gray-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{registration.name}</p>
                            <p className="text-sm text-gray-600">{registration.email}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            {registration.ticketType}
                          </p>
                          <p className="text-xs text-gray-600">
                            {format(new Date(registration.registeredAt), "MMM dd, yyyy")}
                          </p>
                        </div>

                        {!registration.checkedIn ? (
                          <button
                            onClick={() => handleCheckIn(registration.id)}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                          >
                            Check In
                          </button>
                        ) : (
                          <div className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
                            Checked In
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "marketing" && event && (
            <EventMarketing event={event} />
          )}

          {activeTab === "badges" && event && (
            <BadgePrinting event={event} registrations={registrations} />
          )}
        </div>
      </div>
    </div>
  );
}
