
    export type RemoteKeys = 'market_data_details_mfe/export-app';
    type PackageType<T> = T extends 'market_data_details_mfe/export-app' ? typeof import('market_data_details_mfe/export-app') :any;