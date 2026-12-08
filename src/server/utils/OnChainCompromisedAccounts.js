import { api } from '@hiveio/hive-js';

// The on-chain list of compromised and scam accounts is the blacklist of @hive.blog. server.js refreshes it
// periodically; when the API fails, the last good copy stays.
const LIST_ACCOUNT = 'hive.blog';
const ACCOUNT_NAME = /^[a-z][a-z0-9.-]{2,15}$/;

let lastGood = [];

const getBlacklist = () => new Promise((resolve, reject) => {
    api.call(
        'bridge.get_follow_list',
        { observer: LIST_ACCOUNT, follow_type: 'blacklisted' },
        (error, data) => (error ? reject(error) : resolve(data))
    );
});

// eslint-disable-next-line import/prefer-default-export
export async function onChainCompromisedAccounts() {
    try {
        const list = await getBlacklist();
        lastGood = (list || [])
            .map((entry) => String(entry.name).toLowerCase())
            .filter((name) => ACCOUNT_NAME.test(name));
    } catch (error) {
        console.error('Error fetching the on-chain compromised accounts:', error);
    }
    return lastGood;
}
