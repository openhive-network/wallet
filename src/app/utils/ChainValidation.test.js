import { validate_account_name_with_memo } from 'app/utils/ChainValidation';

describe('validate_account_name_with_memo', () => {
    it('refuses a transfer to a compromised account', () => {
        expect(validate_account_name_with_memo('iscrak', 'hello')).toContain('chainvalidation_js.compromised_account');
        expect(validate_account_name_with_memo('iscrak', '')).toContain('chainvalidation_js.compromised_account');
    });

    it('accepts a transfer to another account', () => {
        expect(validate_account_name_with_memo('alice', '')).toBeNull();
    });
});
