// for answering "what's the current date/time" style questions
// instantly using JS's built-in Date, instead of spending
// a web search call (or even an LLM call) on something this cheap

export const datetimeAgent = async (state) => {
  const now = new Date();

  // the IANA zone the server is actually running in (e.g. "Asia/Kolkata")
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const formatted = now.toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZoneName: "short",
  });

  return {
    ...state,
    response: `🕒 **Current Date & Time**\n\n${formatted}\n\n_(server timezone: ${timeZone})_`,
  };
};
