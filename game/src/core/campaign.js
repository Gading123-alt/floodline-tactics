// campaign.js — mission unlocks and stars, kept in memory and localStorage when allowed.
import { MISSIONS } from "../data/missions.js";

const STORAGE_KEY = "floodline-tactics-campaign-v1";
export function loadCampaign() {
  const fresh = { unlocked: 1, stars: {}, victories: 0 };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...fresh, ...JSON.parse(raw) };
  } catch (err) { /* storage may be unavailable; memory-only campaign is fine */ }
  return fresh;
}
export function saveCampaign(campaign) {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(campaign)); } catch (err) { /* ignore */ }
}
export function recordVictory(campaign, missionId, stars) {
  campaign.victories += 1;
  campaign.stars[missionId] = Math.max(campaign.stars[missionId] || 0, stars);
  campaign.unlocked = Math.min(MISSIONS.length, Math.max(campaign.unlocked, missionId + 1));
  saveCampaign(campaign);
  return campaign;
}
export function totalStars(campaign) {
  return Object.values(campaign.stars).reduce((sum, n) => sum + n, 0);
}
export function isMissionUnlocked(campaign, missionId) { return missionId <= campaign.unlocked; }
