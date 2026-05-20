import { useState } from "react";
import { Toaster } from "sonner";
import { EventList } from "./components/EventList";
import { CreateEvent } from "./components/CreateEvent";
import { EventDetails } from "./components/EventDetails";
import { Analytics } from "./components/Analytics";
import { Calendar, BarChart3, Plus, List } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"events" | "create" | "analytics">("events");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const handleEventCreated = () => {
    setActiveTab("events");
  };

  const handleEventSelect = (eventId: string) => {
    setSelectedEventId(eventId);
  };

  const handleBackToList = () => {
    setSelectedEventId(null);
  };

  return (
    <>
      <Toaster position="top-right" richColors />
      <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">EventHub</h1>
            </div>

            <nav className="flex gap-1">
              <button
                onClick={() => {
                  setActiveTab("events");
                  setSelectedEventId(null);
                }}
                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  activeTab === "events"
                    ? "bg-indigo-100 text-indigo-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <List className="w-4 h-4" />
                Events
              </button>
              <button
                onClick={() => setActiveTab("create")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  activeTab === "create"
                    ? "bg-indigo-100 text-indigo-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Plus className="w-4 h-4" />
                Create Event
              </button>
              <button
                onClick={() => setActiveTab("analytics")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  activeTab === "analytics"
                    ? "bg-indigo-100 text-indigo-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Analytics
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedEventId ? (
          <EventDetails eventId={selectedEventId} onBack={handleBackToList} />
        ) : (
          <>
            {activeTab === "events" && <EventList onEventSelect={handleEventSelect} />}
            {activeTab === "create" && <CreateEvent onEventCreated={handleEventCreated} />}
            {activeTab === "analytics" && <Analytics />}
          </>
        )}
      </main>
    </div>
    </>
  );
}