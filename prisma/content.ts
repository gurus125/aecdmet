/**
 * Website copy from the "AEC DMET Website Strategy & Content Blueprint" (December 2026).
 * Applied once by prisma/seed.ts — and only to fields that are still empty — so nothing an
 * administrator has written is ever overwritten. Everything here stays editable in the admin panel.
 *
 * As the blueprint itself requires, programmes that are proposals rather than established
 * activities are labelled "Proposed — subject to approval". Eligibility, membership categories
 * and fees are deliberately NOT included: the blueprint says they must follow the constitution.
 */

export const CONTENT_MARKER = "content.blueprint.v1";

/** Settings keys ("group.field") → value. Applied only where the setting is missing or blank. */
export const SETTINGS_CONTENT: Record<string, string> = {
  /* ---------------- About ---------------- */
  "about.vision":
    "To unite DMETians across generations and geographies into a respected, connected and supportive fraternity that contributes to professional excellence, mutual welfare and the development of future maritime leaders.",
  "about.mission":
    "To strengthen lifelong relationships among ex-cadets; facilitate mentorship, career development and knowledge exchange; support deserving cadets and alumni in need; celebrate the achievements of the fraternity; and contribute constructively to the development of the alma mater and maritime community.",
  "about.objectives": [
    "Maintain a reliable and verified alumni register, with consent-based profile visibility.",
    "Create structured programmes for scholarships, sponsorship and emergency support.",
    "Connect students and young professionals with experienced alumni mentors.",
    "Promote career opportunities, industry knowledge and ethical business collaboration.",
    "Organise meaningful annual and regional gatherings.",
    "Preserve records, stories, achievements and institutional memories.",
  ].join("\n"),
  "about.associationHistory": `AEC-DMET is built on a shared foundation: the experience of being a DMET cadet and the lifelong relationships formed through that journey. Its alumni have followed diverse paths across the maritime and allied industries — shipping, ship management and ownership, marine engineering, shipbuilding, maritime education and training, technology, logistics, consultancy and entrepreneurship. The association seeks to bring this experience together for mutual support, professional collaboration and the benefit of future generations.

### Our core values

- **Unity** — respect and connection across all eligible batches and professional backgrounds.
- **Integrity** — honest governance, responsible stewardship and clear communication.
- **Service** — a willingness to support cadets, alumni and the wider community.
- **Excellence** — encouraging high standards in engineering, leadership and maritime practice.
- **Inclusiveness** — fair access and respect, regardless of rank, role, geography or financial position.
- **Heritage** — preserving the history, traditions and shared identity of DMETians.

### Our relationship with the institute

AEC-DMET is the association of ex-cadets of DMET, Kolkata — a society registered under the West Bengal Societies Registration Act, 1961. It works alongside the institute, today the IMU Kolkata Campus, its current cadets and the wider maritime community, and speaks only for its own members.`,

  /* ---------------- Membership ---------------- */
  "membership.benefits": [
    "A lifelong connection to the DMET family, across batches, ranks and countries.",
    "Access to the members-only alumni directory, with control over what others can see.",
    "Invitations to DMET Day, the Annual General Meeting, reunions and association events.",
    "Opportunities to mentor cadets and young professionals, and to share your experience.",
    "Association updates, announcements and newsletters.",
    "A part in the association's work for cadets, alumni and the alma mater.",
  ].join("\n"),
  "membership.process": [
    "Read the eligibility criteria on this page (as set by the association's constitution).",
    "Submit the online membership application with your DMET / MERI batch details.",
    "The association verifies your identity and alumni status.",
    "An authorised officer or the committee approves your application, or asks for clarification.",
    "You receive a confirmation by email — and, where applicable, a link to pay the membership fee online.",
    "Activate your member login using the invitation you receive.",
    "Complete your profile and choose your privacy preferences in the member portal.",
  ].join("\n"),

  /* ---------------- Cadet support ---------------- */
  "cadet.details": `### Already delivered

Alumni contributions already reach cadets through **prizes and memorial awards**, sponsorship of the **Technical Paper Meet**, support for the **hackathon** and the students' **college fest** — every rupee is shown in the association's independently audited accounts on the [Finance & Transparency](/finance) page.

### The AEC-DMET Cadet Support Programme

_Proposed — subject to approval by the association._ A coordinated framework for scholarships, sponsorships and welfare assistance, which may include:

- Merit-based scholarships for academic performance or exceptional achievement.
- Need-based educational assistance for students facing financial hardship.
- Course, examination, equipment or learning-resource sponsorship, where approved.
- Hostel or essential living-cost support, subject to policy and available funds.
- Emergency assistance for eligible cadets and alumni facing serious hardship.
- Alma mater support for approved educational infrastructure or training resources.

When programmes open, applicants will review the published rules, submit a secure form with supporting documents, and be assessed by a designated committee against published criteria, with conflict-of-interest checks and a recorded decision. Eligibility, deadlines and selection criteria will be published here, and only aggregate impact will be reported — never private beneficiary details. **Assistance depends on eligibility, verification, committee approval and available funds; submitting a request does not guarantee support.**

### One DMETian – One Mentor

_Proposed programme._ Alumni can volunteer to mentor one or more cadets or young professionals, matched by career interest, experience, location, availability and language. Mentoring may cover:

- Career planning and understanding maritime career pathways.
- CV review, interview preparation and professional communication.
- Guidance on examinations, competency development and further learning.
- Industry orientation and professional ethics.
- The transition between sea-going and shore-based careers.
- Leadership, entrepreneurship and lifelong learning.

Mentors and mentees opt in and agree to basic conduct expectations. Mentoring is voluntary guidance — not a promise of a job, promotion, contract or examination outcome — and no confidential employer or vessel information is shared.

**Share your experience. Guide a future DMETian. Volunteer as a mentor** — [contact the association](/contact).`,

  /* ---------------- History ---------------- */
  "history.extended": `### Preserving our heritage

The association is building an archive of DMET's history — with captions and dates — so that the story of the institute and its cadets is kept for future generations. We welcome:

- Historic photographs and documents.
- Batch memories and reunion records.
- Profiles of notable alumni, shared with their consent.
- Oral-history interviews and written recollections.
- Corrections and additional material for anything published here.

If you have material to share, please [contact the association](/contact).`,
};

