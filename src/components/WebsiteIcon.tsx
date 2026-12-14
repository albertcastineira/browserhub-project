import { Icon } from "@iconify/react";
import LanguageOutlined from "@mui/icons-material/LanguageOutlined";
import {
  siAliexpress, siClaude, siEbay, siEtsy, siFigma, siGithub, siGmail,
  siGooglecalendar, siGoogledocs, siGoogledrive, siGooglesheets, siHandm, siHbo,
  siInstagram, siNetflix, siPinterest, siReddit, siSpotify, siThreads, siTiktok,
  siTwitch, siWikipedia, siWish, siX, siYoutube, siZara,
} from "simple-icons";

const localIcons = [
  ["instagram.com", siInstagram], ["x.com", siX], ["twitter.com", siX],
  ["tiktok.com", siTiktok], ["threads.net", siThreads], ["threads.com", siThreads],
  ["pinterest.com", siPinterest], ["reddit.com", siReddit], ["netflix.com", siNetflix],
  ["spotify.com", siSpotify], ["youtube.com", siYoutube], ["youtu.be", siYoutube],
  ["twitch.tv", siTwitch], ["hbo.com", siHbo], ["claude.ai", siClaude],
  ["mail.google.com", siGmail], ["gmail.com", siGmail], ["drive.google.com", siGoogledrive],
  ["calendar.google.com", siGooglecalendar], ["docs.google.com", siGoogledocs],
  ["sheets.google.com", siGooglesheets], ["figma.com", siFigma], ["ebay.com", siEbay],
  ["aliexpress.com", siAliexpress], ["wish.com", siWish], ["etsy.com", siEtsy],
  ["zara.com", siZara], ["hm.com", siHandm], ["github.com", siGithub], ["wikipedia.org", siWikipedia],
] as const;

const remoteIcons = [
  ["chatgpt.com", "logos:openai-icon"], ["openai.com", "logos:openai-icon"],
  ["amazon.com", "simple-icons:amazon"], ["primevideo.com", "streamline-logos:amazon-prime-video-logo-1"],
] as const;

function matchesDomain(host: string, domain: string) {
  return host === domain || host.endsWith(`.${domain}`);
}

function getIconForHost(host: string) {
  const local = localIcons.find(([domain]) => matchesDomain(host, domain))?.[1];
  if (local) return { body: `<path fill="currentColor" d="${local.path}"/>`, width: 24, height: 24 };

  const remote = remoteIcons.find(([domain]) => matchesDomain(host, domain))?.[1];
  if (remote) return remote;

  const label = host.match(/(?:^|\.)([a-z][a-z0-9-]{0,62})(?:\.(?:co|com|net|org))?\.[a-z]{2,24}\.?$/i)?.[1];
  return label ? `simple-icons:${label.replace(/-/g, "")}` : null;
}

export default function WebsiteIcon({ host }: { host: string }) {
  const icon = getIconForHost(host);
  const multicolor = typeof icon === "string" && icon.startsWith("logos:");

  return (
    <span className="site-tile" aria-hidden="true">
      {icon && <Icon icon={icon} className="site-brand-icon" mode={multicolor ? "mask" : "svg"} height={21} />}
      <LanguageOutlined className="site-icon-fallback" />
    </span>
  );
}
