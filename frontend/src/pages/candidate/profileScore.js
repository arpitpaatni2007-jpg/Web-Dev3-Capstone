export const profileChecklist = (profile) => [
  { label: "Headline", done: Boolean(profile?.headline) },
  { label: "Location & phone", done: Boolean(profile?.location && profile?.phone) },
  { label: "About you", done: Boolean(profile?.about) },
  { label: "At least 3 skills", done: (profile?.skills?.length || 0) >= 3 },
  { label: "Education", done: (profile?.education?.length || 0) > 0 },
  { label: "CGPA", done: (profile?.cgpa || 0) > 0 },
  { label: "Resume PDF", done: Boolean(profile?.resumeUrl) },
  { label: "Portfolio / GitHub / LinkedIn", done: Boolean(profile?.links?.github || profile?.links?.linkedin || profile?.links?.portfolio) },
];

export const profileScore = (profile) => {
  const list = profileChecklist(profile);
  return Math.round((list.filter((item) => item.done).length / list.length) * 100);
};