/** Membership-page FAQs. Created only if the association has not added any FAQs yet. */
export const FAQS: { question: string; answer: string }[] = [
  {
    question: "Who can become a member of AEC-DMET?",
    answer:
      "Membership is open to eligible ex-cadets of DMET Kolkata, as set out in the association's constitution. Eligibility criteria and membership categories are published on this page once confirmed. If you are unsure whether you are eligible, please contact the association.",
  },
  {
    question: "How do I apply?",
    answer:
      "Complete the online membership application on this page with your personal, batch and professional details. The association reviews every application and will contact you by email.",
  },
  {
    question: "Does submitting the form make me a member?",
    answer:
      "No. Every application is verified and approved by the association first. You will receive a confirmation once your membership is approved.",
  },
  {
    question: "Is there a membership fee?",
    answer:
      "Membership categories and any approved fees are listed on this page once confirmed by the association. Where a fee applies, you will be told how to pay when you apply.",
  },
  {
    question: "Who can see my personal details?",
    answer:
      "Public visitors never see members' contact details. The alumni directory is visible only to signed-in members, and you choose whether you are listed and whether your email and phone number are shown to other members.",
  },
  {
    question: "How do I sign in to the member portal?",
    answer:
      "After your membership is approved, the association sends you an invitation link to set your password. If you forget it later, use “Forgot password” on the member sign-in page.",
  },
  {
    question: "How can I support current cadets?",
    answer:
      "You can volunteer as a mentor, share career guidance or knowledge, or contribute to cadet prizes and support. Please contact the association — every contribution is recorded, audited and reported on the Finance & Transparency page.",
  },
  {
    question: "Can I volunteer at events?",
    answer:
      "Yes — volunteers are always welcome at DMET Day, reunions and other association events. Please contact the association, and register for events on their event pages when registration is open.",
  },
  {
    question: "When is DMET Day?",
    answer: "DMET Day is celebrated every year on 14 December, the association's signature annual gathering.",
  },
  {
    question: "How do I update my details or correct information on the website?",
    answer:
      "Members can update most of their details themselves in the member portal. For changes to your name, designation or membership record, or to correct anything published on the website, please contact the association.",
  },
];
