export const BADGE_FLAGS = {
  'staff': 'Staff',
  'discord-certified-moderator': 'CertifiedModerator',
  'partner': 'Partner',
  'hypesquad': 'HypeSquadOnlineHouse1', // à préciser selon la maison
  'hypesquad-brilliance': 'HypeSquadOnlineHouse1',
  'hypesquad-bravery': 'HypeSquadOnlineHouse2',
  'hypesquad-balance': 'HypeSquadOnlineHouse3',
  'bug-hunter': 'BugHunterLevel1',
  'bug-hunter-level-2': 'BugHunterLevel2',
  'active-developer': 'ActiveDeveloper',
  'early-verified-bot-developer': 'VerifiedBotDeveloper',
  'early-supporter': 'EarlySupporter',
};

export function hasBadge(user, badgeName) {
  const flag = BADGE_FLAGS[badgeName];
  if (!flag) return false;
  return user.flags?.has(flag) ?? false;
}