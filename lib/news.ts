export type NewsCategory =
  | "Film Release"
  | "Ongoing Project"
  | "Studio Story"
  | "Showcase";

export interface NewsStory {
  id: string;
  category: NewsCategory;
  status: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
  paragraphs: string[];
  details: { label: string; value: string }[];
}

export const NEWS_CATEGORIES: ("All" | NewsCategory)[] = [
  "All",
  "Film Release",
  "Ongoing Project",
  "Studio Story",
  "Showcase",
];

export const NEWS_STORIES: NewsStory[] = [
  {
    id: "new-short-film-release",
    category: "Film Release",
    status: "Now Watching",
    date: "Dec 24, 2026",
    readTime: "4 min read",
    title: "Echoes of Ceylon — Our new short film is now out",
    excerpt:
      "A visual journey blending misty hill-country landscapes, sound design, and handcrafted title sequences made entirely inside Artystry Studio.",
    image: "/images/video-card.jpg",
    paragraphs: [
      "After months of filming, grading, and scoring, our newest short film 'Echoes of Ceylon' is officially live. The piece explores quiet everyday craft—from morning tea mist to hand-inked typography brought to life on screen.",
      "Our motion team combined live-action cinematography with custom kinetic title cards and subtle ambient soundscapes to create a calm, cinematic viewing experience.",
      "Watch for a follow-up breakdown next week where we share our color grading LUT notes, sound layering timeline, and storyboard frames.",
    ],
    details: [
      { label: "Format", value: "Short Film · 4K" },
      { label: "Duration", value: "08 min 40 sec" },
      { label: "Direction", value: "Artystry Motion Lab" },
    ],
  },
  {
    id: "ongoing-ceylon-heritage",
    category: "Ongoing Project",
    status: "In Progress",
    date: "Dec 19, 2026",
    readTime: "3 min read",
    title: "Reimagining heritage tea packaging for a global launch",
    excerpt:
      "A behind-the-scenes look at an ongoing identity and tactile box-packaging project currently taking shape in our studio.",
    image: "/images/brand-card.jpg",
    paragraphs: [
      "We're deep into a full rebrand for a family-owned Ceylon tea house preparing for international shelves. The challenge is honoring classic heritage craft while keeping the shelf presence unmistakably modern.",
      "From gold-foil dieline studies to custom botanical line art, every box is being refined through physical mockups and live lighting tests before heading to press.",
    ],
    details: [
      { label: "Stage", value: "Packaging & Print Tests" },
      { label: "Deliverables", value: "Identity, Boxes, Guide" },
      { label: "Target Launch", value: "Q1 2027" },
    ],
  },
  {
    id: "social-campaign-diary",
    category: "Studio Story",
    status: "Featured",
    date: "Dec 12, 2026",
    readTime: "3 min read",
    title: "How we built a calm, cohesive visual language for social media",
    excerpt:
      "Inside the creative process of designing editorial carousels, motion loops, and quiet photography direction.",
    image: "/images/social-card.jpg",
    paragraphs: [
      "Great social feeds don't have to shout to be remembered. In this story, our design team shares the grid rhythm, typography hierarchy, and warm alabaster palette we lean on across campaigns.",
      "You'll also see how pairing minimal headlines with textured film stills lets brands stand out naturally in busy timelines.",
    ],
    details: [
      { label: "Focus", value: "Art Direction & Motion" },
      { label: "Series", value: "Studio Journal #12" },
    ],
  },
  {
    id: "winter-creative-showcase",
    category: "Showcase",
    status: "New",
    date: "Dec 04, 2026",
    readTime: "2 min read",
    title: "Artystry Winter Visuals: A curated drop of brand moments",
    excerpt:
      "A collection of favorite frames, poster explorations, and unreleased logo experiments from the past quarter.",
    image: "/images/update-thumb.jpg",
    paragraphs: [
      "Every quarter we open our studio archive to share experiments that shaped our bigger releases—sketchbook studies, alternate color tests, and late-night poster drafts.",
      "Browse the highlights for fresh inspiration as you plan your next identity, packaging, or film project.",
    ],
    details: [
      { label: "Items", value: "18 Selected Frames" },
      { label: "Curated By", value: "Artystry Studio Team" },
    ],
  },
  {
    id: "typography-craft-study",
    category: "Ongoing Project",
    status: "In Progress",
    date: "Nov 26, 2026",
    readTime: "4 min read",
    title: "Building expressive display lettering rooted in local script heritage",
    excerpt:
      "An ongoing studio research project exploring rhythm, ink traps, and curve balance across modern editorial typography.",
    image: "/images/hero-bg.jpg",
    paragraphs: [
      "Typography sits at the heart of every memorable brand. Over the past few months, our studio has been sketching custom letterforms inspired by classic woodblock signage and contemporary serif geometry.",
      "Early specimens are already being tested inside packaging headers, title cards, and print posters to see how the strokes hold up at both micro and billboard scale.",
    ],
    details: [
      { label: "Phase", value: "Glyph Refinement" },
      { label: "Team", value: "Artystry Type Desk" },
    ],
  },
  {
    id: "monsoon-film-teaser",
    category: "Film Release",
    status: "Teaser",
    date: "Nov 18, 2026",
    readTime: "2 min read",
    title: "First look: Monsoon Frames, a quiet documentary series",
    excerpt:
      "A three-part visual essay capturing independent makers, ceramicists, and sound artists working through rainy season.",
    image: "/images/video-card.jpg",
    paragraphs: [
      "Monsoon Frames slows down the camera to sit with independent creators across the island during the quietest months of the year.",
      "Each episode runs under five minutes and focuses on tactile sound—clay spinning, paper tearing, brush hitting canvas—paired with minimal narration.",
    ],
    details: [
      { label: "Episodes", value: "3 Short Episodes" },
      { label: "Release Window", value: "Early 2027" },
    ],
  },
  {
    id: "studio-desk-setup",
    category: "Studio Story",
    status: "Behind the Scenes",
    date: "Nov 09, 2026",
    readTime: "3 min read",
    title: "Inside our color, print, and proof review table",
    excerpt:
      "Why we still print physical proofs on matte cotton stock before signing off on any digital brand system.",
    image: "/images/brand-card.jpg",
    paragraphs: [
      "Screens make every color look luminous, yet real brands live on textured paper, glass bottles, and sunlit packaging shelves. That's why every identity leaves our studio only after a physical proof review.",
      "Seeing ink settle into uncoated stock catches contrast and spacing issues early—saving time and giving clients confidence before production.",
    ],
    details: [
      { label: "Stock", value: "300gsm Uncoated Cotton" },
      { label: "Series", value: "Studio Journal #11" },
    ],
  },
];