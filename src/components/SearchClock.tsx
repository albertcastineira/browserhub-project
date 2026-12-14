import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../i18n/language";
import type { ClockPreferences } from "../domain/clockPreferences";

const timeFormatters = {
  "12h": new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hourCycle: "h12" }),
  "24h": new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
};

export default function SearchClock({ timeFormat, dateFormat }: ClockPreferences) {
  const { language } = useLanguage();
  const [now, setNow] = useState(() => new Date());
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(language, { year: "numeric", month: "long", day: "numeric" }),
    [language],
  );

  useEffect(() => {
    let timer: number;
    function tick() {
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(tick, 60_000 - (current.getTime() % 60_000));
    }

    function refresh() {
      window.clearTimeout(timer);
      tick();
    }

    tick();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return (
    <time className="search-clock" dateTime={now.toISOString()}>
      <span className="search-clock-time">{timeFormatters[timeFormat].format(now)}</span>
      <span className="search-clock-date">{dateFormat === "long" ? dateFormatter.format(now) : numericDate(now, dateFormat)}</span>
    </time>
  );
}

function numericDate(date: Date, format: Exclude<ClockPreferences["dateFormat"], "long">) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  if (format === "ymd") return `${year}-${month}-${day}`;
  return format === "dmy" ? `${day}/${month}/${year}` : `${month}/${day}/${year}`;
}
