import { useState } from "react";
import { useForm } from "react-hook-form";
import { Mail, Share2, Facebook, Twitter, Linkedin, Link2, Copy, Check } from "lucide-react";
import { toast } from "sonner";

interface Event {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  location: string;
}

interface EmailFormData {
  recipients: string;
  subject: string;
  message: string;
}

interface EventMarketingProps {
  event: Event;
}

export function EventMarketing({ event }: EventMarketingProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset } = useForm<EmailFormData>({
    defaultValues: {
      subject: `You're invited: ${event.name}`,
      message: `Hi there!\n\nYou're invited to ${event.name}!\n\nDate: ${new Date(event.date).toLocaleDateString()} at ${event.time}\nLocation: ${event.location}\n\n${event.description}\n\nWe hope to see you there!`,
    }
  });

  const eventUrl = `${window.location.origin}?event=${event.id}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(eventUrl);
      setCopiedLink(true);
      toast.success("Event link copied to clipboard!");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  const handleShareSocial = (platform: string) => {
    const text = `Check out ${event.name}!`;
    const encodedUrl = encodeURIComponent(eventUrl);
    const encodedText = encodeURIComponent(text);

    let shareUrl = "";
    switch (platform) {
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
        break;
      case "linkedin":
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, "_blank", "width=600,height=400");
    }
  };

  const handleSendEmail = async (data: EmailFormData) => {
    setIsSending(true);
    try {
      // In a real app, this would send to your backend
      const recipients = data.recipients.split(/[,;\n]/).map(email => email.trim()).filter(Boolean);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast.success(`Email invitations queued for ${recipients.length} recipient(s)!`);
      reset();
    } catch (error) {
      toast.error("Failed to send email invitations");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Share Event</h3>

        {/* Copy Link */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Link
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={eventUrl}
              readOnly
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700"
            />
            <button
              onClick={handleCopyLink}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Social Sharing */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Share on Social Media
          </label>
          <div className="flex gap-3">
            <button
              onClick={() => handleShareSocial("facebook")}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <Facebook className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-gray-700">Facebook</span>
            </button>
            <button
              onClick={() => handleShareSocial("twitter")}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <Twitter className="w-5 h-5 text-sky-500" />
              <span className="font-medium text-gray-700">Twitter</span>
            </button>
            <button
              onClick={() => handleShareSocial("linkedin")}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <Linkedin className="w-5 h-5 text-blue-700" />
              <span className="font-medium text-gray-700">LinkedIn</span>
            </button>
          </div>
        </div>
      </div>

      {/* Email Invitations */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Send Email Invitations</h3>
        <form onSubmit={handleSubmit(handleSendEmail)} className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="w-4 h-4 inline mr-1" />
                Recipients (comma or line separated)
              </label>
              <textarea
                {...register("recipients", { required: "At least one recipient is required" })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="john@example.com, jane@example.com"
              />
              {errors.recipients && (
                <p className="mt-1 text-sm text-red-600">{errors.recipients.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject
              </label>
              <input
                type="text"
                {...register("subject", { required: "Subject is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              {errors.subject && (
                <p className="mt-1 text-sm text-red-600">{errors.subject.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message
              </label>
              <textarea
                {...register("message", { required: "Message is required" })}
                rows={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              {errors.message && (
                <p className="mt-1 text-sm text-red-600">{errors.message.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="w-full px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" />
              {isSending ? "Sending..." : "Send Invitations"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
