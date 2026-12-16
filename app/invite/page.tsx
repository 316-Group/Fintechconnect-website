import type { Metadata } from "next";
import InviteClient from "./InviteClient";

export const metadata: Metadata = {
  title: "Accept your invitation | FintecConnect",
  robots: { index: false, follow: false },
};

/** Where an invitation email's link lands (/invite/?token=…). */
export default function InvitePage() {
  return <InviteClient />;
}
