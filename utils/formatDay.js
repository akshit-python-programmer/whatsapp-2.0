import moment from "moment";

// Label for the divider above each day's messages, like WhatsApp:
// "Today", "Yesterday", a weekday within the last week, otherwise the date.
const formatDay = (timestamp) => {
  const day = moment(timestamp).startOf("day");
  const today = moment().startOf("day");
  const daysAgo = today.diff(day, "days");

  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  if (daysAgo > 1 && daysAgo < 7) return day.format("dddd");
  return day.format("D MMMM YYYY");
};

export default formatDay;
