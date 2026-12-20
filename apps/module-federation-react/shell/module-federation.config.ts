import { createModuleFederationConfig } from '@module-federation/rsbuild-plugin';

const {
  MARKET_DATA_URL = 'http://market-data.local-fintech-federation.com:5011',
  PORTFOLIO_URL = 'http://portfolio.local-fintech-federation.com:5012',
  TRADING_URL = 'http://trading.local-fintech-federation.com:5013',
  MARKET_DATA_DETAILS_URL = 'http://market-data-details.local-fintech-federation.com:5014',
} = process.env;

export default createModuleFederationConfig({
  name: 'shell',
  shareStrategy: 'loaded-first',
  remotes: {
    market_data_mfe: `market_data_mfe@${MARKET_DATA_URL}/mf-manifest.json`,
    portfolio_mfe: `portfolio_mfe@${PORTFOLIO_URL}/mf-manifest.json`,
    trading_mfe: `trading_mfe@${TRADING_URL}/mf-manifest.json`,
    market_data_details_mfe: `market_data_details_mfe@${MARKET_DATA_DETAILS_URL}/mf-manifest.json`,
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
    'react-dom/': { singleton: true },
  },
});
