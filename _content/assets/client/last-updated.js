/** Shows the last updated time in the reader's language and time zone, like VitePress. */
const time = document.querySelector(".VPLastUpdated time");
if (time) {
  time.textContent = new Intl.DateTimeFormat(document.documentElement.lang, {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(new Date(time.dateTime));
}
