import CompromisedAccounts, {
    isCompromisedAccount,
    setOnChainCompromisedAccounts,
} from 'app/utils/CompromisedAccounts';

describe('CompromisedAccounts', () => {
    it('lists one account name per entry', () => {
        expect(CompromisedAccounts).toContain('iscrak');
        CompromisedAccounts.forEach((name) => expect(name).toMatch(/^[a-z0-9.-]+$/));
    });

    it('also checks the names of the on-chain list', () => {
        setOnChainCompromisedAccounts(['onchain-only']);
        expect(isCompromisedAccount('onchain-only')).toEqual(true);
        expect(isCompromisedAccount('iscrak')).toEqual(true);
        setOnChainCompromisedAccounts([]);
        expect(isCompromisedAccount('onchain-only')).toEqual(false);
        expect(isCompromisedAccount(undefined)).toEqual(false);
    });
});
