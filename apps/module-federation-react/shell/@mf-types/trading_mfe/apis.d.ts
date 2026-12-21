
    export type RemoteKeys = 'trading_mfe/export-app';
    type PackageType<T> = T extends 'trading_mfe/export-app' ? typeof import('trading_mfe/export-app') :any;