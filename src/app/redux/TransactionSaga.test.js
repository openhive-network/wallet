/* global describe, it */

import {
    call, all, takeEvery
} from 'redux-saga/effects';
import { api, broadcast } from '@hiveio/hive-js';
import { cloneableGenerator } from 'redux-saga/utils';
import * as transactionActions from 'app/redux/TransactionReducer';
import { PrivateKey } from '@hiveio/hive-js/lib/auth/ecc';
import tt from 'counterpart';

import { configure } from 'enzyme';
import Adapter from 'enzyme-adapter-react-15';
import {
    createPatch,
    recoverAccount,
    preBroadcast_transfer,
    transactionWatches,
    broadcastOperation,
    updateAuthorities,
} from './TransactionSaga';

configure({ adapter: new Adapter() });

const operation = {
    type: 'comment',
    author: 'Alice',
    body:
        "The Body is a pretty long chunck of text that represents the user's voice, it seems they have much to say, and this is one place where they can do that.",
    category: 'hi',
    json_metadata: {
        tags: ['hi'],
        app: 'steemit/0.1',
        format: 'markdown',
    },
    parent_author: 'candide',
    parent_permlink: 'cool',
    title: 'test',
    __config: {},
    errorCallback: () => '',
    successCallback: () => '',
    memo: '#testing',
};

describe('TransactionSaga', () => {
    describe('watch user actions and trigger appropriate saga', () => {
        const gen = transactionWatches;
        it('should call the broadcastOperation saga with every transactionActions.BROADCAST_OPERATION action', () => {
            expect(gen).toEqual([
                takeEvery(
                    transactionActions.BROADCAST_OPERATION,
                    broadcastOperation
                ),
                takeEvery(
                    transactionActions.UPDATE_AUTHORITIES,
                    updateAuthorities
                ),
                takeEvery(transactionActions.RECOVER_ACCOUNT, recoverAccount),
            ]);
        });
    });

    describe('recoverAccount', () => {
        const gen = cloneableGenerator(recoverAccount)({
            payload: {
                account_to_recover: 'one',
                old_password: 'two34567',
                new_password: 'two34567',
                onError: () => 'error!',
                onSuccess: () => 'success!',
            },
        });
        it('should call getAccountsAsync with account_to_recover username as argument', () => {
            const actual = gen.next([{ id: 123, name: 'one' }]).value;
            const mockCall = call([api, api.getAccountsAsync], ['one']);
            expect(actual).toEqual(mockCall);
        });
        it('should call sendAsync with recover_account operation', () => {
            const actual = gen.next([{ id: 123, name: 'one' }]).value;
            const mockCall = broadcast.sendAsync(
                {
                    extensions: [],
                    operations: [
                        [
                            'recover_account',
                            {
                                account_to_recover: 'one',
                                new_owner_authority: 'idk',
                                recent_owner_authority: 'something',
                            },
                        ],
                    ],
                },
                ['123', '345']
            );
            expect(actual).toEqual(mockCall);
        });
        it('should call sendAsync with account_update operation', () => {
            const actual = gen.next().value;
            const mockCall = broadcast.sendAsync(
                {
                    extensions: [],
                    operations: [
                        [
                            'account_update',
                            {
                                account_to_recover: 'one',
                                new_owner_authority: 'idk',
                                recent_owner_authority: 'something',

                                account: 'one',
                                active: {
                                    weight_threshold: 1,
                                    account_auths: [],
                                    key_auths: [['newactive', 1]],
                                },
                                posting: {
                                    weight_threshold: 1,
                                    account_auths: [],
                                    key_auths: [['newposting', 1]],
                                },
                                memo_key: 'newmemo',
                            },
                        ],
                    ],
                },
                ['newownerprivate']
            );
            expect(actual).toEqual(mockCall);
        });
        it('should call getWithdrawRoutes with account name and outgoing as parameters', () => {
            const noAutoVests = gen.clone();
            const actual = noAutoVests.next().value;
            const mockCall = call(
                [api, api.getWithdrawRoutes],
                ['one', 'outgoing']
            );
            expect(actual).toEqual(mockCall);
            const { done } = noAutoVests.next();
            expect(done).toBe(true);
        });
        it('should call getWithdrawRoutes with account name and outgoing as parameters, and be done if none are found', () => {
            const noAutoVests = gen.clone();
            const actual = noAutoVests.next().value;
            const mockCall = call(
                [api, api.getWithdrawRoutes],
                ['one', 'outgoing']
            );
            expect(actual).toEqual(mockCall);
            const { done } = noAutoVests.next();
            expect(done).toBe(true);
        });
        it('should call getWithdrawRoutes with account name and outgoing as parameters, and reset all outgoing auto vesting routes to 0.', () => {
            const withAutoVests = gen.clone();
            withAutoVests.next([{ from_account: 'one', to_account: 'two' }])
                .value;
            const actual = withAutoVests.next([
                { from_account: 'one', to_account: 'two' },
            ]).value;
            const mockCall = all([
                call(
                    [broadcast, broadcast.setWithdrawVestingRoute],
                    [
                        'STM7UbRctdfcdBU6rMBEX5yPjWaR68xmq6buCkotR7RVEJHYWt1Jb',
                        'one',
                        'two',
                        0,
                        true,
                    ]
                ),
            ]);
            expect(actual).toEqual(mockCall);
        });
    });

    describe('createPatch', () => {
        it('should return undefined if empty arguments are passed', () => {
            const actual = createPatch('', '');
            expect(actual).toEqual(undefined);
        });
        it('should return the patch that reconciles two different strings', () => {
            const testString = 'there is something interesting going on here that I do not fully understand it is seemingly complex but it is actually quite simple';
            const actual = createPatch(testString, testString + 'ILU');
            expect(actual).toEqual(
                '@@ -120,12 +120,15 @@\n quite simple\n+ILU\n'
            );
        });
    });

    describe('preBroadcast_transfer', () => {
        const operationSansMemo = {
            ...operation,
            memo: undefined,
        };
        const arg = { operation: operationSansMemo };
        it('should return select object if it has a memo attribute with string value starting with #', () => {
            const genR = preBroadcast_transfer({ operation });
            const actual = genR.next().value;
            expect(Object.keys(actual)).toEqual(['@@redux-saga/IO', 'SELECT']);
        });
        it('should return the operation unchanged if it has no memo attribute', () => {
            const gen = preBroadcast_transfer(arg);
            const actual = gen.next().value;
            expect(actual).toEqual(operationSansMemo);
        });
    });
});

