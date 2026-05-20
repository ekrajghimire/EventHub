import { useState, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Printer, Download, User, Building2, Ticket } from "lucide-react";
import { toast } from "sonner";

interface Registration {
  id: string;
  name: string;
  email: string;
  phone: string;
  ticketType: string;
  eventId: string;
}

interface Event {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
}

interface BadgePrintingProps {
  event: Event;
  registrations: Registration[];
}

export function BadgePrinting({ event, registrations }: BadgePrintingProps) {
  const [selectedRegistrations, setSelectedRegistrations] = useState<Set<string>>(new Set());
  const [previewMode, setPreviewMode] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const handleSelectAll = () => {
    if (selectedRegistrations.size === registrations.length) {
      setSelectedRegistrations(new Set());
    } else {
      setSelectedRegistrations(new Set(registrations.map(r => r.id)));
    }
  };

  const handleToggleRegistration = (id: string) => {
    const newSet = new Set(selectedRegistrations);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedRegistrations(newSet);
  };

  const handlePrint = () => {
    if (selectedRegistrations.size === 0) {
      toast.error("Please select at least one attendee");
      return;
    }

    setPreviewMode(true);
    setTimeout(() => {
      window.print();
      setPreviewMode(false);
    }, 100);
  };

  const handleDownloadBadges = () => {
    if (selectedRegistrations.size === 0) {
      toast.error("Please select at least one attendee");
      return;
    }

    toast.success(`Preparing ${selectedRegistrations.size} badge(s) for download...`);
  };

  const selectedRegistrationsList = registrations.filter(r => selectedRegistrations.has(r.id));

  return (
    <div>
      {!previewMode ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Badge Printing</h3>
            <div className="flex gap-2">
              <button
                onClick={handleDownloadBadges}
                disabled={selectedRegistrations.size === 0}
                className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </button>
              <button
                onClick={handlePrint}
                disabled={selectedRegistrations.size === 0}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print Badges ({selectedRegistrations.size})
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedRegistrations.size === registrations.length && registrations.length > 0}
                  onChange={handleSelectAll}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <span className="text-sm font-medium text-gray-700">
                  Select All ({registrations.length})
                </span>
              </label>
            </div>

            <div className="divide-y divide-gray-200">
              {registrations.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No registrations available for badge printing
                </div>
              ) : (
                registrations.map((registration) => (
                  <label
                    key={registration.id}
                    className="flex items-center gap-4 p-4 hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedRegistrations.has(registration.id)}
                      onChange={() => handleToggleRegistration(registration.id)}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{registration.name}</p>
                      <p className="text-sm text-gray-600">{registration.email}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded">
                        {registration.ticketType}
                      </span>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Badge Preview */}
          {selectedRegistrations.size > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-md font-semibold text-gray-900 mb-4">Preview</h4>
              <div className="flex gap-4 overflow-x-auto pb-4">
                {selectedRegistrationsList.slice(0, 3).map((registration) => (
                  <div key={registration.id} className="flex-shrink-0">
                    <Badge event={event} registration={registration} />
                  </div>
                ))}
                {selectedRegistrations.size > 3 && (
                  <div className="flex items-center justify-center w-64 h-96 border-2 border-dashed border-gray-300 rounded-lg">
                    <p className="text-gray-500">
                      +{selectedRegistrations.size - 3} more
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div ref={printRef} className="print-badges">
          <style>{`
            @media print {
              body * {
                visibility: hidden;
              }
              .print-badges, .print-badges * {
                visibility: visible;
              }
              .print-badges {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
              }
              .badge-container {
                page-break-after: always;
                page-break-inside: avoid;
              }
            }
          `}</style>
          <div className="grid grid-cols-2 gap-8 p-8">
            {selectedRegistrationsList.map((registration) => (
              <div key={registration.id} className="badge-container">
                <Badge event={event} registration={registration} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Badge({ event, registration }: { event: Event; registration: Registration }) {
  return (
    <div className="w-64 h-96 border-2 border-gray-300 rounded-lg overflow-hidden bg-white shadow-lg">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 text-center">
        <Building2 className="w-8 h-8 mx-auto mb-2" />
        <h3 className="font-bold text-sm">{event.name}</h3>
        <p className="text-xs opacity-90 mt-1">
          {new Date(event.date).toLocaleDateString()}
        </p>
      </div>

      {/* QR Code */}
      <div className="flex items-center justify-center py-6 bg-white">
        <QRCodeSVG
          value={registration.id}
          size={120}
          level="H"
          includeMargin={true}
        />
      </div>

      {/* Attendee Info */}
      <div className="px-4 py-3 space-y-2">
        <div className="text-center border-b border-gray-200 pb-3 mb-3">
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <User className="w-8 h-8 text-indigo-600" />
          </div>
          <h4 className="font-bold text-gray-900 text-lg leading-tight">
            {registration.name}
          </h4>
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex items-start gap-2">
            <Ticket className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
            <span className="text-gray-600 break-all">{registration.ticketType}</span>
          </div>
          <div className="flex items-start gap-2">
            <User className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
            <span className="text-gray-600 break-all">{registration.email}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-0 w-full bg-gray-100 text-center py-2 text-xs text-gray-500">
        Scan QR code at check-in
      </div>
    </div>
  );
}
