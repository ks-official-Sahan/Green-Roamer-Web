import type { Metadata } from "next";
import { PageTitle } from "@/components/site/section";
import { WhatsAppForm } from "@/components/site/whatsapp-form";

export const metadata: Metadata = {
  title: "Feedback",
  description:
    "Tell Green Roamer what you liked, what to fix, and where to walk next.",
  alternates: { canonical: "/feedback" },
};

export default function FeedbackPage() {
  return (
    <>
      <PageTitle
        title="Feedback"
        lead="What worked, what didn't, and where we should walk next. It goes straight to us on WhatsApp."
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <WhatsAppForm
            heading="Feedback for Green Roamer"
            submit="Send feedback"
            fields={[
              { name: "rating", label: "How are the films?", type: "rating" },
              {
                name: "kind",
                label: "Feedback on",
                type: "select",
                options: [
                  "A film",
                  "A place to walk next",
                  "This website",
                  "Something else",
                ],
              },
              {
                name: "message",
                label: "Your feedback",
                type: "textarea",
                required: true,
              },
              { name: "name", label: "Your name", autoComplete: "name" },
            ]}
          />
        </div>
      </div>
    </>
  );
}
