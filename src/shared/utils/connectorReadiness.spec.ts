import { isConnectorReady, isWagmiConnectionReady } from './connectorReadiness';

describe('connectorReadiness', () => {
  const readyConnector = {
    getAccounts: () => Promise.resolve([]),
    getChainId: () => Promise.resolve(137),
  };

  it('rejects connectors missing wallet methods', () => {
    expect(isConnectorReady(null)).toBe(false);
    expect(isConnectorReady(undefined)).toBe(false);
    expect(isConnectorReady({ getChainId: () => 137 })).toBe(false);
    expect(isConnectorReady({ getAccounts: () => [] })).toBe(false);
    expect(isConnectorReady(readyConnector)).toBe(true);
  });

  it('does not use a connection while wagmi is still reconnecting', () => {
    expect(
      isWagmiConnectionReady({ isConnected: true, isReconnecting: true, connector: readyConnector }),
    ).toBe(false);
  });

  it('does not use a persisted placeholder connector', () => {
    expect(
      isWagmiConnectionReady({
        isConnected: true,
        isReconnecting: false,
        connector: { id: 'injected', name: 'Injected', type: 'injected', uid: 'abc' },
      }),
    ).toBe(false);
  });

  it('allows signing only after reconnection settled with a real connector', () => {
    expect(
      isWagmiConnectionReady({ isConnected: true, isReconnecting: false, connector: readyConnector }),
    ).toBe(true);
    expect(
      isWagmiConnectionReady({ isConnected: false, isReconnecting: false, connector: readyConnector }),
    ).toBe(false);
  });
});
