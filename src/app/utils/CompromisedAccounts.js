/**
 * Accounts that are compromised or run by scammers. Their profile shows a note why and its website as plain
 * text, their memos are hidden behind a warning, and transfers to them are refused.
 *
 * The same list as hive/condenser's src/app/utils/CompromisedAccounts.js: change both together.
 * One account per line. Remove the line once the account is recovered or no longer a threat.
 */
const list = `
airdrop-notice
airdrop.notice
airdroprewards
bemybaby
bunker.hive
communityrewards
daimusic95
danielito19
der.prophet
dianypds
dreeyorr
grecki-bazar-ewy
hellene8
hive-notice
hive-reward
hive.airdrop
hive.airdrops
hive.blog.reward
hive.notice
hiveblock.reward
iscrak
jessica-khol
juwel2018
karenb54
kcd
king.saviour
laestacion
loyalty.reward
mencho
paul.robert
smogg
sps.airdrop
sps.rewards
stefany0720
wahacoce
`
    .trim()
    .split('\n');

export default list;
