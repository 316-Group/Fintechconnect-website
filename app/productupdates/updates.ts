import type { LucideIcon } from "lucide-react";
import {
  Blocks, Cable, LayoutTemplate, Moon, Network, Palette, PlayCircle, Puzzle, Sparkles, Users, Workflow,
} from "lucide-react";

/**
 * The Product Updates page's content. Add a release at the top of UPDATES; the page groups
 * them by month, newest first, and the Product filter lists every product used here.
 *
 * Images: put the file in public/productupdates/ and set `image` to its path, e.g.
 * "/productupdates/marketplace.png". Until then the card shows a placeholder with `icon`.
 */

export type ProductArea =
  | "Marketplace"
  | "Workspace"
  | "AI Co-Creator"
  | "Connectors"
  | "Project Builder"
  | "White Label Studio";

export type ProductUpdate = {
  /** Used for the card's anchor (#id) and React keys. */
  id: string;
  /** Release date, YYYY-MM-DD. */
  date: string;
  title: string;
  description: string;
  /** The chip under the description. */
  tag: string;
  product: ProductArea;
  /** The heading inside the image panel. */
  imageTitle: string;
  /** Path under public/, e.g. "/productupdates/dark-mode.png". Empty shows the placeholder. */
  image: string;
  icon: LucideIcon;
};

export const UPDATES: ProductUpdate[] = [
  {
    id: "module-marketplace",
    date: "2026-11-26",
    title: "Introducing the Module Marketplace",
    description:
      "Explore the Module Marketplace, where you can discover the building blocks of your fintech platform. From core banking capabilities to treasury management and ledger infrastructure.",
    tag: "Module Marketplace",
    product: "Marketplace",
    imageTitle: "Marketplace module",
    image: "/productupdates/marketplace module.png",
    icon: Blocks,
  },
  {
    id: "dark-mode",
    date: "2026-11-23",
    title: "Dark Mode Is Here",
    description:
      "A more comfortable viewing experience is now available. Explore FintecConnect in dark mode with an updated interface designed for a seamless experience across your workspace.",
    tag: "Dark Mode",
    product: "Workspace",
    imageTitle: "Dark Mode",
    image: "/productupdates/darkmode.png",
    icon: Moon,
  },
  {
    id: "ai-co-creator",
    date: "2026-11-14",
    title: "Introducing the AI Co-Creator",
    description:
      "Turn your fintech ideas into reality with our AI Co-Creator. Describe your vision, define your platform requirements, and let AI help you generate tailored fintech experiences faster.",
    tag: "AI Co-Creator",
    product: "AI Co-Creator",
    imageTitle: "AI Co-Creator",
    image: "/productupdates/AI Copilot.png",
    icon: Sparkles,
  },
  {
    id: "connectors-integrators",
    date: "2026-11-14",
    title: "Introducing Connectors & Integrators",
    description:
      "Connect your fintech ecosystem with Connectors. Explore integrations that help bring essential financial services and third-party capabilities into your platform.",
    tag: "Connectors & Integrations",
    product: "Connectors",
    imageTitle: "Connectors & Integrators",
    image: "/productupdates/integrators.png",
    icon: Cable,
  },
  {
    id: "project-builder",
    date: "2026-11-12",
    title: "Meet the Project Builder",
    description:
      "Build your fintech projects with the Project Builder. Bring your ideas, platform requirements, and preferred architecture together in one streamlined workspace.",
    tag: "Project Builder",
    product: "Project Builder",
    imageTitle: "Project Builder",
    image: "/productupdates/projectbuilder.png",
    icon: Network,
  },
  {
    id: "teams-access",
    date: "2026-11-11",
    title: "Introducing Teams & Access Management",
    description:
      "Collaborate more effectively with Teams & Access. Organize your team and manage access to your FintecConnect workspace with greater control.",
    tag: "Team & Access",
    product: "Workspace",
    imageTitle: "Teams & Access",
    image: "/productupdates/teamsaccess.png",
    icon: Users,
  },
  {
    id: "plugins",
    date: "2026-11-11",
    title: "Introducing Plugins",
    description:
      "Extend your FintecConnect experience with plugins. Discover new ways to connect tools, expand platform capabilities, and support your fintech operations.",
    tag: "Plugins",
    product: "White Label Studio",
    imageTitle: "Plugins",
    image: "/productupdates/plugins.png",
    icon: Puzzle,
  },
  {
    id: "studio-workflow",
    date: "2026-11-10",
    title: "A Smarter Workflow for White Label Studio",
    description:
      "Introducing the White Label Studio workflow. Navigate the customization process more easily, from setting up your platform to shaping your preferred fintech experience.",
    tag: "Studio Workflow",
    product: "White Label Studio",
    imageTitle: "White Label Studio",
    image: "/productupdates/whitelabelstudio.png",
    icon: Workflow,
  },
  {
    id: "studio-prototype",
    date: "2026-11-09",
    title: "Bringing the White Label Studio to Life",
    description:
      "Get a closer look at the White Label Studio prototype. Explore the interactive experience and see how fintech platforms can be customized before implementation.",
    tag: "Studio Prototype",
    product: "White Label Studio",
    imageTitle: "White Label Studio",
    image: "/productupdates/whitelabelstudio.png",
    icon: PlayCircle,
  },
  {
    id: "studio-design",
    date: "2026-11-08",
    title: "Introducing the White Label Studio Design Section",
    description:
      "Explore the White Label Studio design experience. Discover how to customize your fintech platform's appearance, structure, and branding to match your business identity.",
    tag: "White-label studio",
    product: "White Label Studio",
    imageTitle: "White Label Studio",
    image: "/productupdates/whitelabelstudio.png",
    icon: Palette,
  },
];

/** The cards in the hero carousel. */
export type FeaturedUpdate = {
  id: string;
  title: string;
  description: string;
  /** The timeline entry the card opens, if any. */
  updateId?: string;
} & (
  /** The Connect section's ecosystem diagram on blue. */
  | { art: "diagram" }
  /** A picture under public/. Empty shows the placeholder. */
  | { art: "image"; image: string; icon: LucideIcon }
);

export const FEATURED: FeaturedUpdate[] = [
  {
    id: "featured-ai-co-creator",
    title: "AI Co-Creator",
    description:
      "Turn your fintech ideas into reality with our AI Co-Creator. Describe your vision, define your platform requirements, and let AI help you generate tailored fintech experiences faster.",
    updateId: "ai-co-creator",
    art: "image",
    image: "/productupdates/aicopilot.png",
    icon: Sparkles,
  },
  {
    id: "featured-templates",
    title: "What’s new",
    description:
      "Explore our growing library of templates, regularly updated with fresh designs and new possibilities to help you bring your fintech ideas to life.",
    art: "image",
    image: "/productupdates/whatsnew.png",
    icon: LayoutTemplate,
  },
  {
    id: "featured-project-builder",
    title: "Project Builder",
    description:
      "Build your fintech projects with the Project Builder. Bring your ideas, platform requirements, and preferred architecture together in one streamlined workspace.",
    updateId: "project-builder",
    art: "image",
    image: "/productupdates/projectbuilderimg.png",
    icon: Workflow,
  },
];
