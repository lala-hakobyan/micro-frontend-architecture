
    export type RemoteKeys = 'portfolio_mfe/export-app';
    type PackageType<T> = T extends 'portfolio_mfe/export-app' ? typeof import('portfolio_mfe/export-app') :any;