describe('updateAuthorities (password change)', () => {
    const accountName = 'alice';
    const oldPassword = 'P5oldmasterpassword';
    const newWif = PrivateKey.fromSeed('new master password').toWif();
    function newKey(role) {
        return PrivateKey.fromSeed(`${accountName}${role}${newWif}`).toWif();
    }
    function pub(wif) {
        return PrivateKey.fromWif(wif).toPublicKey().toString();
    }
    function oldPub(role) {
        return PrivateKey.fromSeed(`${accountName}${role}${oldPassword}`)
            .toPublicKey()
            .toString();
    }
    const auths = ['owner', 'active', 'posting', 'memo'].map((authType) => ({
        authType,
        oldAuth: oldPassword,
        newAuth: newKey(authType),
    }));
    const authority = (role, extra = {}) => ({
        weight_threshold: 1,
        account_auths: [],
        key_auths: [[oldPub(role), 1]],
        ...extra,
    });
    const nodeAccount = (overrides = {}) => ({
        name: accountName,
        owner: authority('owner'),
        active: authority('active'),
        posting: authority('posting'),
        memo_key: oldPub('memo'),
        json_metadata: '{"profile":{"website":"https://node.example"}}',
        ...overrides,
    });
    const run = (account) => {
        const onError = jest.fn();
        const gen = updateAuthorities({
            payload: {
                accountName,
                signingKey: null,
                auths,
                onSuccess: () => {},
                onError,
            },
        });
        expect(gen.next().value).toEqual(
            call([api, api.getAccountsAsync], [accountName])
        );
        return { step: gen.next([account]), onError };
    };

    it('refuses when the owner authority lists an account', () => {
        const { step, onError } = run(
            nodeAccount({
                owner: authority('owner', { account_auths: [['mallory', 1]] }),
            })
        );
        expect(step.done).toBe(true);
        expect(onError).toHaveBeenCalledWith(tt('g.password_change_refused'));
    });

    it('refuses when the active authority lists an account', () => {
        const { step, onError } = run(
            nodeAccount({
                active: authority('active', { account_auths: [['mallory', 1]] }),
            })
        );
        expect(step.done).toBe(true);
        expect(onError).toHaveBeenCalledWith(tt('g.password_change_refused'));
    });

    it('refuses a threshold other than 1', () => {
        [
            { owner: authority('owner', { weight_threshold: 2 }) },
            { active: authority('active', { weight_threshold: 0 }) },
            { posting: authority('posting', { weight_threshold: 0 }) },
        ].forEach((overrides) => {
            const { step, onError } = run(nodeAccount(overrides));
            expect(step.done).toBe(true);
            expect(onError).toHaveBeenCalledWith(
                tt('g.password_change_refused')
            );
        });
    });

    it('signs only the new keys, drops posting accounts and leaves the metadata alone', () => {
        const { step, onError } = run(
            nodeAccount({
                owner: authority('owner', {
                    key_auths: [[oldPub('owner'), 1], [oldPub('memo'), 1]],
                }),
                posting: authority('posting', {
                    account_auths: [['some.app', 1]],
                }),
            })
        );
        expect(onError).not.toHaveBeenCalled();
        const only = (role) => ({
            weight_threshold: 1,
            account_auths: [],
            key_auths: [[pub(newKey(role)), 1]],
        });
        expect(step.value).toEqual(
            call(broadcastOperation, {
                payload: expect.objectContaining({
                    type: 'account_update',
                    operation: {
                        account: accountName,
                        owner: only('owner'),
                        active: only('active'),
                        posting: only('posting'),
                        memo: undefined,
                        memo_key: pub(newKey('memo')),
                        json_metadata: '',
                    },
                }),
            })
        );
    });
});
