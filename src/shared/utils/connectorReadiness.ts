export type ConnectorLike = {
  getAccounts?: unknown;
  getChainId?: unknown;
  [key: string]: unknown;
} | null | undefined;

export function isConnectorReady(connector: ConnectorLike): boolean {
  return (
    !!connector &&
    typeof connector.getAccounts === 'function' &&
    typeof connector.getChainId === 'function'
  );
}

export function isWagmiConnectionReady(params: {
  isConnected: boolean;
  isReconnecting: boolean;
  connector: ConnectorLike;
}): boolean {
  return params.isConnected && !params.isReconnecting && isConnectorReady(params.connector);
}
