import CompromisedAccounts from 'app/utils/CompromisedAccounts';

describe('CompromisedAccounts', () => {
    it('lists one account name per entry', () => {
        expect(CompromisedAccounts).toContain('iscrak');
        CompromisedAccounts.forEach((name) => expect(name).toMatch(/^[a-z0-9.-]+$/));
    });
});
