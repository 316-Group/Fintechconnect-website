// /client/app/userdashboard/studio/preview/page.tsx
import type { Metadata } from 'next';
import StudioClient from '../StudioClient';

export const metadata: Metadata = {
  title: 'Prototype preview · FintecConnect',
  description: 'Try the app you designed in the White-label Studio, as a user would.',
};

/** The Studio's Preview in its own tab: just the phone, on black. */
export default function StudioPreviewPage() {
  return <StudioClient previewOnly />;
}
