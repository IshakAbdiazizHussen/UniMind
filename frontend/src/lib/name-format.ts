export function formatInstructorName(rawName: string): string {
  const name = rawName.trim();
  if (!name) return "Prof. Instructor";
  const lower = name.toLowerCase();
  if (
    lower.startsWith("prof.") ||
    lower.startsWith("prof ") ||
    lower.startsWith("mr.") ||
    lower.startsWith("mr ") ||
    lower.startsWith("dr.") ||
    lower.startsWith("dr ")
  ) {
    return name;
  }
  return `Prof. ${name}`;
}
