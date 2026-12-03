const checkEligibility = (job, profile) => {
  const jobSkills = job.skills.map((skill) => skill.toLowerCase());
  const mySkills = profile ? profile.skills.map((skill) => skill.toLowerCase()) : [];

  const matchedSkills = job.skills.filter((skill) => mySkills.includes(skill.toLowerCase()));
  const missingSkills = job.skills.filter((skill) => !mySkills.includes(skill.toLowerCase()));
  const skillScore = jobSkills.length ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 100;

  const cgpa = profile ? profile.cgpa || 0 : 0;
  const experience = profile ? profile.experienceYears || 0 : 0;

  const checks = [
    {
      label: "Skills match (at least 50%)",
      passed: skillScore >= 50,
      detail: `${matchedSkills.length} of ${jobSkills.length} required skills`,
    },
    {
      label: `Minimum CGPA ${job.minCgpa}`,
      passed: cgpa >= job.minCgpa,
      detail: `Your CGPA: ${cgpa}`,
    },
    {
      label: `Minimum experience ${job.minExperience} year(s)`,
      passed: experience >= job.minExperience,
      detail: `Your experience: ${experience} year(s)`,
    },
    {
      label: "Resume uploaded",
      passed: Boolean(profile && profile.resumeUrl),
      detail: profile && profile.resumeUrl ? "Resume found in profile" : "Upload a resume in your profile",
    },
  ];

  const passedCount = checks.filter((item) => item.passed).length;
  const score = Math.round((skillScore + (passedCount / checks.length) * 100) / 2);

  return {
    eligible: checks.every((item) => item.passed),
    score,
    skillScore,
    matchedSkills,
    missingSkills,
    checks,
  };
};

module.exports = checkEligibility;
